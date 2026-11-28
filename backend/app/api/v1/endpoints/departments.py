from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor
from app.crud import crud_department
from app.models.department import DepartmentActivity
from app.schemas.department import DepartmentCreate, DepartmentUpdate, DepartmentResponse
from app.core.cache import cache_get, cache_set, cache_delete_prefix

router = APIRouter(prefix="/departments", tags=["Departments"])
_PREFIX = "departments:"


@router.get("/", response_model=list[DepartmentResponse])
def list_departments(db: Session = Depends(get_db)):
    key = f"{_PREFIX}list"
    cached = cache_get(key)
    if cached is not None:
        return cached

    items, _ = crud_department.get_multi(db, limit=50)
    result = [DepartmentResponse.model_validate(i) for i in items]
    cache_set(key, result)
    return result


@router.get("/{dept_id}", response_model=DepartmentResponse)
def get_department(dept_id: int, db: Session = Depends(get_db)):
    obj = crud_department.get(db, dept_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Department not found.")
    return obj


@router.post("/", response_model=DepartmentResponse, dependencies=[Depends(get_current_editor)])
def create_department(payload: DepartmentCreate, db: Session = Depends(get_db)):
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
