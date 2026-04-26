from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text

from ..database import get_db
from .. import models, schemas
from ..security import verify_password, create_access_token, hash_password
from ..dependencies import get_current_user

from pydantic import BaseModel


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

class LoginRequest(BaseModel):
    email: str
    password: str


def _split_name(full_name: str | None) -> tuple[str, str]:
    if not full_name:
        return "", ""
    parts = full_name.strip().split(" ", 1)
    first = parts[0] if parts else ""
    last = parts[1] if len(parts) > 1 else ""
    return first, last


def _verify_or_upgrade_legacy_password(db: Session, user: models.User, plain_password: str) -> bool:
    try:
        return verify_password(plain_password, user.password)
    except Exception:
        # Backward compatibility for local legacy DB rows stored as plain text.
        if user.password == plain_password:
            user.password = hash_password(plain_password)
            db.commit()
            return True
        return False


def _ensure_profile_avatar_column(db: Session) -> None:
    columns = db.execute(text("PRAGMA table_info(user_profiles)")).fetchall()
    has_avatar_image = any(col[1] == "avatar_image" for col in columns)
    has_email_notifications = any(col[1] == "email_notifications" for col in columns)
    has_sms_notifications = any(col[1] == "sms_notifications" for col in columns)
    if not has_avatar_image:
        db.execute(text("ALTER TABLE user_profiles ADD COLUMN avatar_image TEXT"))
        db.commit()
    if not has_email_notifications:
        db.execute(text("ALTER TABLE user_profiles ADD COLUMN email_notifications BOOLEAN DEFAULT 1"))
        db.commit()
    if not has_sms_notifications:
        db.execute(text("ALTER TABLE user_profiles ADD COLUMN sms_notifications BOOLEAN DEFAULT 0"))
        db.commit()


def _ensure_settings_columns(db: Session) -> None:
    columns = db.execute(text("PRAGMA table_info(user_settings)")).fetchall()
    if not columns:
        return

    existing = {col[1] for col in columns}
    migrations = [
        ("language", "TEXT DEFAULT 'English'"),
        ("timezone", "TEXT DEFAULT 'Asia/Kolkata'"),
        ("date_format", "TEXT DEFAULT 'DD/MM/YYYY'"),
        ("currency", "TEXT DEFAULT 'INR'"),
        ("desktop_notifications", "BOOLEAN DEFAULT 1"),
        ("order_alert_sound", "BOOLEAN DEFAULT 1"),
        ("daily_email_summary", "BOOLEAN DEFAULT 0"),
        ("weekly_report", "BOOLEAN DEFAULT 1"),
        ("weekly_report_day", "TEXT DEFAULT 'Monday'"),
        ("two_factor_required", "BOOLEAN DEFAULT 0"),
        ("session_timeout_minutes", "INTEGER DEFAULT 60"),
        ("auto_logout_minutes", "INTEGER DEFAULT 30"),
        ("low_stock_alert", "BOOLEAN DEFAULT 1"),
        ("low_stock_threshold", "INTEGER DEFAULT 10"),
        ("auto_print_kot", "BOOLEAN DEFAULT 0"),
        ("tax_percent_default", "FLOAT DEFAULT 5.0"),
        ("service_charge_enabled", "BOOLEAN DEFAULT 0"),
        ("compact_mode", "BOOLEAN DEFAULT 0"),
        ("default_dashboard_page", "TEXT DEFAULT 'dashboard'"),
    ]
    changed = False
    for col_name, col_def in migrations:
        if col_name not in existing:
            db.execute(text(f"ALTER TABLE user_settings ADD COLUMN {col_name} {col_def}"))
            changed = True
    if changed:
        db.commit()


def _get_or_create_user_settings(db: Session, user_id: int) -> models.UserSettings:
    _ensure_settings_columns(db)
    settings = db.query(models.UserSettings).filter(models.UserSettings.user_id == user_id).first()
    if not settings:
        settings = models.UserSettings(user_id=user_id)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings


@router.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):

    user = db.query(models.User).filter(models.User.email == data.email).first()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    password_ok = _verify_or_upgrade_legacy_password(db, user, data.password)

    if not password_ok:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token(
        {
            "user_id": user.id,
            "role": user.role,
            "restaurant_id": user.restaurant_id
        }
    )

    return {"access_token": token}


