from typing import Optional
from sqlalchemy.orm import Session
from app.crud.base import CRUDBase
from app.models.user import User
from app.core.security import hash_password, verify_password


class CRUDUser(CRUDBase[User]):

    def get_by_email(self, db: Session, email: str) -> Optional[User]:
        return db.query(User).filter(User.email == email).first()

    def create_user(self, db: Session, *, email: str, name: str,
                    password: str, role: str = "viewer") -> User:
        return self.create(db, obj_in={
            "email": email,
            "name": name,
            "hashed_password": hash_password(password),
            "role": role,
        })

    def authenticate(self, db: Session, *, email: str, password: str) -> Optional[User]:
        user = self.get_by_email(db, email)
        if not user or not verify_password(password, user.hashed_password):
            return None
        return user


crud_user = CRUDUser(User)
