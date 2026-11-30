from typing import Optional

from app.core import bilingual
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.cache import cache_delete_prefix, cache_get, cache_set
from app.crud import crud_history
from app.dependencies import get_current_editor, get_db, get_optional_editor, get_drafts_editor
from app.models.history import HistoryMilestone
from app.models.user import User
from app.schemas.history import HistoryCreate, HistoryResponse, HistoryUpdate

router = APIRouter(prefix="/history", tags=["History"])
_PREFIX = "history:"


@router.get("/", response_model=list[HistoryResponse])
def list_history(
    include_drafts: bool = Query(False),
    staff: Optional[User] = Depends(get_drafts_editor),
    db: Session = Depends(get_db),
):
    show_drafts = include_drafts and staff is not None
    key = f"{_PREFIX}list"
    if not show_drafts:  # only the public list is cached
        cached = cache_get(key)
        if cached is not None:
            return cached

    query = db.query(HistoryMilestone)
    if not show_drafts:
        query = query.filter(HistoryMilestone.published.is_(True))
    items = query.order_by(
        HistoryMilestone.sort_order.asc(), HistoryMilestone.year.asc(), HistoryMilestone.id.asc()
    ).all()
    result = [HistoryResponse.model_validate(i) for i in items]
    if not show_drafts:
        cache_set(key, result)
    return result


@router.get("/{milestone_id}", response_model=HistoryResponse)
def get_history(
    milestone_id: int,
    staff: Optional[User] = Depends(get_optional_editor),
    db: Session = Depends(get_db),
):
    obj = crud_history.get(db, milestone_id)
    if not obj or (not obj.published and staff is None):
        raise HTTPException(status_code=404, detail="History entry not found.")
    return obj


@router.post("/", response_model=HistoryResponse, dependencies=[Depends(get_current_editor)])
def create_history(payload: HistoryCreate, db: Session = Depends(get_db)):
    bilingual.check(payload.model_dump(), "published", ['title', 'description'], [])
    obj = crud_history.create(db, obj_in=payload.model_dump())
    cache_delete_prefix(_PREFIX)
    return obj


@router.patch("/{milestone_id}", response_model=HistoryResponse, dependencies=[Depends(get_current_editor)])
def update_history(milestone_id: int, payload: HistoryUpdate, db: Session = Depends(get_db)):
    obj = crud_history.get(db, milestone_id)
    if not obj:
        raise HTTPException(status_code=404, detail="History entry not found.")
    bilingual.check(bilingual.merged(obj, payload.model_dump(exclude_none=True)), "published", ['title', 'description'], [])
    updated = crud_history.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_unset=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{milestone_id}", dependencies=[Depends(get_current_editor)])
def delete_history(milestone_id: int, db: Session = Depends(get_db)):
    crud_history.delete(db, id=milestone_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
