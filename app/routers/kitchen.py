from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models
from ..dependencies import get_current_user

router = APIRouter(
    prefix="/kitchen",
    tags=["Kitchen"]
)

@router.get("/orders")
def get_orders(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    orders = db.query(models.Order).filter(
        models.Order.restaurant_id == user["restaurant_id"],
        models.Order.status == "PLACED"
    ).all()

    return orders

@router.put("/orders/{order_id}/start")
def start_order(
    order_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    order = db.query(models.Order).filter(
        models.Order.id == order_id
    ).first()

    order.status = "PREPARING"

    db.commit()

    return order

@router.put("/orders/{order_id}/ready")
def ready_order(
    order_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    order = db.query(models.Order).filter(
        models.Order.id == order_id
    ).first()

    order.status = "READY"

    db.commit()

    return order