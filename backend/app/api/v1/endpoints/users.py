from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_active_admin, get_current_user
from app.crud.user import crud_user
from app.schemas.user import UserCreate, UserUpdate, UserResponse
from app.schemas.auth import SetPasswordRequest
from app.core.security import hash_password
from app.utils.pagination import paginate, get_skip

router = APIRouter(prefix="/users", tags=["Users"])

_TOP_ROLES = ("admin", "super_admin")


def _forbid(detail: str) -> HTTPException:
    return HTTPException(status_code=403, detail=detail)


def _check_can_manage(actor, target=None, new_role=None) -> None:
    """An admin manages only editors and viewers; admin and super admin accounts are a
    super admin's to grant, change or remove. Nobody changes their own role."""
    is_self = target is not None and target.id == actor.id
    role_changes = new_role is not None and (target is None or new_role != target.role)
    if is_self:
        if role_changes:
            raise _forbid("You cannot change your own role.")
        return
    if actor.role != "super_admin":
        if role_changes and new_role in _TOP_ROLES:
            raise _forbid("Only a super admin can give admin rights.")
        if target is not None and target.role in _TOP_ROLES:
            raise _forbid("Only a super admin can change an admin account.")


@router.get("/")
def list_users(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    _: None = Depends(get_current_active_admin),
):
    items, total = crud_user.get_multi(db, skip=get_skip(page, per_page), limit=per_page)
    return paginate([UserResponse.model_validate(u) for u in items], total, page, per_page)


@router.post("/", response_model=UserResponse)
def create_user(
    payload: UserCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_active_admin),
):
    _check_can_manage(current_user, new_role=payload.role)
    if crud_user.get_by_email(db, payload.email):
        raise HTTPException(status_code=400, detail="Email already registered.")
    return crud_user.create_user(
        db, email=payload.email, name=payload.name,
        password=payload.password, role=payload.role,
    )


@router.patch("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    payload: UserUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_active_admin),
):
    user = crud_user.get(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    _check_can_manage(current_user, target=user, new_role=payload.role)
    if user.id == current_user.id and payload.is_active is False:
        raise HTTPException(status_code=400, detail="You cannot switch off your own account.")
    return crud_user.update(db, db_obj=user, obj_in=payload.model_dump(exclude_none=True))


@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_active_admin),
):
    if current_user.id == user_id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account.")
    user = crud_user.get(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    _check_can_manage(current_user, target=user)
    crud_user.delete(db, id=user_id)
    return {"detail": "Deleted."}


@router.put("/{user_id}/password")
def set_user_password(
    user_id: int,
    payload: SetPasswordRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_active_admin),
):
    """An admin sets a new password for someone who forgot theirs (same rules as other
    account changes: admins manage editors and viewers, a super admin manages everyone).
    For your own password use /auth/change-password."""
    user = crud_user.get(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    _check_can_manage(current_user, target=user)
    user.hashed_password = hash_password(payload.new_password)
    db.commit()
    return {"detail": "Password set."}
