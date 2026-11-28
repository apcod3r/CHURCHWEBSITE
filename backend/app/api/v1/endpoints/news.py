import json
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor
from app.crud.news import crud_news
from app.schemas.news import NewsCreate, NewsUpdate, NewsResponse
from app.utils.pagination import paginate, get_skip
from app.core.cache import cache_get, cache_set, cache_delete_prefix

router = APIRouter(prefix="/news", tags=["News"])
_PREFIX = "news:"


@router.get("/")
def list_news(
    page: int = Query(1, ge=1),
    per_page: int = Query(12, ge=1, le=50),
    category: Optional[str] = None,
    featured: Optional[bool] = None,
    db: Session = Depends(get_db),
):
    key = f"{_PREFIX}list:{page}:{per_page}:{category}:{featured}"
    cached = cache_get(key)
    if cached is not None:
        return cached

    items, total = crud_news.get_published(
        db, skip=get_skip(page, per_page), limit=per_page,
        category=category, featured=featured,
    )
    result = paginate([NewsResponse.model_validate(i) for i in items], total, page, per_page)
    cache_set(key, result)
    return result


@router.get("/{news_id}", response_model=NewsResponse)
def get_news(news_id: int, db: Session = Depends(get_db)):
    key = f"{_PREFIX}item:{news_id}"
    cached = cache_get(key)
    if cached is not None:
        return cached

    obj = crud_news.get(db, news_id)
    if not obj or not obj.published:
        raise HTTPException(status_code=404, detail="Article not found.")
    result = NewsResponse.model_validate(obj)
    cache_set(key, result)
    return result


@router.post("/", response_model=NewsResponse, dependencies=[Depends(get_current_editor)])
def create_news(payload: NewsCreate, db: Session = Depends(get_db)):
    obj = crud_news.create(db, obj_in=payload.model_dump())
    cache_delete_prefix(_PREFIX)
    return obj


@router.patch("/{news_id}", response_model=NewsResponse, dependencies=[Depends(get_current_editor)])
def update_news(news_id: int, payload: NewsUpdate, db: Session = Depends(get_db)):
    obj = crud_news.get(db, news_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Article not found.")
    updated = crud_news.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{news_id}", dependencies=[Depends(get_current_editor)])
def delete_news(news_id: int, db: Session = Depends(get_db)):
    crud_news.delete(db, id=news_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
