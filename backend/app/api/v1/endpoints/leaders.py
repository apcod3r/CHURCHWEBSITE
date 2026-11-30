from typing import Optional

from app.core import bilingual
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor, get_optional_editor, get_drafts_editor
from app.models.leader import Leader
from app.models.user import User
from app.crud import crud_leader
from app.schemas.leader import LeaderCreate, LeaderUpdate, LeaderResponse
from app.core.cache import cache_get, cache_set, cache_delete_prefix

router = APIRouter(prefix="/leaders", tags=["Leaders"])
_PREFIX = "leaders:"


@router.get("/", response_model=list[LeaderResponse])
def list_leaders(
    include_drafts: bool = Query(False),
    staff: Optional[User] = Depends(get_drafts_editor),
    db: Session = Depends(get_db),
):
    """Public: active leaders only. Staff asking with include_drafts also get hidden ones."""
    show_hidden = include_drafts and staff is not None
    key = f"{_PREFIX}list"
    if not show_hidden:  # only the public list is cached
        cached = cache_get(key)
        if cached is not None:
            return cached

    query = db.query(Leader)
    if not show_hidden:
        query = query.filter(Leader.is_active.is_(True))
    items = query.order_by(Leader.sort_order.asc(), Leader.id.asc()).limit(200).all()
    result = [LeaderResponse.model_validate(i) for i in items]
    if not show_hidden:
        cache_set(key, result)
    return result


@router.get("/{leader_id}", response_model=LeaderResponse)
def get_leader(
    leader_id: int,
    staff: Optional[User] = Depends(get_optional_editor),
    db: Session = Depends(get_db),
):
    obj = crud_leader.get(db, leader_id)
    if not obj or (not obj.is_active and staff is None):
        raise HTTPException(status_code=404, detail="Leader not found.")
    return obj


@router.post("/", response_model=LeaderResponse, dependencies=[Depends(get_current_editor)])
def create_leader(payload: LeaderCreate, db: Session = Depends(get_db)):
    bilingual.check(payload.model_dump(), "is_active", ['role', 'bio'], [])
    obj = crud_leader.create(db, obj_in=payload.model_dump())
    cache_delete_prefix(_PREFIX)
    return obj


@router.patch("/{leader_id}", response_model=LeaderResponse, dependencies=[Depends(get_current_editor)])
def update_leader(leader_id: int, payload: LeaderUpdate, db: Session = Depends(get_db)):
    obj = crud_leader.get(db, leader_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Leader not found.")
    bilingual.check(bilingual.merged(obj, payload.model_dump(exclude_none=True)), "is_active", ['role', 'bio'], [])
    updated = crud_leader.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{leader_id}", dependencies=[Depends(get_current_editor)])
def delete_leader(leader_id: int, db: Session = Depends(get_db)):
    crud_leader.delete(db, id=leader_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
