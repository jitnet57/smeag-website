import math
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..db import get_db
from ..models import AdminUser, AuditLog, Inquiry, utcnow
from ..ratelimit import SlidingWindow
from ..schemas import InquiryOut, InquiryPage, LoginIn, Status, StatusIn, TokenOut
from ..security import client_hash, current_admin, hash_password, issue_token, needs_rehash, verify_password

router = APIRouter(prefix="/v1/admin")
_login_ip_limiter = SlidingWindow(20, 900)  # 20 attempts / 15 min per client, across all usernames
PER_PAGE = 25


def _aware(dt: datetime | None) -> datetime | None:
    # SQLite hands back naive datetimes; everything we store is UTC.
    return dt.replace(tzinfo=timezone.utc) if dt is not None and dt.tzinfo is None else dt


def _audit(db: Session, actor: str, action: str, detail: str = "", ch: str = "") -> None:
    db.add(AuditLog(actor=actor[:40], action=action, detail=detail[:255], client_hash=ch))


FAILED = HTTPException(status.HTTP_401_UNAUTHORIZED, "sign-in failed")


@router.post("/login", response_model=TokenOut)
def login(body: LoginIn, request: Request, db: Session = Depends(get_db)):
    s = get_settings()
    ch = client_hash(request)
    if not _login_ip_limiter.allow(ch):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "too many attempts, try again later")

    user = db.scalar(select(AdminUser).where(AdminUser.username == body.username))
    now = utcnow()

    if user is not None and (_aware(user.locked_until) or now) > now:
        verify_password(None, body.password)  # same work as a real attempt
        _audit(db, body.username, "login_locked", ch=ch)
        db.commit()
        raise FAILED

    if not verify_password(user.password_hash if user else None, body.password):
        if user is not None:
            user.failed_attempts += 1
            if user.failed_attempts >= s.max_failed_logins:
                user.locked_until = now + timedelta(minutes=s.lockout_minutes)
                user.failed_attempts = 0
                _audit(db, user.username, "account_locked", ch=ch)
        _audit(db, body.username, "login_failed", ch=ch)
        db.commit()
        raise FAILED

    user.failed_attempts = 0
    user.locked_until = None
    user.last_login_at = now
    if needs_rehash(user.password_hash):
        user.password_hash = hash_password(body.password)
    _audit(db, user.username, "login_ok", ch=ch)
    db.commit()
    token, ttl = issue_token(user)
    return TokenOut(token=token, expires_in=ttl, username=user.username)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    admin.token_version += 1  # revokes every token issued so far for this account
    _audit(db, admin.username, "logout", ch=client_hash(request))
    db.commit()


@router.get("/me")
def me(admin: AdminUser = Depends(current_admin)):
    return {"username": admin.username, "last_login_at": admin.last_login_at}


@router.get("/inquiries", response_model=InquiryPage)
def list_inquiries(
    page: int = Query(1, ge=1, le=10_000),
    status_: Status | None = Query(None, alias="status"),
    q: str | None = Query(None, max_length=80),
    _: AdminUser = Depends(current_admin),
    db: Session = Depends(get_db),
):
    stmt = select(Inquiry)
    if status_:
        stmt = stmt.where(Inquiry.status == status_)
    if q:
        # Bound parameter; LIKE wildcards in user input are escaped.
        like = "%" + q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
        stmt = stmt.where(or_(Inquiry.name.ilike(like, escape="\\"), Inquiry.email.ilike(like, escape="\\")))
    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    rows = db.scalars(stmt.order_by(Inquiry.created_at.desc(), Inquiry.id.desc())
                      .offset((page - 1) * PER_PAGE).limit(PER_PAGE)).all()
    return InquiryPage(items=[InquiryOut.model_validate(r) for r in rows], total=total, page=page,
                       pages=max(1, math.ceil(total / PER_PAGE)))


@router.patch("/inquiries/{inquiry_id}", response_model=InquiryOut)
def set_status(inquiry_id: int, body: StatusIn, request: Request,
               admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    row = db.get(Inquiry, inquiry_id)
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "not found")
    old = row.status
    row.status = body.status
    _audit(db, admin.username, "inquiry_status", f"#{row.id} {old}->{body.status}", client_hash(request))
    db.commit()
    return InquiryOut.model_validate(row)


@router.get("/audit")
def audit_log(_: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    rows = db.scalars(select(AuditLog).order_by(AuditLog.id.desc()).limit(100)).all()
    return [{"at": r.at, "actor": r.actor, "action": r.action, "detail": r.detail} for r in rows]
