from functools import lru_cache

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """All settings come from SMEAG_* environment variables (or api/.env)."""

    model_config = SettingsConfigDict(env_prefix="SMEAG_", env_file=".env", extra="ignore")

    env: str = "development"  # development | production
    database_url: str = "sqlite:///./smeag.db"

    # Shared secret that only the Node web server knows. Every non-health call needs it.
    service_token: str = Field(min_length=32)
    # Secret for signing admin JWTs. Different from service_token.
    jwt_secret: str = Field(min_length=32)
    jwt_ttl_minutes: int = Field(default=30, ge=5, le=240)
    # Salt for hashing client IPs before they are stored (no raw IPs in the DB).
    ip_hash_salt: str = Field(min_length=16)

    allowed_hosts: list[str] = ["127.0.0.1", "localhost", "api"]
    max_body_bytes: int = 32_768

    # Login lockout
    max_failed_logins: int = 5
    lockout_minutes: int = 15

    # Inquiry rate limit (per hashed client IP), on top of the web server's limiter
    inquiries_per_hour: int = 5

    # Optional e-mail notification for new inquiries
    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_user: str | None = None
    smtp_password: str | None = None
    mail_from: str | None = None
    mail_to: str | None = None

    @property
    def is_production(self) -> bool:
        return self.env == "production"

    @model_validator(mode="after")
    def _distinct_secrets(self):
        if len({self.service_token, self.jwt_secret, self.ip_hash_salt}) != 3:
            raise ValueError("service_token, jwt_secret and ip_hash_salt must all be different")
        if self.is_production and self.database_url.startswith("sqlite") and "/data/" not in self.database_url:
            # SQLite is allowed in production only on the mounted data volume.
            raise ValueError("In production use Postgres or sqlite under /data/")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
