from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.dependencies import get_db, get_current_editor
from app.crud import crud_sermon
from app.schemas.sermon import SermonCreate, SermonUpdate, SermonResponse
from app.utils.pagination import paginate, get_skip

router = APIRouter(prefix="/sermons", tags=["Sermons"])


@router.get("/")
def list_sermons(page: int = Query(1, ge=1), per_page: int = Query(12, ge=1, le=50),
                 db: Session = Depends(get_db)):
    items, total = crud_sermon.get_multi(db, skip=get_skip(page, per_page), limit=per_page)
    return paginate([SermonResponse.model_validate(i) for i in items], total, page, per_page)


@router.get("/{sermon_id}", response_model=SermonResponse)
def get_sermon(sermon_id: int, db: Session = Depends(get_db)):
    obj = crud_sermon.get(db, sermon_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Sermon not found.")
    return obj


@router.post("/", response_model=SermonResponse, dependencies=[Depends(get_current_editor)])
def create_sermon(payload: SermonCreate, db: Session = Depends(get_db)):
    return crud_sermon.create(db, obj_in=payload.model_dump())


@router.patch("/{sermon_id}", response_model=SermonResponse, dependencies=[Depends(get_current_editor)])
def update_sermon(sermon_id: int, payload: SermonUpdate, db: Session = Depends(get_db)):
    obj = crud_sermon.get(db, sermon_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Sermon not found.")
    return crud_sermon.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))


@router.delete("/{sermon_id}", dependencies=[Depends(get_current_editor)])
def delete_sermon(sermon_id: int, db: Session = Depends(get_db)):
    crud_sermon.delete(db, id=sermon_id)
    return {"detail": "Deleted."}
