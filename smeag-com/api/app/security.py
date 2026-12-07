import hashlib
import hmac
import ipaddress
import uuid
from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError
from fastapi import Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session

from .config import get_settings
from .db import get_db
from .models import AdminUser

_ph = PasswordHasher()  # argon2id with library defaults (RFC 9106 low-memory profile)
# Verified against when the username does not exist, so timing does not reveal valid usernames.
_DUMMY_HASH = _ph.hash("not-a-real-password-" + uuid.uuid4().hex)

JWT_ISSUER = "smeag-api"
JWT_AUDIENCE = "smeag-admin"


def hash_password(password: str) -> str:
    return _ph.hash(password)


def verify_password(password_hash: str | None, password: str) -> bool:
    try:
        return _ph.verify(password_hash or _DUMMY_HASH, password) and password_hash is not None
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def needs_rehash(password_hash: str) -> bool:
    return _ph.check_needs_rehash(password_hash)


def validate_new_password(password: str, username: str) -> None:
    if len(password) < 12:
        raise ValueError("Password must be at least 12 characters")
    if username.lower() in password.lower():
        raise ValueError("Password must not contain the username")
    if len(set(password)) < 6:
        raise ValueError("Password is too repetitive")


# ---------- service-to-service auth (Node web -> API) ----------

def require_service(x_service_token: str = Header(default="")) -> None:
    expected = get_settings().service_token
    if not hmac.compare_digest(x_service_token.encode(), expected.encode()):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "unauthorized")


def client_hash(request: Request) -> str:
    """Hash of the end-user IP that the web server forwards. Raw IPs are never stored."""
    raw = request.headers.get("x-client-ip", "")
    try:
        ip = str(ipaddress.ip_address(raw))
    except ValueError:
        ip = "unknown"
    salt = get_settings().ip_hash_salt
    return hashlib.sha256(f"{salt}|{ip}".encode()).hexdigest()


# ---------- admin JWT ----------

def issue_token(user: AdminUser) -> tuple[str, int]:
    s = get_settings()
    now = datetime.now(timezone.utc)
    ttl = s.jwt_ttl_minutes * 60
    payload = {
        "iss": JWT_ISSUER, "aud": JWT_AUDIENCE, "sub": str(user.id), "ver": user.token_version,
        "iat": now, "nbf": now, "exp": now + timedelta(seconds=ttl), "jti": uuid.uuid4().hex,
    }
    return jwt.encode(payload, s.jwt_secret, algorithm="HS256"), ttl


def current_admin(authorization: str = Header(default=""), db: Session = Depends(get_db)) -> AdminUser:
    unauthorized = HTTPException(status.HTTP_401_UNAUTHORIZED, "unauthorized")
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise unauthorized
    try:
        claims = jwt.decode(
            token, get_settings().jwt_secret, algorithms=["HS256"],  # pinned: no "none", no alg confusion
            audience=JWT_AUDIENCE, issuer=JWT_ISSUER,
            options={"require": ["exp", "iat", "nbf", "sub", "aud", "iss", "ver"]},
        )
        user_id = int(claims["sub"])
    except (jwt.PyJWTError, ValueError):
        raise unauthorized
    user = db.get(AdminUser, user_id)
    if user is None or user.token_version != claims["ver"]:
        raise unauthorized
    return user
