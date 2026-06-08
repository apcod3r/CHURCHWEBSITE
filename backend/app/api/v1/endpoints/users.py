from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.dependencies import get_db, get_current_active_admin
from app.crud.user import crud_user
from app.schemas.user import UserCreate, UserUpdate, UserResponse

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/", response_model=list[UserResponse], dependencies=[Depends(get_current_active_admin)])
def list_users(db: Session = Depends(get_db)):
    items, _ = crud_user.get_multi(db, limit=200)
    return items


@router.post("/", response_model=UserResponse, dependencies=[Depends(get_current_active_admin)])
def create_user(payload: UserCreate, db: Session = Depends(get_db)):
    if crud_user.get_by_email(db, payload.email):
        raise HTTPException(status_code=400, detail="Email already registered.")
    return crud_user.create_user(db, email=payload.email, name=payload.name,
                                  password=payload.password, role=payload.role)


@router.patch("/{user_id}", response_model=UserResponse, dependencies=[Depends(get_current_active_admin)])
def update_user(user_id: int, payload: UserUpdate, db: Session = Depends(get_db)):
    user = crud_user.get(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    return crud_user.update(db, db_obj=user, obj_in=payload.model_dump(exclude_none=True))


@router.delete("/{user_id}", dependencies=[Depends(get_current_active_admin)])
def delete_user(user_id: int, db: Session = Depends(get_db)):
    crud_user.delete(db, id=user_id)
    return {"detail": "Deleted."}
