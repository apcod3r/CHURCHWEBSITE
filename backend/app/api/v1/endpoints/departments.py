from typing import Optional

from app.core import bilingual
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor, get_optional_editor, get_drafts_editor
from app.api.v1.visibility import show_hidden, visible_query, get_visible_or_404
from app.models.department import Department
from app.models.user import User
from app.crud import crud_department
from app.models.department import DepartmentActivity
from app.schemas.department import DepartmentCreate, DepartmentUpdate, DepartmentResponse
from app.core.cache import cache_get, cache_set, cache_delete_prefix

router = APIRouter(prefix="/departments", tags=["Departments"])
_PREFIX = "departments:"


@router.get("/", response_model=list[DepartmentResponse])
def list_departments(
    include_drafts: bool = Query(False),
    staff: Optional[User] = Depends(get_drafts_editor),
    db: Session = Depends(get_db),
):
    hidden_ok = show_hidden(include_drafts, staff)
    key = f"{_PREFIX}list"
    if not hidden_ok:  # only the public list is cached
        cached = cache_get(key)
        if cached is not None:
            return cached

    query = visible_query(db, Department, "is_active", hidden_ok)
    items = query.order_by(Department.name_sw.asc(), Department.id.asc()).limit(100).all()
    result = [DepartmentResponse.model_validate(i) for i in items]
    if not hidden_ok:
        cache_set(key, result)
    return result


@router.get("/{dept_id}", response_model=DepartmentResponse)
def get_department(
    dept_id: int,
    staff: Optional[User] = Depends(get_optional_editor),
    db: Session = Depends(get_db),
):
    return get_visible_or_404(db, Department, dept_id, "is_active", staff, "Department not found.")


@router.post("/", response_model=DepartmentResponse, dependencies=[Depends(get_current_editor)])
def create_department(payload: DepartmentCreate, db: Session = Depends(get_db)):
    bilingual.check(payload.model_dump(), "is_active", ['name', 'description'], [])
    activities = payload.activities
    data = payload.model_dump(exclude={"activities"})
    dept = crud_department.create(db, obj_in=data)
    for act in activities:
        db.add(DepartmentActivity(department_id=dept.id, **act.model_dump()))
    db.commit()
    db.refresh(dept)
    cache_delete_prefix(_PREFIX)
    return dept


@router.patch("/{dept_id}", response_model=DepartmentResponse, dependencies=[Depends(get_current_editor)])
def update_department(dept_id: int, payload: DepartmentUpdate, db: Session = Depends(get_db)):
    obj = crud_department.get(db, dept_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Department not found.")
    bilingual.check(bilingual.merged(obj, payload.model_dump(exclude_none=True)), "is_active", ['name', 'description'], [])
    data = payload.model_dump(exclude_none=True, exclude={"activities"})
    if data:
        crud_department.update(db, db_obj=obj, obj_in=data)
    if payload.activities is not None:
        db.query(DepartmentActivity).filter(DepartmentActivity.department_id == dept_id).delete()
        for act in payload.activities:
            db.add(DepartmentActivity(department_id=dept_id, **act.model_dump()))
        db.commit()
        db.refresh(obj)
    cache_delete_prefix(_PREFIX)
    return obj


@router.delete("/{dept_id}", dependencies=[Depends(get_current_editor)])
def delete_department(dept_id: int, db: Session = Depends(get_db)):
    crud_department.delete(db, id=dept_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
