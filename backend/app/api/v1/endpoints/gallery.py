from typing import Optional
from app.core import bilingual
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor, get_optional_editor, get_drafts_editor
from app.api.v1.visibility import show_hidden, visible_query, get_visible_or_404
from app.api.v1.visibility import page as visibility_page
from app.models.gallery import GalleryAlbum
from app.models.user import User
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

    query = visible_query(db, GalleryAlbum, "published", hidden_ok)
    items, total = visibility_page(query, GalleryAlbum, (GalleryAlbum.date.desc().nullslast(), GalleryAlbum.id.desc(),), get_skip(page, per_page), per_page)
    result = paginate([GalleryAlbumResponse.model_validate(i) for i in items], total, page, per_page)
    if not hidden_ok:
        cache_set(key, result)
    return result


@router.get("/{album_id}", response_model=GalleryAlbumResponse)
def get_album(
    album_id: int,
    staff: Optional[User] = Depends(get_optional_editor),
    db: Session = Depends(get_db),
):
    obj = get_visible_or_404(db, GalleryAlbum, album_id, "published", staff, "Album not found.")
    return GalleryAlbumResponse.model_validate(obj)


@router.post("/", response_model=GalleryAlbumResponse, dependencies=[Depends(get_current_editor)])
def create_album(payload: GalleryAlbumCreate, db: Session = Depends(get_db)):
    bilingual.check(payload.model_dump(), "published", ['title'], ['description'])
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
    bilingual.check(bilingual.merged(obj, payload.model_dump(exclude_none=True)), "published", ['title'], ['description'])
    data = payload.model_dump(exclude_none=True, exclude={"photos"})
    if data:
        crud_album.update(db, db_obj=obj, obj_in=data)
    if payload.photos is not None:
        db.query(GalleryPhoto).filter(GalleryPhoto.album_id == album_id).delete()
        for photo in payload.photos:
            db.add(GalleryPhoto(album_id=album_id, **photo.model_dump()))
        db.commit()
    db.refresh(obj)
    cache_delete_prefix(_PREFIX)
    return GalleryAlbumResponse.model_validate(obj)


@router.delete("/{album_id}", dependencies=[Depends(get_current_editor)])
def delete_album(album_id: int, db: Session = Depends(get_db)):
    crud_album.delete(db, id=album_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
