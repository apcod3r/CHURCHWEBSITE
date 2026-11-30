import json
from typing import Optional
from app.core import bilingual
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_editor, get_optional_editor, get_drafts_editor
from app.api.v1.visibility import show_hidden, visible_query, get_visible_or_404
from app.api.v1.visibility import page as visibility_page
from app.models.news import News
from app.models.user import User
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
    include_drafts: bool = Query(False),
    staff: Optional[User] = Depends(get_drafts_editor),
    db: Session = Depends(get_db),
):
    hidden_ok = show_hidden(include_drafts, staff)
    key = f"{_PREFIX}list:{page}:{per_page}:{category}:{featured}"
    if not hidden_ok:  # only the public list is cached
        cached = cache_get(key)
        if cached is not None:
            return cached

    query = visible_query(db, News, "published", hidden_ok)
    if category:
        query = query.filter(News.category == category)
    if featured is not None:
        query = query.filter(News.featured == featured)
    items, total = visibility_page(query, News, (News.published_at.desc().nullslast(), News.id.desc(),), get_skip(page, per_page), per_page)
    result = paginate([NewsResponse.model_validate(i) for i in items], total, page, per_page)
    if not hidden_ok:
        cache_set(key, result)
    return result


@router.get("/{news_id}", response_model=NewsResponse)
def get_news(
    news_id: int,
    staff: Optional[User] = Depends(get_optional_editor),
    db: Session = Depends(get_db),
):
    obj = get_visible_or_404(db, News, news_id, "published", staff, "Article not found.")
    return NewsResponse.model_validate(obj)


@router.post("/", response_model=NewsResponse, dependencies=[Depends(get_current_editor)])
def create_news(payload: NewsCreate, db: Session = Depends(get_db)):
    bilingual.check(payload.model_dump(), "published", ['title', 'excerpt', 'content'], [])
    obj = crud_news.create(db, obj_in=payload.model_dump())
    cache_delete_prefix(_PREFIX)
    return obj


@router.patch("/{news_id}", response_model=NewsResponse, dependencies=[Depends(get_current_editor)])
def update_news(news_id: int, payload: NewsUpdate, db: Session = Depends(get_db)):
    obj = crud_news.get(db, news_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Article not found.")
    bilingual.check(bilingual.merged(obj, payload.model_dump(exclude_none=True)), "published", ['title', 'excerpt', 'content'], [])
    updated = crud_news.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{news_id}", dependencies=[Depends(get_current_editor)])
def delete_news(news_id: int, db: Session = Depends(get_db)):
    crud_news.delete(db, id=news_id)
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
