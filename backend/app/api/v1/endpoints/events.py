from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor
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
    db: Session = Depends(get_db),
):
    key = f"{_PREFIX}list:{page}:{per_page}"
    cached = cache_get(key)
    if cached is not None:
        return cached

    items, total = crud_event.get_multi(db, skip=get_skip(page, per_page), limit=per_page)
    result = paginate([EventResponse.model_validate(i) for i in items], total, page, per_page)
    cache_set(key, result)
    return result


@router.get("/{event_id}", response_model=EventResponse)
def get_event(event_id: int, db: Session = Depends(get_db)):
    key = f"{_PREFIX}item:{event_id}"
    cached = cache_get(key)
    if cached is not None:
        return cached

    obj = crud_event.get(db, event_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Event not found.")
    result = EventResponse.model_validate(obj)
    cache_set(key, result)
    return result


@router.post("/", response_model=EventResponse, dependencies=[Depends(get_current_editor)])
def create_event(payload: EventCreate, db: Session = Depends(get_db)):
    obj = crud_event.create(db, obj_in=payload.model_dump())
    cache_delete_prefix(_PREFIX)
    return obj


@router.patch("/{event_id}", response_model=EventResponse, dependencies=[Depends(get_current_editor)])
def update_event(event_id: int, payload: EventUpdate, db: Session = Depends(get_db)):
    obj = crud_event.get(db, event_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Event not found.")
    updated = crud_event.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{event_id}", dependencies=[Depends(get_current_editor)])
def delete_event(event_id: int, db: Session = Depends(get_db)):
    crud_event.delete(db, id=event_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
