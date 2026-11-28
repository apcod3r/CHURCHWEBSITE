from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor
from app.crud import crud_branch
from app.schemas.branch import BranchCreate, BranchUpdate, BranchResponse
from app.utils.pagination import paginate, get_skip
from app.core.cache import cache_get, cache_set, cache_delete_prefix

router = APIRouter(prefix="/branches", tags=["Branches"])
_PREFIX = "branches:"


@router.get("/")
def list_branches(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    key = f"{_PREFIX}list:{page}:{per_page}"
    cached = cache_get(key)
    if cached is not None:
        return cached

    items, total = crud_branch.get_multi(db, skip=get_skip(page, per_page), limit=per_page)
    result = paginate([BranchResponse.model_validate(i) for i in items], total, page, per_page)
    cache_set(key, result)
    return result


@router.get("/{branch_id}", response_model=BranchResponse)
def get_branch(branch_id: int, db: Session = Depends(get_db)):
    obj = crud_branch.get(db, branch_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Branch not found.")
    return obj


@router.post("/", response_model=BranchResponse, dependencies=[Depends(get_current_editor)])
def create_branch(payload: BranchCreate, db: Session = Depends(get_db)):
    obj = crud_branch.create(db, obj_in=payload.model_dump())
    cache_delete_prefix(_PREFIX)
    return obj


@router.patch("/{branch_id}", response_model=BranchResponse, dependencies=[Depends(get_current_editor)])
def update_branch(branch_id: int, payload: BranchUpdate, db: Session = Depends(get_db)):
    obj = crud_branch.get(db, branch_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Branch not found.")
    updated = crud_branch.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{branch_id}", dependencies=[Depends(get_current_editor)])
def delete_branch(branch_id: int, db: Session = Depends(get_db)):
    crud_branch.delete(db, id=branch_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
