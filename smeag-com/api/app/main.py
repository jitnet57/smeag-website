import logging
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse

from .config import get_settings
from .db import Base, engine
from sqlalchemy import inspect, text
from .routers import admin, public
from .security import require_service

log = logging.getLogger("smeag.api")
settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)
    _add_missing_columns()
    yield


def _add_missing_columns() -> None:
    """Tiny forward-only migration for columns added after the first release."""
    have = {c["name"] for c in inspect(engine).get_columns("inquiries")}
    with engine.begin() as conn:
        for name, ddl in (("gender", "VARCHAR(10)"), ("subject", "VARCHAR(150)")):
            if name not in have:
                conn.execute(text(f"ALTER TABLE inquiries ADD COLUMN {name} {ddl}"))


app = FastAPI(
    title="SMEAG API",
    lifespan=lifespan,
    # No public schema or docs in production.
    docs_url=None if settings.is_production else "/docs",
    redoc_url=None,
    openapi_url=None if settings.is_production else "/openapi.json",
)


class BodyLimit:
    """Reject request bodies larger than max_body_bytes, including chunked uploads."""

    def __init__(self, app, limit: int):
        self.app, self.limit = app, limit

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        for k, v in scope.get("headers", []):
            if k == b"content-length" and v.isdigit() and int(v) > self.limit:
                return await _too_large(send)
        seen = 0

        async def limited_receive():
            nonlocal seen
            msg = await receive()
            if msg["type"] == "http.request":
                seen += len(msg.get("body", b""))
                if seen > self.limit:
                    raise _BodyTooLarge
            return msg

        try:
            await self.app(scope, limited_receive, send)
        except _BodyTooLarge:
            await _too_large(send)


class _BodyTooLarge(Exception):
    pass


async def _too_large(send):
    await send({"type": "http.response.start", "status": 413,
                "headers": [(b"content-type", b"application/json")]})
    await send({"type": "http.response.body", "body": b'{"detail":"request too large"}'})


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    h = response.headers
    h["Cache-Control"] = "no-store"
    h["X-Content-Type-Options"] = "nosniff"
    h["X-Frame-Options"] = "DENY"
    h["Referrer-Policy"] = "no-referrer"
    h["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
    h["Cross-Origin-Resource-Policy"] = "same-origin"
    return response


app.add_middleware(TrustedHostMiddleware, allowed_hosts=settings.allowed_hosts)
app.add_middleware(BodyLimit, limit=settings.max_body_bytes)


@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, exc: RequestValidationError):
    # Field and reason only: never echo the submitted input back.
    errors = [{"field": ".".join(str(p) for p in e["loc"][1:]) or "body", "msg": e["msg"]} for e in exc.errors()]
    return JSONResponse({"detail": "invalid input", "errors": errors}, status_code=422)


@app.exception_handler(Exception)
async def unhandled(_: Request, exc: Exception):
    log.exception("unhandled error", exc_info=exc)
    return JSONResponse({"detail": "internal error"}, status_code=500)


@app.get("/healthz")
def healthz():
    return {"ok": True}


app.include_router(public.router, dependencies=[Depends(require_service)])
app.include_router(admin.router, dependencies=[Depends(require_service)])
