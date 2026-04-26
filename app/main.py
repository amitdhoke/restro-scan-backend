from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from .database import engine, SessionLocal
from .models import Base
from .routers import auth, platform, restaurant
from .routers import customer
from .routers import kitchen
from .routers import waiter
from .routers import billing

app = FastAPI(title="Restaurant Platform API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "null",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)


def _run_lightweight_migrations():
    db = SessionLocal()
    try:
        order_columns = db.execute(text("PRAGMA table_info(orders)")).fetchall()
        order_column_names = {col[1] for col in order_columns}
        if "is_billed" not in order_column_names:
            db.execute(text("ALTER TABLE orders ADD COLUMN is_billed BOOLEAN DEFAULT 0"))
            db.commit()

        menu_columns = db.execute(text("PRAGMA table_info(menu_items)")).fetchall()
        menu_column_names = {col[1] for col in menu_columns}
        if "half_price" not in menu_column_names:
            db.execute(text("ALTER TABLE menu_items ADD COLUMN half_price FLOAT"))
            db.commit()

        order_item_columns = db.execute(text("PRAGMA table_info(order_items)")).fetchall()
        order_item_column_names = {col[1] for col in order_item_columns}
        if "portion" not in order_item_column_names:
            db.execute(text("ALTER TABLE order_items ADD COLUMN portion TEXT DEFAULT 'FULL'"))
            db.commit()

        table_columns = db.execute(text("PRAGMA table_info(tables)")).fetchall()
        table_column_names = {col[1] for col in table_columns}
        if "status" not in table_column_names:
            db.execute(text("ALTER TABLE tables ADD COLUMN status TEXT DEFAULT 'Available'"))
            db.commit()
    finally:
        db.close()


_run_lightweight_migrations()

app.include_router(auth.router)
app.include_router(platform.router)
app.include_router(restaurant.router)

app.include_router(customer.router)
app.include_router(kitchen.router)
app.include_router(waiter.router)
app.include_router(billing.router)


@app.get("/")
def root():
    return {"message": "Restaurant Platform Running"}
