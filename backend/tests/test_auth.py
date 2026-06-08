import pytest
from app.core.security import (
    hash_password, verify_password,
    create_access_token, create_refresh_token, decode_token,
)


def test_password_hashing():
    pw = "securepassword123"
    hashed = hash_password(pw)
    assert hashed != pw
    assert verify_password(pw, hashed)
    assert not verify_password("wrongpassword", hashed)


def test_access_token_roundtrip():
    token = create_access_token(user_id=1, role="admin")
    payload = decode_token(token)
    assert payload is not None
    assert payload["sub"] == "1"
    assert payload["role"] == "admin"
    assert payload["type"] == "access"


def test_refresh_token_roundtrip():
    token = create_refresh_token(user_id=5)
    payload = decode_token(token)
    assert payload is not None
    assert payload["sub"] == "5"
    assert payload["type"] == "refresh"


def test_invalid_token_returns_none():
    assert decode_token("not.a.valid.token") is None
