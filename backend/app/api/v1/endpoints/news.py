from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.dependencies import get_db, get_current_editor
from app.crud.news import crud_news
from app.schemas.news import NewsCreate, NewsUpdate, NewsResponse
from app.utils.pagination import paginate, get_skip

router = APIRouter(prefix="/news", tags=["News"])


@router.get("/")
def list_news(
    page: int = Query(1, ge=1),
    per_page: int = Query(12, ge=1, le=50),
    category: Optional[str] = None,
    featured: Optional[bool] = None,
    db: Session = Depends(get_db),
):
    items, total = crud_news.get_published(
        db, skip=get_skip(page, per_page), limit=per_page,
        category=category, featured=featured,
    )
    return paginate([NewsResponse.model_validate(i) for i in items], total, page, per_page)


@router.get("/{news_id}", response_model=NewsResponse)
def get_news(news_id: int, db: Session = Depends(get_db)):
    obj = crud_news.get(db, news_id)
    if not obj or not obj.published:
        raise HTTPException(status_code=404, detail="Article not found.")
    return obj


@router.post("/", response_model=NewsResponse, dependencies=[Depends(get_current_editor)])
def create_news(payload: NewsCreate, db: Session = Depends(get_db)):
    return crud_news.create(db, obj_in=payload.model_dump())


@router.patch("/{news_id}", response_model=NewsResponse, dependencies=[Depends(get_current_editor)])
def update_news(news_id: int, payload: NewsUpdate, db: Session = Depends(get_db)):
    obj = crud_news.get(db, news_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Article not found.")
    return crud_news.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_none=True))


@router.delete("/{news_id}", dependencies=[Depends(get_current_editor)])
def delete_news(news_id: int, db: Session = Depends(get_db)):
    crud_news.delete(db, id=news_id)
    return {"detail": "Deleted."}
