from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text, or_

from ..database import get_db
from .. import models
from ..schemas import BillCreate
from ..dependencies import restaurant_manager_required

router = APIRouter(
    prefix="/billing",
    tags=["Billing"]
)


def _ensure_order_billed_column(db: Session) -> None:
    columns = db.execute(text("PRAGMA table_info(orders)")).fetchall()
    column_names = {col[1] for col in columns}
    if "is_billed" not in column_names:
        db.execute(text("ALTER TABLE orders ADD COLUMN is_billed BOOLEAN DEFAULT 0"))
        db.commit()


def _generate_bill_for_orders(
    db: Session,
    restaurant_id: int,
    table_id: int,
    tax_percent: float,
    return_existing_if_empty: bool = True
):
    _ensure_order_billed_column(db)

    orders = db.query(models.Order).filter(
        models.Order.table_id == table_id,
        models.Order.restaurant_id == restaurant_id,
        models.Order.status.in_(["DELIVERED", "READY"]),
        or_(
            models.Order.is_billed == False,  # noqa: E712
            models.Order.is_billed.is_(None)
        )
    ).all()

    if not orders:
        if return_existing_if_empty:
            existing_bill = db.query(models.Bill).filter(
                models.Bill.restaurant_id == restaurant_id,
                models.Bill.table_id == table_id
            ).order_by(models.Bill.created_at.desc()).first()
            if existing_bill:
                return {
                    "bill_id": existing_bill.id,
                    "total": float(existing_bill.total_amount or 0),
                    "tax": float(existing_bill.tax or 0),
                    "final": float(existing_bill.final_amount or 0),
                    "reused_existing": True
                }
        raise HTTPException(status_code=404, detail="No completed orders pending billing for this table")

    total = 0.0
    bill_items = []

    for order in orders:
        items = db.query(models.OrderItem).filter(
            models.OrderItem.order_id == order.id
        ).all()

        for item in items:
            amount = item.quantity * item.price
            total += amount

            menu_item = db.query(models.MenuItem).filter(models.MenuItem.id == item.item_id).first()
            bill_items.append({
                "name": menu_item.name if menu_item else f"Item-{item.item_id}",
                "quantity": item.quantity,
                "price": item.price
            })

    tax_amount = total * (tax_percent / 100.0)
    final_amount = total + tax_amount

    new_bill = models.Bill(
        restaurant_id=restaurant_id,
        table_id=table_id,
        total_amount=total,
        tax=tax_amount,
        final_amount=final_amount
    )

    db.add(new_bill)
    db.commit()
    db.refresh(new_bill)

    for item in bill_items:
        bill_item = models.BillItem(
            bill_id=new_bill.id,
            item_name=item["name"],
            quantity=item["quantity"],
            price=item["price"]
        )
        db.add(bill_item)

    for order in orders:
        order.is_billed = True

    remaining_unbilled = db.query(models.Order).filter(
        models.Order.restaurant_id == restaurant_id,
        models.Order.table_id == table_id,
        or_(
            models.Order.is_billed == False,  # noqa: E712
            models.Order.is_billed.is_(None)
        )
    ).first()

    active_orders = db.query(models.Order).filter(
        models.Order.restaurant_id == restaurant_id,
        models.Order.table_id == table_id,
        models.Order.status.in_(["PLACED", "PREPARING", "READY"])
    ).first()

    table = db.query(models.Table).filter(
        models.Table.restaurant_id == restaurant_id,
        models.Table.id == table_id
    ).first()
    if table and (remaining_unbilled is None) and (active_orders is None):
        table.status = "Available"

    db.commit()

    return {
        "bill_id": new_bill.id,
        "total": total,
        "tax": tax_amount,
        "final": final_amount
    }


@router.post("/generate")
def generate_bill(
    bill: BillCreate,
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):
    return _generate_bill_for_orders(
        db=db,
        restaurant_id=user["restaurant_id"],
        table_id=bill.table_id,
        tax_percent=bill.tax_percent
    )


@router.post("/generate-for-order/{order_id}")
def generate_bill_for_order(
    order_id: int,
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):
    _ensure_order_billed_column(db)
    order = db.query(models.Order).filter(
        models.Order.id == order_id,
        models.Order.restaurant_id == user["restaurant_id"]
    ).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status != "DELIVERED":
        raise HTTPException(status_code=400, detail="Order must be DELIVERED before billing")
    if bool(order.is_billed):
        raise HTTPException(status_code=400, detail="Order already billed")

    return _generate_bill_for_orders(
        db=db,
        restaurant_id=user["restaurant_id"],
        table_id=order.table_id,
        tax_percent=5.0
    )


@router.get("/kot/orders")
def get_kot_orders(
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):
    active_orders = db.query(models.Order).filter(
        models.Order.restaurant_id == user["restaurant_id"],
        models.Order.status.in_(["PLACED", "PREPARING", "READY"])
    ).order_by(models.Order.created_at.desc()).all()

    result = []
    for order in active_orders:
        table = db.query(models.Table).filter(models.Table.id == order.table_id).first()
        table_label = f"T-{table.table_number:02d}" if table else f"T-{order.table_id}"
        result.append({
            "order_id": order.id,
            "order_label": f"ORD-{order.id}",
            "table_label": table_label,
            "status": order.status,
            "created_at": order.created_at
        })
    return result


@router.get("/kot/{order_id}")
def get_kot(
    order_id: int,
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):
    order = db.query(models.Order).filter(
        models.Order.id == order_id,
        models.Order.restaurant_id == user["restaurant_id"]
    ).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    table = db.query(models.Table).filter(models.Table.id == order.table_id).first()
    table_label = f"T-{table.table_number:02d}" if table else f"T-{order.table_id}"

    order_items = db.query(models.OrderItem).filter(models.OrderItem.order_id == order.id).all()
    lines = []
    for line in order_items:
        menu_item = db.query(models.MenuItem).filter(models.MenuItem.id == line.item_id).first()
        lines.append({
            "item_name": menu_item.name if menu_item else f"Item-{line.item_id}",
            "quantity": line.quantity,
            "price": line.price
        })

    return {
        "order_id": order.id,
        "order_label": f"ORD-{order.id}",
        "table_label": table_label,
        "status": order.status,
        "created_at": order.created_at,
        "items": lines
    }

@router.get("/{bill_id}")
def get_bill(
    bill_id: int,
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):

    bill = db.query(models.Bill).filter(
        models.Bill.id == bill_id,
        models.Bill.restaurant_id == user["restaurant_id"]
    ).first()

    items = db.query(models.BillItem).filter(
        models.BillItem.bill_id == bill_id
    ).all()

    return {
        "bill": bill,
        "items": items
    }


@router.put("/{bill_id}/pay")
def pay_bill(
    bill_id: int,
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):

    bill = db.query(models.Bill).filter(
        models.Bill.id == bill_id
    ).first()

    bill.status = "PAID"

    db.commit()

    return {"message": "Bill Paid"}


@router.get("/revenue/summary")
def revenue_summary(
    db: Session = Depends(get_db),
    user=Depends(restaurant_manager_required)
):

    bills = db.query(models.Bill).filter(
        models.Bill.restaurant_id == user["restaurant_id"],
        models.Bill.status == "PAID"
    ).all()

    total_revenue = sum(b.final_amount for b in bills)

    return {
        "total_revenue": total_revenue,
        "bills_count": len(bills)
    }
