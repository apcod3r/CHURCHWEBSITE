from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.dependencies import get_db, get_current_editor
from app.models.contact import ContactMessage, PrayerRequest
from app.crud import crud_contact, crud_prayer
from app.schemas.contact import (
    ContactMessageCreate, ContactMessageResponse, ContactMessageUpdate,
    PrayerRequestCreate, PrayerRequestResponse, PrayerRequestUpdate,
)

router = APIRouter(prefix="/contact", tags=["Contact"])
limiter = Limiter(key_func=get_remote_address)


@router.post("/message", response_model=ContactMessageResponse, status_code=201)
@limiter.limit("10/minute")
def send_message(request: Request, payload: ContactMessageCreate, db: Session = Depends(get_db)):
    return crud_contact.create(db, obj_in=payload.model_dump())


# The inbox is read and handled by staff (editor and above), newest first.

@router.get("/messages", response_model=list[ContactMessageResponse],
            dependencies=[Depends(get_current_editor)])
def list_messages(db: Session = Depends(get_db)):
    return db.query(ContactMessage).order_by(ContactMessage.created_at.desc(), ContactMessage.id.desc()).limit(500).all()


@router.patch("/messages/{message_id}", response_model=ContactMessageResponse,
              dependencies=[Depends(get_current_editor)])
def update_message(message_id: int, payload: ContactMessageUpdate, db: Session = Depends(get_db)):
    obj = crud_contact.get(db, message_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Message not found.")
    return crud_contact.update(db, db_obj=obj, obj_in=payload.model_dump())


@router.delete("/messages/{message_id}", dependencies=[Depends(get_current_editor)])
def delete_message(message_id: int, db: Session = Depends(get_db)):
    if not crud_contact.delete(db, id=message_id):
        raise HTTPException(status_code=404, detail="Message not found.")
    return {"detail": "Deleted."}


@router.post("/prayer", response_model=PrayerRequestResponse, status_code=201)
@limiter.limit("10/minute")
def send_prayer_request(request: Request, payload: PrayerRequestCreate, db: Session = Depends(get_db)):
    return crud_prayer.create(db, obj_in=payload.model_dump())


@router.get("/prayers", response_model=list[PrayerRequestResponse],
            dependencies=[Depends(get_current_editor)])
def list_prayer_requests(db: Session = Depends(get_db)):
    return db.query(PrayerRequest).order_by(PrayerRequest.created_at.desc(), PrayerRequest.id.desc()).limit(500).all()


@router.patch("/prayers/{prayer_id}", response_model=PrayerRequestResponse,
              dependencies=[Depends(get_current_editor)])
def update_prayer(prayer_id: int, payload: PrayerRequestUpdate, db: Session = Depends(get_db)):
    obj = crud_prayer.get(db, prayer_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Prayer request not found.")
    return crud_prayer.update(db, db_obj=obj, obj_in=payload.model_dump())


@router.delete("/prayers/{prayer_id}", dependencies=[Depends(get_current_editor)])
def delete_prayer(prayer_id: int, db: Session = Depends(get_db)):
    if not crud_prayer.delete(db, id=prayer_id):
        raise HTTPException(status_code=404, detail="Prayer request not found.")
    return {"detail": "Deleted."}
