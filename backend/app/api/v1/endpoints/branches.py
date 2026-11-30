from typing import Optional
from app.core import bilingual
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor, get_optional_editor, get_drafts_editor
from app.api.v1.visibility import show_hidden, visible_query, get_visible_or_404
from app.api.v1.visibility import page as visibility_page
from app.models.branch import Branch
from app.models.user import User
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

    query = visible_query(db, Branch, "is_active", hidden_ok)
    items, total = visibility_page(query, Branch, (Branch.name.asc(), Branch.id.asc(),), get_skip(page, per_page), per_page)
    result = paginate([BranchResponse.model_validate(i) for i in items], total, page, per_page)
    if not hidden_ok:
        cache_set(key, result)
    return result


@router.get("/{branch_id}", response_model=BranchResponse)
def get_branch(
    branch_id: int,
    staff: Optional[User] = Depends(get_optional_editor),
    db: Session = Depends(get_db),
):
    obj = get_visible_or_404(db, Branch, branch_id, "is_active", staff, "Branch not found.")
    return BranchResponse.model_validate(obj)


@router.post("/", response_model=BranchResponse, dependencies=[Depends(get_current_editor)])
def create_branch(payload: BranchCreate, db: Session = Depends(get_db)):
    bilingual.check(payload.model_dump(), "is_active", ['location', 'service_time'], [])
    obj = crud_branch.create(db, obj_in=payload.model_dump())
    cache_delete_prefix(_PREFIX)
    return obj


@router.patch("/{branch_id}", response_model=BranchResponse, dependencies=[Depends(get_current_editor)])
def update_branch(branch_id: int, payload: BranchUpdate, db: Session = Depends(get_db)):
    obj = crud_branch.get(db, branch_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Branch not found.")
    bilingual.check(bilingual.merged(obj, payload.model_dump(exclude_none=True)), "is_active", ['location', 'service_time'], [])
    updated = crud_branch.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{branch_id}", dependencies=[Depends(get_current_editor)])
def delete_branch(branch_id: int, db: Session = Depends(get_db)):
    crud_branch.delete(db, id=branch_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
