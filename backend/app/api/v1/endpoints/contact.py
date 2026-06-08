from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.orm import Session
from app.dependencies import get_db, get_current_active_admin
from app.crud import crud_contact, crud_prayer
from app.schemas.contact import (ContactMessageCreate, ContactMessageResponse,
                                  PrayerRequestCreate, PrayerRequestResponse)

router = APIRouter(prefix="/contact", tags=["Contact"])


@router.post("/message", response_model=ContactMessageResponse, status_code=201)
def send_message(payload: ContactMessageCreate, db: Session = Depends(get_db)):
    return crud_contact.create(db, obj_in=payload.model_dump())


@router.get("/messages", response_model=list[ContactMessageResponse],
            dependencies=[Depends(get_current_active_admin)])
def list_messages(db: Session = Depends(get_db)):
    items, _ = crud_contact.get_multi(db, limit=200)
    return items


@router.post("/prayer", response_model=PrayerRequestResponse, status_code=201)
def send_prayer_request(payload: PrayerRequestCreate, db: Session = Depends(get_db)):
    return crud_prayer.create(db, obj_in=payload.model_dump())


@router.get("/prayers", response_model=list[PrayerRequestResponse],
            dependencies=[Depends(get_current_active_admin)])
def list_prayer_requests(db: Session = Depends(get_db)):
    items, _ = crud_prayer.get_multi(db, limit=200)
    return items
