from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor
from app.crud import crud_album
from app.models.gallery import GalleryPhoto
from app.schemas.gallery import GalleryAlbumCreate, GalleryAlbumUpdate, GalleryAlbumResponse
from app.utils.pagination import paginate, get_skip
from app.core.cache import cache_get, cache_set, cache_delete_prefix

router = APIRouter(prefix="/gallery", tags=["Gallery"])
_PREFIX = "gallery:"


@router.get("/")
def list_albums(
    page: int = Query(1, ge=1),
    per_page: int = Query(12, ge=1, le=50),
    db: Session = Depends(get_db),
):
    key = f"{_PREFIX}list:{page}:{per_page}"
    cached = cache_get(key)
    if cached is not None:
        return cached

    items, total = crud_album.get_multi(db, skip=get_skip(page, per_page), limit=per_page)
    result = paginate([GalleryAlbumResponse.model_validate(i) for i in items], total, page, per_page)
    cache_set(key, result)
    return result


@router.get("/{album_id}", response_model=GalleryAlbumResponse)
def get_album(album_id: int, db: Session = Depends(get_db)):
    key = f"{_PREFIX}item:{album_id}"
    cached = cache_get(key)
    if cached is not None:
        return cached

    obj = crud_album.get(db, album_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Album not found.")
    result = GalleryAlbumResponse.model_validate(obj)
    cache_set(key, result)
    return result


@router.post("/", response_model=GalleryAlbumResponse, dependencies=[Depends(get_current_editor)])
def create_album(payload: GalleryAlbumCreate, db: Session = Depends(get_db)):
    photos = payload.photos
    data = payload.model_dump(exclude={"photos"})
    album = crud_album.create(db, obj_in=data)
    for photo in photos:
        db.add(GalleryPhoto(album_id=album.id, **photo.model_dump()))
    db.commit()
    db.refresh(album)
    cache_delete_prefix(_PREFIX)
    return album


@router.patch("/{album_id}", response_model=GalleryAlbumResponse, dependencies=[Depends(get_current_editor)])
def update_album(album_id: int, payload: GalleryAlbumUpdate, db: Session = Depends(get_db)):
    obj = crud_album.get(db, album_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Album not found.")
    updated = crud_album.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{album_id}", dependencies=[Depends(get_current_editor)])
def delete_album(album_id: int, db: Session = Depends(get_db)):
    crud_album.delete(db, id=album_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
