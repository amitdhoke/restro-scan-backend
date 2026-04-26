#!/bin/bash

BASE_URL="http://localhost:8000"

echo "-------------------------------"
echo "Logging in as Admin"
echo "-------------------------------"

ADMIN_TOKEN=$(curl -s -X POST $BASE_URL/auth/login \
-H "Content-Type: application/json" \
-d '{"email":"admin@example.com","password":"admin123"}' | jq -r '.access_token')

echo "Admin Token Received"

echo "-------------------------------"
echo "Creating Restaurant"
echo "-------------------------------"

curl -s -X POST $BASE_URL/admin/restaurants \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-H "Content-Type: application/json" \
-d '{"name":"Demo Restaurant"}'

echo "Restaurant Created"

echo "-------------------------------"
echo "Creating Users"
echo "-------------------------------"

curl -s -X POST $BASE_URL/admin/users \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-H "Content-Type: application/json" \
-d '{"email":"manager@demo.com","password":"123456","role":"restaurant_manager","restaurant_id":1}'

curl -s -X POST $BASE_URL/admin/users \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-H "Content-Type: application/json" \
-d '{"email":"kitchen@demo.com","password":"123456","role":"kitchen","restaurant_id":1}'

curl -s -X POST $BASE_URL/admin/users \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-H "Content-Type: application/json" \
-d '{"email":"waiter@demo.com","password":"123456","role":"waiter","restaurant_id":1}'

echo "Users Created"

echo "-------------------------------"
echo "Manager Login"
echo "-------------------------------"

MANAGER_TOKEN=$(curl -s -X POST $BASE_URL/auth/login \
-H "Content-Type: application/json" \
-d '{"email":"manager@demo.com","password":"123456"}' | jq -r '.access_token')

echo "Manager Token Received"

echo "-------------------------------"
echo "Creating Tables"
echo "-------------------------------"

for i in {1..5}
do
curl -s -X POST $BASE_URL/restaurant/tables \
-H "Authorization: Bearer $MANAGER_TOKEN" \
-H "Content-Type: application/json" \
-d "{\"table_number\":$i}"
done

echo "Tables Created"

echo "-------------------------------"
echo "Adding Menu Items"
echo "-------------------------------"

curl -s -X POST $BASE_URL/restaurant/menu \
-H "Authorization: Bearer $MANAGER_TOKEN" \
-H "Content-Type: application/json" \
-d '{"name":"Burger","description":"Chicken Burger","price":120,"category":"Fast Food"}'

curl -s -X POST $BASE_URL/restaurant/menu \
-H "Authorization: Bearer $MANAGER_TOKEN" \
-H "Content-Type: application/json" \
-d '{"name":"Pizza","description":"Cheese Pizza","price":250,"category":"Fast Food"}'

curl -s -X POST $BASE_URL/restaurant/menu \
-H "Authorization: Bearer $MANAGER_TOKEN" \
-H "Content-Type: application/json" \
-d '{"name":"Pasta","description":"White Sauce Pasta","price":180,"category":"Italian"}'

curl -s -X POST $BASE_URL/restaurant/menu \
-H "Authorization: Bearer $MANAGER_TOKEN" \
-H "Content-Type: application/json" \
-d '{"name":"Cold Drink","description":"Coke","price":50,"category":"Drinks"}'

curl -s -X POST $BASE_URL/restaurant/menu \
-H "Authorization: Bearer $MANAGER_TOKEN" \
-H "Content-Type: application/json" \
-d '{"name":"Coffee","description":"Hot Coffee","price":80,"category":"Drinks"}'

echo "Menu Created"

echo "-------------------------------"
echo "Customer Placing Order"
echo "-------------------------------"

curl -s -X POST $BASE_URL/customer/order \
-H "Content-Type: application/json" \
-d '{
"restaurant_id":1,
"table_id":1,
"items":[
{"item_id":1,"quantity":2},
{"item_id":2,"quantity":1}
]
}'

echo "Order Placed"

echo "-------------------------------"
echo "Kitchen Login"
echo "-------------------------------"

KITCHEN_TOKEN=$(curl -s -X POST $BASE_URL/auth/login \
-H "Content-Type: application/json" \
-d '{"email":"kitchen@demo.com","password":"123456"}' | jq -r '.access_token')

echo "Kitchen Processing Order"

curl -s -X PUT $BASE_URL/kitchen/orders/1/start \
-H "Authorization: Bearer $KITCHEN_TOKEN"

curl -s -X PUT $BASE_URL/kitchen/orders/1/ready \
-H "Authorization: Bearer $KITCHEN_TOKEN"

echo "Order Ready"

echo "-------------------------------"
echo "Waiter Login"
echo "-------------------------------"

WAITER_TOKEN=$(curl -s -X POST $BASE_URL/auth/login \
-H "Content-Type: application/json" \
-d '{"email":"waiter@demo.com","password":"123456"}' | jq -r '.access_token')

curl -s -X PUT $BASE_URL/waiter/orders/1/deliver \
-H "Authorization: Bearer $WAITER_TOKEN"

echo "Order Delivered"

echo "-------------------------------"
echo "Generating Bill"
echo "-------------------------------"

curl -s -X POST $BASE_URL/billing/generate \
-H "Authorization: Bearer $MANAGER_TOKEN" \
-H "Content-Type: application/json" \
-d '{"table_id":1,"tax_percent":5}'

echo "Bill Generated"

echo "-------------------------------"
echo "Paying Bill"
echo "-------------------------------"

curl -s -X PUT $BASE_URL/billing/1/pay \
-H "Authorization: Bearer $MANAGER_TOKEN"

echo "Bill Paid"

echo "-------------------------------"
echo "Revenue Summary"
echo "-------------------------------"

curl -s $BASE_URL/billing/revenue/summary \
-H "Authorization: Bearer $MANAGER_TOKEN"

echo ""
echo "✔ COMPLETE SYSTEM TEST FINISHED"
