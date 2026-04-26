from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
import base64
import io
import os
import socket
import qrcode
import qrcode.image.svg

from ..database import get_db
from .. import models, schemas
from ..dependencies import restaurant_manager_required

router = APIRouter(
    prefix="/restaurant",
    tags=["Restaurant Manager"]
)


ORDER_STATUS_TO_UI = {
    "PLACED": "New",
    "PREPARING": "Preparing",
    "READY": "Completed",
    "DELIVERED": "Completed",
}

UI_STATUS_TO_ORDER = {
    "New": "PLACED",
    "Preparing": "PREPARING",
    "Completed": "DELIVERED",
}

def _resolve_customer_app_base_url() -> str:
    configured = os.getenv("CUSTOMER_APP_BASE_URL")
    if configured:
        return configured.rstrip("/")

    lan_ip = "127.0.0.1"
    sock = None
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.connect(("8.8.8.8", 80))
        lan_ip = sock.getsockname()[0]
    except Exception:
        pass
    finally:
        if sock:
            sock.close()

    return f"http://{lan_ip}:5173/restroscan_full.html"


def _order_total(db: Session, order_id: int) -> float:
    total = db.query(func.sum(models.OrderItem.quantity * models.OrderItem.price)).filter(
        models.OrderItem.order_id == order_id
    ).scalar()
    return float(total or 0)


def _order_items_text(db: Session, order_id: int) -> str:
    items = db.query(models.OrderItem, models.MenuItem).join(
        models.MenuItem, models.MenuItem.id == models.OrderItem.item_id
    ).filter(
        models.OrderItem.order_id == order_id
    ).all()

    if not items:
        return "-"

    parts = []
    for order_item, menu_item in items:
        portion = (order_item.portion or "FULL").title()
        parts.append(f"{menu_item.name} ({portion}) x{order_item.quantity}")
    return ", ".join(parts)


@router.post("/tables")
def create_table(
    table: schemas.TableCreate,
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):

    new_table = models.Table(
        table_number=table.table_number,
        status=table.status or "Available",
        restaurant_id=user["restaurant_id"]
    )

    db.add(new_table)
    db.commit()
    db.refresh(new_table)

    return new_table

@router.get("/tables")
def get_tables(
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):

    tables = db.query(models.Table).filter(
        models.Table.restaurant_id == user["restaurant_id"]
    ).all()

    return tables


@router.put("/tables/{table_id}/status")
def update_table_status(
    table_id: int,
    payload: schemas.TableStatusUpdate,
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):
    allowed = {"Available", "Reserved", "Dining", "Preparing"}
    next_status = (payload.status or "").strip().title()
    if next_status not in allowed:
        raise HTTPException(status_code=400, detail="Invalid table status")

    table = db.query(models.Table).filter(
        models.Table.id == table_id,
        models.Table.restaurant_id == user["restaurant_id"]
    ).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")

    table.status = next_status
    db.commit()
    db.refresh(table)
    return table


@router.get("/qrcodes")
def get_table_qrcodes(
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):
    tables = db.query(models.Table).filter(
        models.Table.restaurant_id == user["restaurant_id"]
    ).order_by(models.Table.table_number.asc()).all()

    qr_rows = []
    should_commit = False
    customer_app_base = _resolve_customer_app_base_url()
    for table in tables:
        default_payload = f"{customer_app_base}?restaurant_id={user['restaurant_id']}&table_id={table.id}"
        qr_payload = table.qr_code or default_payload
        if qr_payload.startswith("restroscan://"):
            qr_payload = default_payload
        if not table.qr_code or table.qr_code != qr_payload:
            table.qr_code = qr_payload
            should_commit = True

        qr = qrcode.QRCode(version=1, box_size=8, border=2)
        qr.add_data(qr_payload)
        qr.make(fit=True)
        img = qr.make_image(image_factory=qrcode.image.svg.SvgImage)

        buffer = io.BytesIO()
        img.save(buffer)
        encoded = base64.b64encode(buffer.getvalue()).decode("utf-8")

        qr_rows.append({
            "table_id": table.id,
            "table_number": table.table_number,
            "table_label": f"T-{table.table_number:02d}",
            "qr_payload": qr_payload,
            "qr_image": f"data:image/svg+xml;base64,{encoded}",
        })

    if should_commit:
        db.commit()

    return qr_rows

@router.post("/menu")
def create_menu_item(
    item: schemas.MenuItemCreate,
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):

    new_item = models.MenuItem(
        name=item.name,
        description=item.description,
        price=item.price,
        half_price=item.half_price,
        category=item.category,
        restaurant_id=user["restaurant_id"],
        available="yes"
    )

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return new_item

@router.get("/menu")
def get_menu(
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):

    items = db.query(models.MenuItem).filter(
        models.MenuItem.restaurant_id == user["restaurant_id"]
    ).all()

    return items

@router.put("/menu/{item_id}")
def update_menu_item(
    item_id: int,
    item: schemas.MenuItemCreate,
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):

    menu_item = db.query(models.MenuItem).filter(
        models.MenuItem.id == item_id,
        models.MenuItem.restaurant_id == user["restaurant_id"]
    ).first()

    if not menu_item:
        raise HTTPException(status_code=404, detail="Item not found")

    menu_item.name = item.name
    menu_item.description = item.description
    menu_item.price = item.price
    menu_item.half_price = item.half_price
    menu_item.category = item.category

    db.commit()

    return menu_item

