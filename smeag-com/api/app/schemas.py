import re
import unicodedata
from datetime import datetime
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, EmailStr, Field, field_validator

from .content import CAMPUS_IDS, COURSE_IDS, GENDERS, MESSENGERS, NATIONALITIES

_URL_RE = re.compile(r"https?://|www\.", re.I)


def _clean(value: str) -> str:
    """Normalise unicode and drop control characters (keeps newlines/tabs)."""
    value = unicodedata.normalize("NFC", value)
    value = "".join(ch for ch in value if ch in "\n\t" or unicodedata.category(ch)[0] != "C")
    return value.strip()


def _single_line(value: str) -> str:
    value = _clean(value)
    if "\n" in value or "\t" in value:
        raise ValueError("must be a single line")
    return value


Line = Annotated[str, AfterValidator(_single_line)]
Text = Annotated[str, AfterValidator(_clean)]

Status = Literal["new", "contacted", "closed"]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", str_max_length=5000)


class InquiryIn(Strict):
    name: Line = Field(min_length=2, max_length=80)
    email: EmailStr = Field(max_length=254)
    gender: str | None = None
    nationality: str
    messenger: str
    messenger_id: Line | None = Field(default=None, max_length=80)
    subject: Line | None = Field(default=None, max_length=150)
    campus: str | None = None
    course: str | None = None
    message: Text = Field(min_length=5, max_length=3000)

    @field_validator("gender")
    @classmethod
    def _gender(cls, v: str | None) -> str | None:
        if v is not None and v not in GENDERS:
            raise ValueError("unknown gender")
        return v

    @field_validator("nationality")
    @classmethod
    def _nat(cls, v: str) -> str:
        if v not in NATIONALITIES:
            raise ValueError("unknown nationality")
        return v

    @field_validator("messenger")
    @classmethod
    def _sns(cls, v: str) -> str:
        if v not in MESSENGERS:
            raise ValueError("unknown messenger")
        return v

    @field_validator("campus")
    @classmethod
    def _campus(cls, v: str | None) -> str | None:
        if v is not None and v not in CAMPUS_IDS:
            raise ValueError("unknown campus")
        return v

    @field_validator("course")
    @classmethod
    def _course(cls, v: str | None) -> str | None:
        if v is not None and v not in COURSE_IDS:
            raise ValueError("unknown course")
        return v

    @field_validator("message")
    @classmethod
    def _links(cls, v: str) -> str:
        if len(_URL_RE.findall(v)) > 2:
            raise ValueError("too many links")
        return v


class InquiryCreated(BaseModel):
    id: int


class InquiryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    name: str
    email: str
    nationality: str
    messenger: str
    messenger_id: str | None
    gender: str | None = None
    subject: str | None = None
    campus: str | None = None
    course: str | None = None
    message: str
    status: str


class InquiryPage(BaseModel):
    items: list[InquiryOut]
    total: int
    page: int
    pages: int


class StatusIn(Strict):
    status: Status


class LoginIn(Strict):
    username: Line = Field(min_length=1, max_length=40)
    password: str = Field(min_length=1, max_length=200)


class TokenOut(BaseModel):
    token: str
    expires_in: int
    username: str
