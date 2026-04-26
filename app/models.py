from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean
from sqlalchemy.sql import func
from .database import Base

from sqlalchemy import Column, Integer, Float, ForeignKey, String
from sqlalchemy.orm import relationship
from .database import Base

    

class Restaurant(Base):
    __tablename__ = "restaurants"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    address = Column(String)
    phone = Column(String)
    created_at = Column(DateTime, default=func.now())


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    restaurant_id = Column(Integer, ForeignKey("restaurants.id"), nullable=True)

    name = Column(String)
    email = Column(String, unique=True)
    password = Column(String)
    role = Column(String)


class Table(Base):
    __tablename__ = "tables"

    id = Column(Integer, primary_key=True, index=True)
    restaurant_id = Column(Integer, ForeignKey("restaurants.id"))

    table_number = Column(Integer)
    qr_code = Column(String)
    status = Column(String, default="Available")


class MenuItem(Base):
    __tablename__ = "menu_items"

    id = Column(Integer, primary_key=True, index=True)
    restaurant_id = Column(Integer, ForeignKey("restaurants.id"))

    name = Column(String)
    description = Column(String)
    price = Column(Float)
    half_price = Column(Float, nullable=True)
    category = Column(String)
    available = Column(String)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    restaurant_id = Column(Integer, ForeignKey("restaurants.id"))
    table_id = Column(Integer, ForeignKey("tables.id"))

    status = Column(String)
    is_billed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    item_id = Column(Integer, ForeignKey("menu_items.id"))

    quantity = Column(Integer)
    price = Column(Float)
    portion = Column(String, default="FULL")


# class Bill(Base):
#     __tablename__ = "bills"

#     id = Column(Integer, primary_key=True)
#     restaurant_id = Column(Integer, ForeignKey("restaurants.id"))
#     table_id = Column(Integer, ForeignKey("tables.id"))

#     subtotal = Column(Float)
#     tax = Column(Float)
#     discount = Column(Float)
#     total = Column(Float)

#     status = Column(String)
#     created_at = Column(DateTime, default=func.now())


class Bill(Base):

    __tablename__ = "bills"

    id = Column(Integer, primary_key=True, index=True)

    restaurant_id = Column(Integer, ForeignKey("restaurants.id"))
    table_id = Column(Integer, ForeignKey("tables.id"))

    total_amount = Column(Float)
    tax = Column(Float)
    final_amount = Column(Float)

    status = Column(String, default="UNPAID")
    created_at = Column(DateTime, default=func.now())


class BillItem(Base):

    __tablename__ = "bill_items"

    id = Column(Integer, primary_key=True, index=True)

    bill_id = Column(Integer, ForeignKey("bills.id"))
    item_name = Column(String)
    quantity = Column(Integer)
    price = Column(Float)


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)

    first_name = Column(String)
    last_name = Column(String)
    mobile = Column(String)
    gender = Column(String)
    dob = Column(String)
    address = Column(String)
    city = Column(String)
    state = Column(String)
    country = Column(String)
    postal_code = Column(String)
    bio = Column(String)
    avatar_image = Column(String)
    email_notifications = Column(Boolean, default=True)
    sms_notifications = Column(Boolean, default=False)


class UserSettings(Base):
    __tablename__ = "user_settings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)

    language = Column(String, default="English")
    timezone = Column(String, default="Asia/Kolkata")
    date_format = Column(String, default="DD/MM/YYYY")
    currency = Column(String, default="INR")

    desktop_notifications = Column(Boolean, default=True)
    order_alert_sound = Column(Boolean, default=True)
    daily_email_summary = Column(Boolean, default=False)
    weekly_report = Column(Boolean, default=True)
    weekly_report_day = Column(String, default="Monday")

    two_factor_required = Column(Boolean, default=False)
    session_timeout_minutes = Column(Integer, default=60)
    auto_logout_minutes = Column(Integer, default=30)

    low_stock_alert = Column(Boolean, default=True)
    low_stock_threshold = Column(Integer, default=10)
    auto_print_kot = Column(Boolean, default=False)
    tax_percent_default = Column(Float, default=5.0)
    service_charge_enabled = Column(Boolean, default=False)

    compact_mode = Column(Boolean, default=False)
    default_dashboard_page = Column(String, default="dashboard")
