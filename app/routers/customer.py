from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models

from ..schemas import OrderCreate

router = APIRouter(
    prefix="/customer",
    tags=["Customer"]
)

@router.get("/menu/{restaurant_id}/{table_id}")
def get_menu(
    restaurant_id: int,
    table_id: int,
    db: Session = Depends(get_db)
):
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == restaurant_id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    table = None
    if table_id and table_id > 0:
        table = db.query(models.Table).filter(
            models.Table.id == table_id,
            models.Table.restaurant_id == restaurant_id
        ).first()

    if not table:
        table = db.query(models.Table).filter(
            models.Table.restaurant_id == restaurant_id
        ).order_by(models.Table.table_number.asc()).first()

    if not table:
        raise HTTPException(status_code=404, detail="Table not found")

    menu = db.query(models.MenuItem).filter(
        models.MenuItem.restaurant_id == restaurant_id,
        models.MenuItem.available == "yes"
    ).all()

    return {
        "restaurant_id": restaurant_id,
        "table_id": table_id,
        "restaurant_name": restaurant.name,
        "table_label": f"T-{table.table_number:02d}",
        "menu": menu
    }


@router.post("/order")
def place_order(
    order: OrderCreate,
    db: Session = Depends(get_db)
):
    table = db.query(models.Table).filter(
        models.Table.id == order.table_id,
        models.Table.restaurant_id == order.restaurant_id
    ).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")

    if not order.items:
        raise HTTPException(status_code=400, detail="No items in order")

    new_order = models.Order(
        restaurant_id=order.restaurant_id,
        table_id=order.table_id,
        status="PLACED"
    )

    db.add(new_order)
    table.status = "Reserved"
    db.commit()
    db.refresh(new_order)

    for item in order.items:

        menu_item = db.query(models.MenuItem).filter(
            models.MenuItem.id == item.item_id,
            models.MenuItem.restaurant_id == order.restaurant_id,
            models.MenuItem.available == "yes"
        ).first()
        if not menu_item:
            raise HTTPException(status_code=400, detail=f"Invalid menu item {item.item_id}")

        if int(item.quantity) <= 0:
            raise HTTPException(status_code=400, detail=f"Invalid quantity for item {item.item_id}")

        portion = (item.portion or "FULL").upper()
        if portion not in {"FULL", "HALF"}:
            raise HTTPException(status_code=400, detail=f"Invalid portion for item {item.item_id}")

        selected_price = float(menu_item.price)
        if portion == "HALF":
            if menu_item.half_price is None:
                raise HTTPException(status_code=400, detail=f"Half portion not available for item {item.item_id}")
            selected_price = float(menu_item.half_price)

        order_item = models.OrderItem(
            order_id=new_order.id,
            item_id=item.item_id,
            quantity=item.quantity,
            price=selected_price,
            portion=portion
        )

        db.add(order_item)

    db.commit()

    return {
        "order_id": new_order.id,
        "status": "PLACED"
    }


@router.get("/order/{order_id}/status")
def get_order_status(
    order_id: int,
    db: Session = Depends(get_db)
):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    ui_status = {
        "PLACED": "New",
        "PREPARING": "Preparing",
        "READY": "Completed",
        "DELIVERED": "Completed",
    }.get(order.status, order.status)

    return {
        "order_id": order.id,
        "status": order.status,
        "ui_status": ui_status,
    }
