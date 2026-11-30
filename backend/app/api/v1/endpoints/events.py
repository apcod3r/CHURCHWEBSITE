from datetime import date
from typing import Optional
from app.core import bilingual
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor, get_optional_editor, get_drafts_editor
from app.api.v1.visibility import show_hidden, visible_query, get_visible_or_404
from app.api.v1.visibility import page as visibility_page
from app.models.event import Event
from app.models.user import User
from app.crud import crud_event
from app.schemas.event import EventCreate, EventUpdate, EventResponse
from app.utils.pagination import paginate, get_skip
from app.core.cache import cache_get, cache_set, cache_delete_prefix

router = APIRouter(prefix="/events", tags=["Events"])
_PREFIX = "events:"


@router.get("/")
def list_events(
    page: int = Query(1, ge=1),
    per_page: int = Query(12, ge=1, le=50),
    upcoming: bool = Query(False),
    include_drafts: bool = Query(False),
    staff: Optional[User] = Depends(get_drafts_editor),
    db: Session = Depends(get_db),
):
    hidden_ok = show_hidden(include_drafts, staff)
    key = f"{_PREFIX}list:{page}:{per_page}:{upcoming}"
    if not hidden_ok:  # only the public list is cached
        cached = cache_get(key)
        if cached is not None:
            return cached

    query = visible_query(db, Event, "published", hidden_ok)
    if upcoming:  # today and later, soonest first
        query = query.filter(Event.date >= date.today())
    items, total = visibility_page(query, Event, (Event.date.asc(), Event.id.asc(),), get_skip(page, per_page), per_page)
    result = paginate([EventResponse.model_validate(i) for i in items], total, page, per_page)
    if not hidden_ok:
        cache_set(key, result)
    return result


@router.get("/{event_id}", response_model=EventResponse)
def get_event(
    event_id: int,
    staff: Optional[User] = Depends(get_optional_editor),
    db: Session = Depends(get_db),
):
    obj = get_visible_or_404(db, Event, event_id, "published", staff, "Event not found.")
    return EventResponse.model_validate(obj)


@router.post("/", response_model=EventResponse, dependencies=[Depends(get_current_editor)])
def create_event(payload: EventCreate, db: Session = Depends(get_db)):
    bilingual.check(payload.model_dump(), "published", ['title', 'description', 'location'], [])
    obj = crud_event.create(db, obj_in=payload.model_dump())
    cache_delete_prefix(_PREFIX)
    return obj


@router.patch("/{event_id}", response_model=EventResponse, dependencies=[Depends(get_current_editor)])
def update_event(event_id: int, payload: EventUpdate, db: Session = Depends(get_db)):
    obj = crud_event.get(db, event_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Event not found.")
    bilingual.check(bilingual.merged(obj, payload.model_dump(exclude_none=True)), "published", ['title', 'description', 'location'], [])
    updated = crud_event.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{event_id}", dependencies=[Depends(get_current_editor)])
def delete_event(event_id: int, db: Session = Depends(get_db)):
    crud_event.delete(db, id=event_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
