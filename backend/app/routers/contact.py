import logging
import smtplib
from email.message import EmailMessage

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.concurrency import run_in_threadpool

from app.config import Settings, get_settings
from app.deps import limiter
from app.schemas import ContactRequest

log = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["contact"])


def _send(settings: Settings, body: ContactRequest) -> None:
    message = EmailMessage()
    message["Subject"] = f"MealVision contact: {body.name}"
    message["From"] = settings.mail_username
    message["To"] = settings.contact_recipient
    message["Reply-To"] = body.email
    message.set_content(f"From: {body.name} <{body.email}>\n\n{body.message}")

    with smtplib.SMTP(settings.mail_server, settings.mail_port, timeout=20) as smtp:
        smtp.starttls()
        smtp.login(settings.mail_username, settings.mail_password)
        smtp.send_message(message)


@router.post("/contact", status_code=202)
@limiter.limit("3/hour")
async def contact(
    request: Request, body: ContactRequest, settings: Settings = Depends(get_settings)
):
    if not (settings.mail_username and settings.mail_password and settings.contact_recipient):
        raise HTTPException(503, "The contact form is not configured.")
    try:
        await run_in_threadpool(_send, settings, body)
    except (smtplib.SMTPException, OSError) as exc:
        log.error("Contact email failed: %s", exc)
        raise HTTPException(502, "The message could not be sent.") from exc
    return {"status": "sent"}
