import os
import tempfile

_tmp = tempfile.mkdtemp()
os.environ.update({
    "SMEAG_ENV": "development",
    "SMEAG_DATABASE_URL": f"sqlite:///{_tmp}/test.db",
    "SMEAG_SERVICE_TOKEN": "s" * 40,
    "SMEAG_JWT_SECRET": "j" * 40,
    "SMEAG_IP_HASH_SALT": "salt-" * 4,
    "SMEAG_ALLOWED_HOSTS": '["testserver"]',
    "SMEAG_INQUIRIES_PER_HOUR": "3",
})

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.db import SessionLocal  # noqa: E402
from app.main import app  # noqa: E402
from app.models import AdminUser  # noqa: E402
from app.security import hash_password  # noqa: E402

SVC = {"x-service-token": "s" * 40}
ADMIN_PW = "correct horse battery 9"


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        with SessionLocal() as db:
            db.add(AdminUser(username="admin", password_hash=hash_password(ADMIN_PW)))
            db.commit()
        yield c
