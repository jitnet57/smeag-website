"""Create an admin account or reset its password.

    uv run python -m scripts.create_admin <username>

The password is read from the terminal (never from argv, so it stays out of shell history).
Resetting a password also bumps token_version, which signs out every existing session.
"""

import getpass
import re
import sys

from sqlalchemy import select

from app.db import Base, SessionLocal, engine
from app.models import AdminUser
from app.security import hash_password, validate_new_password


def main() -> int:
    if len(sys.argv) != 2 or not re.fullmatch(r"[A-Za-z0-9_.-]{3,40}", sys.argv[1]):
        print("usage: python -m scripts.create_admin <username>  (3-40 chars: letters, digits, . _ -)")
        return 2
    username = sys.argv[1]
    pw = getpass.getpass("New password (min 12 chars): ")
    if pw != getpass.getpass("Repeat: "):
        print("Passwords do not match.")
        return 1
    try:
        validate_new_password(pw, username)
    except ValueError as e:
        print(e)
        return 1

    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        user = db.scalar(select(AdminUser).where(AdminUser.username == username))
        if user is None:
            db.add(AdminUser(username=username, password_hash=hash_password(pw)))
            print(f"Created admin '{username}'.")
        else:
            user.password_hash = hash_password(pw)
            user.token_version += 1
            user.failed_attempts = 0
            user.locked_until = None
            print(f"Password reset for '{username}'; existing sessions signed out.")
        db.commit()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
