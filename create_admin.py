from app.database import SessionLocal
from app.models import User, Restaurant, Table, MenuItem
from app.security import hash_password

db = SessionLocal()

admin_email = "admin@platform.com"
manager_email = "manager@demo.com"

admin = db.query(User).filter(User.email == admin_email).first()
if not admin:
    admin = User(
        name="Platform Admin",
        email=admin_email,
        password=hash_password("admin123"),
        role="platform_admin",
        restaurant_id=None
    )
    db.add(admin)
    db.commit()
else:
    admin.name = "Platform Admin"
    admin.password = hash_password("admin123")
    admin.role = "platform_admin"
    admin.restaurant_id = None
    db.commit()

restaurant = db.query(Restaurant).filter(Restaurant.name == "Demo Restaurant").first()
if not restaurant:
    restaurant = Restaurant(
        name="Demo Restaurant",
        address="Downtown",
        phone="9999999999"
    )
    db.add(restaurant)
    db.commit()
    db.refresh(restaurant)

manager = db.query(User).filter(User.email == manager_email).first()
if not manager:
    manager = User(
        name="Demo Manager",
        email=manager_email,
        password=hash_password("123456"),
        role="restaurant_manager",
        restaurant_id=restaurant.id
    )
    db.add(manager)
    db.commit()
else:
    manager.name = "Demo Manager"
    manager.password = hash_password("123456")
    manager.role = "restaurant_manager"
    manager.restaurant_id = restaurant.id
    db.commit()

existing_tables = db.query(Table).filter(Table.restaurant_id == restaurant.id).count()
if existing_tables == 0:
    for table_no in range(1, 7):
        db.add(Table(table_number=table_no, restaurant_id=restaurant.id))
    db.commit()

existing_menu = db.query(MenuItem).filter(MenuItem.restaurant_id == restaurant.id).count()
if existing_menu == 0:
    db.add_all([
        MenuItem(name="Chicken Biryani", description="Aromatic basmati rice with chicken", price=12.99, category="Main Course", available="yes", restaurant_id=restaurant.id),
        MenuItem(name="Paneer Masala", description="Paneer curry in rich gravy", price=10.99, category="Main Course", available="yes", restaurant_id=restaurant.id),
        MenuItem(name="Butter Naan", description="Tandoor naan with butter", price=1.99, category="Breads", available="yes", restaurant_id=restaurant.id),
        MenuItem(name="Lassi", description="Sweet yogurt drink", price=2.99, category="Beverages", available="yes", restaurant_id=restaurant.id),
    ])
    db.commit()

print("Bootstrap complete")
print(f"Admin: {admin_email} / admin123")
print(f"Manager: {manager_email} / 123456")