@router.delete("/menu/{item_id}")
def delete_menu_item(
    item_id: int,
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):

    menu_item = db.query(models.MenuItem).filter(
        models.MenuItem.id == item_id,
        models.MenuItem.restaurant_id == user["restaurant_id"]
    ).first()

    if not menu_item:
        raise HTTPException(status_code=404, detail="Item not found")

    db.delete(menu_item)
    db.commit()

    return {"message": "Item deleted"}


@router.get("/orders")
def get_orders(
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):

    orders = db.query(models.Order).filter(
        models.Order.restaurant_id == user["restaurant_id"]
    ).all()

    return orders


@router.put("/orders/{order_id}/status")
def update_order_status(
    order_id: int,
    payload: schemas.OrderStatusUpdate,
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):
    order = db.query(models.Order).filter(
        models.Order.id == order_id,
        models.Order.restaurant_id == user["restaurant_id"]
    ).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    normalized_status = UI_STATUS_TO_ORDER.get(payload.status, payload.status.upper())
    order.status = normalized_status
    db.commit()
    db.refresh(order)
    return order


@router.get("/staff")
def get_staff(
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):
    staff = db.query(models.User).filter(
        models.User.restaurant_id == user["restaurant_id"]
    ).all()
    return staff


@router.post("/staff")
def create_staff(
    payload: schemas.StaffCreate,
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):
    from ..security import hash_password

    allowed_roles = {"kitchen", "waiter", "cashier", "restaurant_manager"}
    role = payload.role.lower().strip()
    if role not in allowed_roles:
        raise HTTPException(status_code=400, detail="Invalid role")

    existing = db.query(models.User).filter(models.User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")

    new_staff = models.User(
        name=payload.name,
        email=payload.email,
        password=hash_password(payload.password),
        role=role,
        restaurant_id=user["restaurant_id"]
    )

    db.add(new_staff)
    db.commit()
    db.refresh(new_staff)
    return new_staff


@router.get("/dashboard")
def dashboard_data(
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):
    restaurant_id = user["restaurant_id"]

    tables = db.query(models.Table).filter(
        models.Table.restaurant_id == restaurant_id
    ).all()
    menu_items = db.query(models.MenuItem).filter(
        models.MenuItem.restaurant_id == restaurant_id
    ).all()
    orders = db.query(models.Order).filter(
        models.Order.restaurant_id == restaurant_id
    ).order_by(models.Order.created_at.desc()).all()
    staff = db.query(models.User).filter(
        models.User.restaurant_id == restaurant_id
    ).all()

    table_rows = []
    table_status_changed = False
    for table in tables:
        has_unbilled_orders = db.query(models.Order.id).filter(
            models.Order.restaurant_id == restaurant_id,
            models.Order.table_id == table.id,
            or_(
                models.Order.is_billed == False,  # noqa: E712
                models.Order.is_billed.is_(None)
            )
        ).first() is not None

        active_order = db.query(models.Order).filter(
            models.Order.restaurant_id == restaurant_id,
            models.Order.table_id == table.id,
            models.Order.status.in_(["PLACED", "PREPARING", "READY"])
        ).order_by(models.Order.created_at.desc()).first()

        table_status = "Available"
        table_amount = 0.0
        if has_unbilled_orders:
            table_status = "Reserved"
            if table.status != "Reserved":
                table.status = "Reserved"
                table_status_changed = True
            if active_order:
                table_amount = _order_total(db, active_order.id)
        elif active_order:
            table_status = "Preparing"
            table_amount = _order_total(db, active_order.id)
        elif table.status != "Available":
            table.status = "Available"
            table_status_changed = True

        table_rows.append({
            "id": f"T-{table.table_number:02d}",
            "table_id": table.id,
            "table_number": table.table_number,
            "status": table_status,
            "amount": table_amount,
            "guests": 0,
            "order": f"ORD-{active_order.id}" if active_order else None,
        })

    if table_status_changed:
        db.commit()

    order_rows = []
    for order in orders:
        table = next((t for t in tables if t.id == order.table_id), None)
        order_rows.append({
            "id": f"ORD-{order.id}",
            "order_id": order.id,
            "table": f"T-{table.table_number:02d}" if table else f"T-{order.table_id}",
            "table_id": order.table_id,
            "guests": 0,
            "items": _order_items_text(db, order.id),
            "amount": _order_total(db, order.id),
            "status": ORDER_STATUS_TO_UI.get(order.status, order.status.title()),
            "time": order.created_at.strftime("%I:%M %p") if order.created_at else "-",
            "created_at": order.created_at.isoformat() if order.created_at else None,
            "category": "-",
        })

    menu_rows = []
    for item in menu_items:
        order_count = db.query(func.sum(models.OrderItem.quantity)).filter(
            models.OrderItem.item_id == item.id
        ).scalar()
        menu_rows.append({
            "id": item.id,
            "name": item.name,
            "category": item.category,
            "price": item.price,
            "half_price": item.half_price,
            "available": item.available == "yes",
            "veg": "chicken" not in item.name.lower() and "mutton" not in item.name.lower(),
            "orders": int(order_count or 0),
        })

    staff_rows = []
    for member in staff:
        staff_rows.append({
            "id": member.id,
            "name": member.name,
            "role": member.role.replace("_", " ").title(),
            "status": "Active",
            "shift": "Morning",
            "orders": 0,
            "email": member.email,
        })

    return {
        "orders": order_rows,
        "tables": table_rows,
        "menu_items": menu_rows,
        "staff": staff_rows,
    }
