from typing import List, Optional, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.crud.base import CRUDBase
from app.models.news import News


class CRUDNews(CRUDBase[News]):

    def get_published(self, db: Session, *, skip: int = 0, limit: int = 20,
                      category: Optional[str] = None, featured: Optional[bool] = None
                      ) -> Tuple[List[News], int]:
        q = db.query(News).filter(News.published == True)
        if category:
            q = q.filter(News.category == category)
        if featured is not None:
            q = q.filter(News.featured == featured)
        q = q.order_by(News.published_at.desc())
        total = q.with_entities(func.count(News.id)).scalar()
        return q.offset(skip).limit(limit).all(), total


crud_news = CRUDNews(News)
