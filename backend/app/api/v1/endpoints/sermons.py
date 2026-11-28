from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor
from app.crud import crud_sermon
from app.schemas.sermon import SermonCreate, SermonUpdate, SermonResponse
from app.utils.pagination import paginate, get_skip
from app.core.cache import cache_get, cache_set, cache_delete_prefix

router = APIRouter(prefix="/sermons", tags=["Sermons"])
_PREFIX = "sermons:"


@router.get("/")
def list_sermons(
    page: int = Query(1, ge=1),
    per_page: int = Query(12, ge=1, le=50),
    db: Session = Depends(get_db),
):
    key = f"{_PREFIX}list:{page}:{per_page}"
    cached = cache_get(key)
    if cached is not None:
        return cached

    items, total = crud_sermon.get_multi(db, skip=get_skip(page, per_page), limit=per_page)
    result = paginate([SermonResponse.model_validate(i) for i in items], total, page, per_page)
    cache_set(key, result)
    return result


@router.get("/{sermon_id}", response_model=SermonResponse)
def get_sermon(sermon_id: int, db: Session = Depends(get_db)):
    key = f"{_PREFIX}item:{sermon_id}"
    cached = cache_get(key)
    if cached is not None:
        return cached

    obj = crud_sermon.get(db, sermon_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Sermon not found.")
    result = SermonResponse.model_validate(obj)
    cache_set(key, result)
    return result


@router.post("/", response_model=SermonResponse, dependencies=[Depends(get_current_editor)])
def create_sermon(payload: SermonCreate, db: Session = Depends(get_db)):
    obj = crud_sermon.create(db, obj_in=payload.model_dump())
    cache_delete_prefix(_PREFIX)
    return obj


@router.patch("/{sermon_id}", response_model=SermonResponse, dependencies=[Depends(get_current_editor)])
def update_sermon(sermon_id: int, payload: SermonUpdate, db: Session = Depends(get_db)):
    obj = crud_sermon.get(db, sermon_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Sermon not found.")
    updated = crud_sermon.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{sermon_id}", dependencies=[Depends(get_current_editor)])
def delete_sermon(sermon_id: int, db: Session = Depends(get_db)):
    crud_sermon.delete(db, id=sermon_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
