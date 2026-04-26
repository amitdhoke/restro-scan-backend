from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models
from ..dependencies import get_current_user

router = APIRouter(
    prefix="/waiter",
    tags=["Waiter"]
)

@router.get("/orders")
def ready_orders(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    orders = db.query(models.Order).filter(
        models.Order.restaurant_id == user["restaurant_id"],
        models.Order.status == "READY"
    ).all()

    return orders


@router.put("/orders/{order_id}/deliver")
def deliver_order(
    order_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    order = db.query(models.Order).filter(
        models.Order.id == order_id
    ).first()

    order.status = "DELIVERED"

    db.commit()

    return order