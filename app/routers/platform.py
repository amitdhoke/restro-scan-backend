from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas
from ..dependencies import platform_admin_required
from ..security import hash_password

router = APIRouter(
    prefix="/platform",
    tags=["Platform Admin"]
)


@router.post("/restaurants")
def create_restaurant(
    restaurant: schemas.RestaurantCreate,
    db: Session = Depends(get_db),
    user=Depends(platform_admin_required)
):

    new_restaurant = models.Restaurant(
        name=restaurant.name,
        address=restaurant.address,
        phone=restaurant.phone
    )

    db.add(new_restaurant)
    db.commit()
    db.refresh(new_restaurant)

    return new_restaurant


@router.get("/restaurants")
def get_restaurants(
    db: Session = Depends(get_db),
    user=Depends(platform_admin_required)
):

    restaurants = db.query(models.Restaurant).all()

    return restaurants


@router.get("/restaurants/{restaurant_id}")
def get_restaurant(
    restaurant_id: int,
    db: Session = Depends(get_db),
    user=Depends(platform_admin_required)
):

    restaurant = db.query(models.Restaurant).filter(
        models.Restaurant.id == restaurant_id
    ).first()

    return restaurant


@router.post("/restaurants/{restaurant_id}/manager")
def create_manager(
    restaurant_id: int,
    manager: schemas.UserCreate,
    db: Session = Depends(get_db),
    user=Depends(platform_admin_required)
):

    new_manager = models.User(
        name=manager.name,
        email=manager.email,
        password=hash_password(manager.password),
        role="restaurant_manager",
        restaurant_id=restaurant_id
    )

    db.add(new_manager)
    db.commit()
    db.refresh(new_manager)

    return new_manager