from typing import Generator, Optional
from fastapi import Depends, HTTPException, Query, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.core.security import decode_token
from app.crud.user import crud_user
from app.models.user import User

bearer_scheme = HTTPBearer()


def get_db() -> Generator:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    payload = decode_token(credentials.credentials)
    if not payload or payload.get("type") != "access":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token.")
    user = crud_user.get(db, int(payload["sub"]))
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or inactive.")
    return user


def get_current_active_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role not in ("admin", "super_admin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required.")
    return current_user


def get_current_editor(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role not in ("editor", "admin", "super_admin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Editor access required.")
    return current_user


_optional_bearer = HTTPBearer(auto_error=False)
_STAFF_ROLES = ("editor", "admin", "super_admin")


def get_optional_editor(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(_optional_bearer),
    db: Session = Depends(get_db),
) -> Optional[User]:
    """The signed-in staff member, or None. Never raises: public routes use it to
    decide whether hidden items may be shown."""
    if credentials is None:
        return None
    payload = decode_token(credentials.credentials)
    if not payload or payload.get("type") != "access":
        return None
    user = crud_user.get(db, int(payload["sub"]))
    if not user or not user.is_active or user.role not in _STAFF_ROLES:
        return None
    return user


def get_drafts_editor(
    include_drafts: bool = Query(False),
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(_optional_bearer),
    db: Session = Depends(get_db),
) -> Optional[User]:
    """For list endpoints. The staff member allowed to see hidden items, or None.

    No login, or a signed-in non-staff user: None (the public list). But a login that
    is *sent* and is expired or invalid while asking for hidden items gets 401, so the
    admin app refreshes it and retries instead of quietly showing the public list
    (which made hidden items look deleted once a 30-minute login ran out).
    """
    if not include_drafts or credentials is None:
        return None
    payload = decode_token(credentials.credentials)
    if not payload or payload.get("type") != "access":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token.")
    user = crud_user.get(db, int(payload["sub"]))
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or inactive.")
    return user if user.role in _STAFF_ROLES else None
