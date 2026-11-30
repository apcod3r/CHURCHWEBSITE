from typing import Optional
from app.core import bilingual
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor, get_optional_editor, get_drafts_editor
from app.api.v1.visibility import show_hidden, visible_query, get_visible_or_404
from app.api.v1.visibility import page as visibility_page
from app.models.program import Program
from app.models.user import User
from app.crud import crud_program
from app.schemas.program import ProgramCreate, ProgramUpdate, ProgramResponse
from app.utils.pagination import paginate, get_skip
from app.core.cache import cache_get, cache_set, cache_delete_prefix

router = APIRouter(prefix="/programs", tags=["Programs"])
_PREFIX = "programs:"


@router.get("/")
def list_programs(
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

    query = visible_query(db, Program, "published", hidden_ok)
    items, total = visibility_page(query, Program, (Program.id.desc(),), get_skip(page, per_page), per_page)
    result = paginate([ProgramResponse.model_validate(i) for i in items], total, page, per_page)
    if not hidden_ok:
        cache_set(key, result)
    return result


@router.get("/{program_id}", response_model=ProgramResponse)
def get_program(
    program_id: int,
    staff: Optional[User] = Depends(get_optional_editor),
    db: Session = Depends(get_db),
):
    obj = get_visible_or_404(db, Program, program_id, "published", staff, "Program not found.")
    return ProgramResponse.model_validate(obj)


@router.post("/", response_model=ProgramResponse, dependencies=[Depends(get_current_editor)])
def create_program(payload: ProgramCreate, db: Session = Depends(get_db)):
    bilingual.check(payload.model_dump(), "published", ['title', 'description', 'schedule'], [])
    obj = crud_program.create(db, obj_in=payload.model_dump())
    cache_delete_prefix(_PREFIX)
    return obj


@router.patch("/{program_id}", response_model=ProgramResponse, dependencies=[Depends(get_current_editor)])
def update_program(program_id: int, payload: ProgramUpdate, db: Session = Depends(get_db)):
    obj = crud_program.get(db, program_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Program not found.")
    bilingual.check(bilingual.merged(obj, payload.model_dump(exclude_none=True)), "published", ['title', 'description', 'schedule'], [])
    updated = crud_program.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{program_id}", dependencies=[Depends(get_current_editor)])
def delete_program(program_id: int, db: Session = Depends(get_db)):
    crud_program.delete(db, id=program_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
