import jwt

from app.db import SessionLocal
from app.models import AdminUser
from app.security import hash_password

from .conftest import ADMIN_PW, SVC

GOOD = {
    "name": "Kim Minsu", "email": "minsu@example.com", "nationality": "Korean", "messenger": "Kakaotalk",
    "gender": "Male", "subject": "IELTS 12 weeks", "message": "I want to study IELTS for 12 weeks from March.",
}


def hdr(ip="203.0.113.5", **extra):
    return {**SVC, "x-client-ip": ip, **extra}


def login(client, username="admin", password=ADMIN_PW, ip="198.51.100.1"):
    return client.post("/v1/admin/login", json={"username": username, "password": password}, headers=hdr(ip))


def test_health_is_public(client):
    assert client.get("/healthz").json() == {"ok": True}


def test_service_token_required(client):
    assert client.get("/v1/content").status_code == 401
    assert client.get("/v1/content", headers={"x-service-token": "x" * 40}).status_code == 401
    r = client.get("/v1/content", headers=SVC)
    assert r.status_code == 200 and len(r.json()["campuses"]) == 5


def test_security_headers(client):
    h = client.get("/healthz").headers
    assert h["x-frame-options"] == "DENY" and h["cache-control"] == "no-store"
    assert h["content-security-policy"].startswith("default-src 'none'")


def test_untrusted_host_rejected(client):
    assert client.get("/healthz", headers={"host": "evil.example"}).status_code == 400


def test_inquiry_created(client):
    r = client.post("/v1/inquiries", json=GOOD, headers=hdr("203.0.113.10"))
    assert r.status_code == 201 and r.json()["id"] > 0


def test_inquiry_validation_does_not_echo_input(client):
    bad = {**GOOD, "nationality": "<script>alert(1)</script>"}
    r = client.post("/v1/inquiries", json=bad, headers=hdr("203.0.113.11"))
    assert r.status_code == 422
    assert "<script>" not in r.text
    assert r.json()["errors"][0]["field"] == "nationality"


def test_inquiry_rejects_extra_fields_and_header_tricks(client):
    assert client.post("/v1/inquiries", json={**GOOD, "status": "closed"}, headers=hdr("203.0.113.12")).status_code == 422
    assert client.post("/v1/inquiries", json={**GOOD, "name": "a\r\nBcc: x@y.z"}, headers=hdr("203.0.113.12")).status_code == 422
    assert client.post("/v1/inquiries", json={**GOOD, "email": "a@b.c\nBcc: x@y.z"}, headers=hdr("203.0.113.12")).status_code == 422
    spam = {**GOOD, "message": "buy http://a.com http://b.com http://c.com now"}
    assert client.post("/v1/inquiries", json=spam, headers=hdr("203.0.113.12")).status_code == 422


def test_inquiry_rate_limit_per_client(client):
    codes = [client.post("/v1/inquiries", json=GOOD, headers=hdr("203.0.113.99")).status_code for _ in range(4)]
    assert codes == [201, 201, 201, 429]
    # another client is unaffected
    assert client.post("/v1/inquiries", json=GOOD, headers=hdr("203.0.113.98")).status_code == 201


def test_body_limit(client):
    big = {**GOOD, "message": "x" * 40_000}
    assert client.post("/v1/inquiries", json=big, headers=hdr("203.0.113.13")).status_code == 413


def test_login_and_list(client):
    r = login(client)
    assert r.status_code == 200
    tok = r.json()["token"]
    lst = client.get("/v1/admin/inquiries", headers=hdr(authorization=f"Bearer {tok}"))
    assert lst.status_code == 200 and lst.json()["total"] >= 1
    item = lst.json()["items"][0]
    upd = client.patch(f"/v1/admin/inquiries/{item['id']}", json={"status": "contacted"},
                       headers=hdr(authorization=f"Bearer {tok}"))
    assert upd.json()["status"] == "contacted"
    # LIKE wildcards are literal
    assert client.get("/v1/admin/inquiries?q=%25", headers=hdr(authorization=f"Bearer {tok}")).json()["total"] == 0


def test_admin_needs_jwt_and_service_token(client):
    tok = login(client).json()["token"]
    assert client.get("/v1/admin/inquiries", headers=hdr()).status_code == 401
    assert client.get("/v1/admin/inquiries", headers={"authorization": f"Bearer {tok}"}).status_code == 401


def test_forged_tokens_rejected(client):
    forged = jwt.encode({"sub": "1", "ver": 1, "aud": "smeag-admin", "iss": "smeag-api"}, "wrong" * 8, algorithm="HS256")
    none_alg = jwt.encode({"sub": "1", "ver": 1}, None, algorithm="none")
    for t in (forged, none_alg, "garbage"):
        assert client.get("/v1/admin/me", headers=hdr(authorization=f"Bearer {t}")).status_code == 401


def test_logout_revokes_token(client):
    tok = login(client).json()["token"]
    h = hdr(authorization=f"Bearer {tok}")
    assert client.get("/v1/admin/me", headers=h).status_code == 200
    assert client.post("/v1/admin/logout", headers=h).status_code == 204
    assert client.get("/v1/admin/me", headers=h).status_code == 401


def test_lockout_after_failed_logins(client):
    with SessionLocal() as db:
        db.add(AdminUser(username="locky", password_hash=hash_password("another good pass 1")))
        db.commit()
    for _ in range(5):
        assert login(client, "locky", "wrong", ip="198.51.100.7").status_code == 401
    # correct password is refused while locked
    assert login(client, "locky", "another good pass 1", ip="198.51.100.8").status_code == 401
    # unknown user gets the same answer
    assert login(client, "nobody", "x", ip="198.51.100.9").json() == {"detail": "sign-in failed"}
