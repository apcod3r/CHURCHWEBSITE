from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.dependencies import get_db, get_current_editor
from app.crud import crud_branch
from app.schemas.branch import BranchCreate, BranchUpdate, BranchResponse

router = APIRouter(prefix="/branches", tags=["Branches"])


@router.get("/", response_model=list[BranchResponse])
def list_branches(db: Session = Depends(get_db)):
    items, _ = crud_branch.get_multi(db, limit=100)
    return items


@router.get("/{branch_id}", response_model=BranchResponse)
def get_branch(branch_id: int, db: Session = Depends(get_db)):
    obj = crud_branch.get(db, branch_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Branch not found.")
    return obj


@router.post("/", response_model=BranchResponse, dependencies=[Depends(get_current_editor)])
def create_branch(payload: BranchCreate, db: Session = Depends(get_db)):
    return crud_branch.create(db, obj_in=payload.model_dump())


@router.patch("/{branch_id}", response_model=BranchResponse, dependencies=[Depends(get_current_editor)])
def update_branch(branch_id: int, payload: BranchUpdate, db: Session = Depends(get_db)):
    obj = crud_branch.get(db, branch_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Branch not found.")
    return crud_branch.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))


@router.delete("/{branch_id}", dependencies=[Depends(get_current_editor)])
def delete_branch(branch_id: int, db: Session = Depends(get_db)):
    crud_branch.delete(db, id=branch_id)
    return {"detail": "Deleted."}