@router.put("/change-password")
def change_password(
    data: schemas.ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user = db.query(models.User).filter(models.User.id == current_user.get("user_id")).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if len(data.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters")

    current_password_ok = _verify_or_upgrade_legacy_password(db, user, data.current_password)
    if not current_password_ok:
        raise HTTPException(status_code=401, detail="Current password is incorrect")

    user.password = hash_password(data.new_password)
    db.commit()

    return {"message": "Password changed successfully"}


@router.get("/profile")
def get_profile(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    _ensure_profile_avatar_column(db)
    user = db.query(models.User).filter(models.User.id == current_user.get("user_id")).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    profile = db.query(models.UserProfile).filter(models.UserProfile.user_id == user.id).first()
    first_name, last_name = _split_name(user.name)

    return {
        "first_name": profile.first_name if profile and profile.first_name is not None else first_name,
        "last_name": profile.last_name if profile and profile.last_name is not None else last_name,
        "email": user.email,
        "mobile": profile.mobile if profile else "",
        "gender": profile.gender if profile else "",
        "dob": profile.dob if profile else "",
        "address": profile.address if profile else "",
        "city": profile.city if profile else "",
        "state": profile.state if profile else "",
        "country": profile.country if profile else "",
        "postal_code": profile.postal_code if profile else "",
        "bio": profile.bio if profile else "",
        "avatar_image": profile.avatar_image if profile else "",
        "email_notifications": profile.email_notifications if profile and profile.email_notifications is not None else True,
        "sms_notifications": profile.sms_notifications if profile and profile.sms_notifications is not None else False,
        "role": user.role,
    }


@router.put("/profile")
def update_profile(
    data: schemas.ProfileUpdateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    _ensure_profile_avatar_column(db)
    user = db.query(models.User).filter(models.User.id == current_user.get("user_id")).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    existing_with_email = db.query(models.User).filter(
        models.User.email == data.email,
        models.User.id != user.id
    ).first()
    if existing_with_email:
        raise HTTPException(status_code=400, detail="Email already in use")

    user.name = f"{data.first_name.strip()} {data.last_name.strip()}".strip()
    user.email = data.email.strip()

    profile = db.query(models.UserProfile).filter(models.UserProfile.user_id == user.id).first()
    if not profile:
        profile = models.UserProfile(user_id=user.id)
        db.add(profile)

    profile.first_name = data.first_name
    profile.last_name = data.last_name
    profile.mobile = data.mobile
    profile.gender = data.gender
    profile.dob = data.dob
    profile.address = data.address
    profile.city = data.city
    profile.state = data.state
    profile.country = data.country
    profile.postal_code = data.postal_code
    profile.bio = data.bio
    profile.avatar_image = data.avatar_image
    if data.email_notifications is not None:
        profile.email_notifications = data.email_notifications
    if data.sms_notifications is not None:
        profile.sms_notifications = data.sms_notifications

    db.commit()

    return {"message": "Profile updated successfully"}


@router.get("/settings")
def get_settings(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user = db.query(models.User).filter(models.User.id == current_user.get("user_id")).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    settings = _get_or_create_user_settings(db, user.id)

    return {
        "language": settings.language,
        "timezone": settings.timezone,
        "date_format": settings.date_format,
        "currency": settings.currency,
        "desktop_notifications": settings.desktop_notifications,
        "order_alert_sound": settings.order_alert_sound,
        "daily_email_summary": settings.daily_email_summary,
        "weekly_report": settings.weekly_report,
        "weekly_report_day": settings.weekly_report_day,
        "two_factor_required": settings.two_factor_required,
        "session_timeout_minutes": settings.session_timeout_minutes,
        "auto_logout_minutes": settings.auto_logout_minutes,
        "low_stock_alert": settings.low_stock_alert,
        "low_stock_threshold": settings.low_stock_threshold,
        "auto_print_kot": settings.auto_print_kot,
        "tax_percent_default": settings.tax_percent_default,
        "service_charge_enabled": settings.service_charge_enabled,
        "compact_mode": settings.compact_mode,
        "default_dashboard_page": settings.default_dashboard_page,
    }


@router.put("/settings")
def update_settings(
    data: schemas.SettingsUpdateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user = db.query(models.User).filter(models.User.id == current_user.get("user_id")).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    settings = _get_or_create_user_settings(db, user.id)

    payload = data.model_dump(exclude_none=True)
    for field, value in payload.items():
        if hasattr(settings, field):
            setattr(settings, field, value)

    if settings.session_timeout_minutes is not None and settings.session_timeout_minutes < 5:
        raise HTTPException(status_code=400, detail="Session timeout should be at least 5 minutes")
    if settings.auto_logout_minutes is not None and settings.auto_logout_minutes < 5:
        raise HTTPException(status_code=400, detail="Auto logout should be at least 5 minutes")
    if settings.low_stock_threshold is not None and settings.low_stock_threshold < 0:
        raise HTTPException(status_code=400, detail="Low stock threshold cannot be negative")

    db.commit()
    return {"message": "Settings updated successfully"}
