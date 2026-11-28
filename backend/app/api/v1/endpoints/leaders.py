from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor
from app.crud import crud_leader
from app.schemas.leader import LeaderCreate, LeaderUpdate, LeaderResponse
from app.core.cache import cache_get, cache_set, cache_delete_prefix

router = APIRouter(prefix="/leaders", tags=["Leaders"])
_PREFIX = "leaders:"


@router.get("/", response_model=list[LeaderResponse])
def list_leaders(db: Session = Depends(get_db)):
    key = f"{_PREFIX}list"
    cached = cache_get(key)
    if cached is not None:
        return cached

    items, _ = crud_leader.get_multi(db, limit=100)
    result = [LeaderResponse.model_validate(i) for i in items]
    cache_set(key, result)
    return result


@router.get("/{leader_id}", response_model=LeaderResponse)
def get_leader(leader_id: int, db: Session = Depends(get_db)):
    obj = crud_leader.get(db, leader_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Leader not found.")
    return obj


@router.post("/", response_model=LeaderResponse, dependencies=[Depends(get_current_editor)])
def create_leader(payload: LeaderCreate, db: Session = Depends(get_db)):
    obj = crud_leader.create(db, obj_in=payload.model_dump())
    cache_delete_prefix(_PREFIX)
    return obj


@router.patch("/{leader_id}", response_model=LeaderResponse, dependencies=[Depends(get_current_editor)])
def update_leader(leader_id: int, payload: LeaderUpdate, db: Session = Depends(get_db)):
    obj = crud_leader.get(db, leader_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Leader not found.")
    updated = crud_leader.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{leader_id}", dependencies=[Depends(get_current_editor)])
def delete_leader(leader_id: int, db: Session = Depends(get_db)):
    crud_leader.delete(db, id=leader_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
