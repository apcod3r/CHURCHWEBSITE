"""Shared rules for content that can be hidden (drafts, inactive items).

The public only ever sees visible items. Signed-in staff (editor and above) who ask
with ``include_drafts=true`` see everything; anyone else asking is quietly given the
public result. Only the public result may be cached.
"""
from typing import Any, Optional, Sequence

from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Query, Session

from app.models.user import User


def show_hidden(include_drafts: bool, staff: Optional[User]) -> bool:
    return bool(include_drafts and staff is not None)


def visible_query(db: Session, model: Any, visibility_field: str, hidden_ok: bool) -> Query:
    query = db.query(model)
    if not hidden_ok:
        query = query.filter(getattr(model, visibility_field).is_(True))
    return query


def page(query: Query, model: Any, order_by: Sequence, skip: int, limit: int) -> tuple[list, int]:
    total = query.with_entities(func.count(model.id)).scalar()
    items = query.order_by(*order_by).offset(skip).limit(limit).all()
    return items, total


def get_visible_or_404(db: Session, model: Any, item_id: int, visibility_field: str,
                       staff: Optional[User], detail: str):
    """Staff may open a hidden item (to preview or edit it); the public gets 404."""
    obj = db.query(model).filter(model.id == item_id).first()
    if not obj or (not getattr(obj, visibility_field) and staff is None):
        raise HTTPException(status_code=404, detail=detail)
    return obj
