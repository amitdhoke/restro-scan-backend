from pydantic import BaseModel

class BillCreate(BaseModel):

    table_id: int
    tax_percent: float

    
class RestaurantCreate(BaseModel):
    name: str
    address: str
    phone: str


class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    role: str | None = None
    restaurant_id: int | None = None


class TableCreate(BaseModel):
    table_number: int
    status: str | None = "Available"
    restaurant_id: int | None = None


class TableStatusUpdate(BaseModel):
    status: str


class MenuItemCreate(BaseModel):
    name: str
    description: str
    price: float
    half_price: float | None = None
    category: str
    restaurant_id: int | None = None


class OrderItemSchema(BaseModel):
    item_id: int
    quantity: int
    portion: str | None = "FULL"


class OrderCreate(BaseModel):
    table_id: int
    restaurant_id: int
    items: list[OrderItemSchema]


class OrderStatusUpdate(BaseModel):
    status: str


class StaffCreate(BaseModel):
    name: str
    email: str
    password: str
    role: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


class ProfileUpdateRequest(BaseModel):
    first_name: str
    last_name: str
    email: str
    mobile: str | None = None
    gender: str | None = None
    dob: str | None = None
    address: str | None = None
    city: str | None = None
    state: str | None = None
    country: str | None = None
    postal_code: str | None = None
    bio: str | None = None
    avatar_image: str | None = None
    email_notifications: bool | None = None
    sms_notifications: bool | None = None


class SettingsUpdateRequest(BaseModel):
    language: str | None = None
    timezone: str | None = None
    date_format: str | None = None
    currency: str | None = None

    desktop_notifications: bool | None = None
    order_alert_sound: bool | None = None
    daily_email_summary: bool | None = None
    weekly_report: bool | None = None
    weekly_report_day: str | None = None

    two_factor_required: bool | None = None
    session_timeout_minutes: int | None = None
    auto_logout_minutes: int | None = None

    low_stock_alert: bool | None = None
    low_stock_threshold: int | None = None
    auto_print_kot: bool | None = None
    tax_percent_default: float | None = None
    service_charge_enabled: bool | None = None

    compact_mode: bool | None = None
    default_dashboard_page: str | None = None
