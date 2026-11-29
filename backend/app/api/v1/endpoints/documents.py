from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.cache import cache_delete_prefix, cache_get, cache_set
from app.crud import crud_document
from app.dependencies import get_current_editor, get_db, get_drafts_editor
from app.models.document import Document
from app.models.user import User
from app.schemas.document import DocumentCreate, DocumentResponse, DocumentUpdate

router = APIRouter(prefix="/documents", tags=["Documents"])
_PREFIX = "documents:"


@router.get("/", response_model=list[DocumentResponse])
def list_documents(
    staff: Optional[User] = Depends(get_drafts_editor),
    db: Session = Depends(get_db),
):
    """Public: published documents. Staff asking with include_drafts get all of them."""
    hidden_ok = staff is not None
    key = f"{_PREFIX}list"
    if not hidden_ok:
        cached = cache_get(key)
        if cached is not None:
            return cached
    query = db.query(Document)
    if not hidden_ok:
        query = query.filter(Document.published.is_(True))
    items = query.order_by(Document.sort_order.asc(), Document.id.asc()).all()
    result = [DocumentResponse.model_validate(i) for i in items]
    if not hidden_ok:
        cache_set(key, result)
    return result


@router.post("/", response_model=DocumentResponse, dependencies=[Depends(get_current_editor)])
def create_document(payload: DocumentCreate, db: Session = Depends(get_db)):
    obj = crud_document.create(db, obj_in=payload.model_dump())
    cache_delete_prefix(_PREFIX)
    return obj


@router.patch("/{doc_id}", response_model=DocumentResponse, dependencies=[Depends(get_current_editor)])
def update_document(doc_id: int, payload: DocumentUpdate, db: Session = Depends(get_db)):
    obj = crud_document.get(db, doc_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Document not found.")
    updated = crud_document.update(db, db_obj=obj, obj_in=payload.model_dump(exclude_unset=True))
    cache_delete_prefix(_PREFIX)
    return updated


@router.delete("/{doc_id}", dependencies=[Depends(get_current_editor)])
def delete_document(doc_id: int, db: Session = Depends(get_db)):
    if not crud_document.delete(db, id=doc_id):
        raise HTTPException(status_code=404, detail="Document not found.")
    cache_delete_prefix(_PREFIX)
    return {"detail": "Deleted."}
