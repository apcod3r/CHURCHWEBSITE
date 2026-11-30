from typing import Optional
from app.core import bilingual
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor, get_optional_editor, get_drafts_editor
from app.api.v1.visibility import show_hidden, visible_query, get_visible_or_404
from app.api.v1.visibility import page as visibility_page
from app.models.sermon import Sermon
from app.models.user import User
from app.crud import crud_sermon
from app.schemas.sermon import SermonCreate, SermonUpdate, SermonResponse
from app.utils.pagination import paginate, get_skip
from app.core.cache import cache_get, cache_set, cache_delete_prefix

router = APIRouter(prefix="/sermons", tags=["Sermons"])
_PREFIX = "sermons:"


@router.get("/")
def list_sermons(
    page: int = Query(1, ge=1),
    per_page: int = Query(12, ge=1, le=50),
    include_drafts: bool = Query(False),
    staff: Optional[User] = Depends(get_drafts_editor),
    db: Session = Depends(get_db),
):
    hidden_ok = show_hidden(include_drafts, staff)
    key = f"{_PREFIX}list:{page}:{per_page}"
    if not hidden_ok:  # only the public list is cached
        cached = cache_get(key)
        if cached is not None:
            return cached

    query = visible_query(db, Sermon, "published", hidden_ok)
    items, total = visibility_page(query, Sermon, (Sermon.date.desc(), Sermon.id.desc(),), get_skip(page, per_page), per_page)
    result = paginate([SermonResponse.model_validate(i) for i in items], total, page, per_page)
    if not hidden_ok:
        cache_set(key, result)
    return result


@router.get("/{sermon_id}", response_model=SermonResponse)
def get_sermon(
    sermon_id: int,
    staff: Optional[User] = Depends(get_optional_editor),
    db: Session = Depends(get_db),
):
    obj = get_visible_or_404(db, Sermon, sermon_id, "published", staff, "Sermon not found.")
    return SermonResponse.model_validate(obj)


@router.post("/", response_model=SermonResponse, dependencies=[Depends(get_current_editor)])
def create_sermon(payload: SermonCreate, db: Session = Depends(get_db)):
    bilingual.check(payload.model_dump(), "published", ['title'], ['series'])
    obj = crud_sermon.create(db, obj_in=payload.model_dump())
    cache_delete_prefix(_PREFIX)
    return obj


@router.patch("/{sermon_id}", response_model=SermonResponse, dependencies=[Depends(get_current_editor)])
def update_sermon(sermon_id: int, payload: SermonUpdate, db: Session = Depends(get_db)):
    obj = crud_sermon.get(db, sermon_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Sermon not found.")
    bilingual.check(bilingual.merged(obj, payload.model_dump(exclude_none=True)), "published", ['title'], ['series'])
    updated = crud_sermon.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{sermon_id}", dependencies=[Depends(get_current_editor)])
def delete_sermon(sermon_id: int, db: Session = Depends(get_db)):
    crud_sermon.delete(db, id=sermon_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
