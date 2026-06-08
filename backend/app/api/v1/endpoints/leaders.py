from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.dependencies import get_db, get_current_editor
from app.crud import crud_leader
from app.schemas.leader import LeaderCreate, LeaderUpdate, LeaderResponse

router = APIRouter(prefix="/leaders", tags=["Leaders"])


@router.get("/", response_model=list[LeaderResponse])
def list_leaders(db: Session = Depends(get_db)):
    items, _ = crud_leader.get_multi(db, limit=100)
    return items


@router.get("/{leader_id}", response_model=LeaderResponse)
def get_leader(leader_id: int, db: Session = Depends(get_db)):
    obj = crud_leader.get(db, leader_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Leader not found.")
    return obj


@router.post("/", response_model=LeaderResponse, dependencies=[Depends(get_current_editor)])
def create_leader(payload: LeaderCreate, db: Session = Depends(get_db)):
    return crud_leader.create(db, obj_in=payload.model_dump())


@router.patch("/{leader_id}", response_model=LeaderResponse, dependencies=[Depends(get_current_editor)])
def update_leader(leader_id: int, payload: LeaderUpdate, db: Session = Depends(get_db)):
    obj = crud_leader.get(db, leader_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Leader not found.")
    return crud_leader.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))


@router.delete("/{leader_id}", dependencies=[Depends(get_current_editor)])
def delete_leader(leader_id: int, db: Session = Depends(get_db)):
    crud_leader.delete(db, id=leader_id)
    return {"detail": "Deleted."}
