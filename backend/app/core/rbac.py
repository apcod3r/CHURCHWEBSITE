from typing import List
from fastapi import HTTPException, status

ROLE_HIERARCHY = {
    "super_admin": 4,
    "admin": 3,
    "editor": 2,
    "viewer": 1,
}


def require_roles(allowed: List[str]):
    """Return a checker function — call inside Depends()."""
    def checker(current_user):
        if current_user.role not in allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{current_user.role}' is not allowed for this action.",
            )
        return current_user
    return checker


def has_minimum_role(user_role: str, minimum: str) -> bool:
    return ROLE_HIERARCHY.get(user_role, 0) >= ROLE_HIERARCHY.get(minimum, 99)
