import logging
import smtplib
import ssl
from email.message import EmailMessage

from .config import get_settings

log = logging.getLogger("smeag.mail")


def notify_new_inquiry(inquiry_id: int, name: str, email: str, subject: str | None, message: str) -> None:
    """Send a plain-text notification. User input goes in the body, Reply-To and the (single-line) subject.

    EmailMessage refuses CR/LF in header values, and email was validated by Pydantic,
    so header injection is not possible here.
    """
    s = get_settings()
    if not (s.smtp_host and s.mail_from and s.mail_to):
        return
    msg = EmailMessage()
    msg["From"] = s.mail_from
    msg["To"] = s.mail_to
    msg["Reply-To"] = email
    # subject is validated as a single line (no CR/LF) and capped at 150 chars
    msg["Subject"] = f"[SMEAG inquiry #{inquiry_id}] {subject or 'Contact form'}"
    msg.set_content(
        f"New inquiry #{inquiry_id}\n\nName: {name}\nEmail: {email}\nSubject: {subject or '-'}\n\n"
        f"{message}\n\n-- Reply from the admin console or directly to this e-mail."
    )
    try:
        ctx = ssl.create_default_context()
        with smtplib.SMTP(s.smtp_host, s.smtp_port, timeout=15) as smtp:
            smtp.starttls(context=ctx)  # refuse to send credentials in the clear
            if s.smtp_user and s.smtp_password:
                smtp.login(s.smtp_user, s.smtp_password)
            smtp.send_message(msg)
    except Exception:  # never let mail failure lose the stored inquiry
        log.exception("inquiry notification failed for #%s", inquiry_id)
