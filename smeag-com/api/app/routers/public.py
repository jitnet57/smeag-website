from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from .. import content
from ..config import get_settings
from ..db import get_db
from ..mailer import notify_new_inquiry
from ..models import Inquiry
from ..ratelimit import SlidingWindow
from ..schemas import InquiryCreated, InquiryIn
from ..security import client_hash

router = APIRouter(prefix="/v1")
_inquiry_limiter = SlidingWindow(get_settings().inquiries_per_hour, 3600)


@router.get("/content")
def get_content() -> dict:
    return content.bundle()


@router.post("/inquiries", status_code=status.HTTP_201_CREATED, response_model=InquiryCreated)
def create_inquiry(body: InquiryIn, request: Request, tasks: BackgroundTasks, db: Session = Depends(get_db)):
    ch = client_hash(request)
    if not _inquiry_limiter.allow(ch):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "too many inquiries, try again later")
    data = body.model_dump()
    data["campus"] = data["campus"] or ""
    data["course"] = data["course"] or ""
    row = Inquiry(**data, client_hash=ch)
    db.add(row)
    db.commit()
    tasks.add_task(notify_new_inquiry, row.id, row.name, row.email, row.subject, row.message)
    return InquiryCreated(id=row.id)
