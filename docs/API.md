# ShopEasy API Reference

Base URL: http://127.0.0.1:3000

Protected routes require:
Authorization: Bearer <JWT_TOKEN>

## 1. Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Authenticated |

## 2. Products and Categories

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/products | Public |
| GET | /api/products?search=mouse | Public |
| GET | /api/products?category=1 | Public |
| GET | /api/products/:id | Public |
| GET | /api/categories | Public |

## 3. Shopping Cart

All routes require authentication.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/cart | View cart |
| POST | /api/cart | Add product or update quantity |
| PATCH | /api/cart/:productId | Update quantity |
| DELETE | /api/cart/:productId | Remove item |

## 4. Orders

All routes require authentication.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/orders | Place COD order |
| GET | /api/orders | View customer order history |

Checkout validates shipping details, checks stock and uses a database transaction to create the order, save order items, reduce stock and clear the cart.

## 5. Administrator Products

Admin access required.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/admin/products | List products |
| POST | /api/admin/products | Add product |
| PUT | /api/admin/products/:id | Edit product |
| DELETE | /api/admin/products/:id | Deactivate product |

## 6. Administrator Categories

Admin access required.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/admin/categories | List categories |
| POST | /api/admin/categories | Add category |
| PUT | /api/admin/categories/:id | Edit category |
| DELETE | /api/admin/categories/:id | Delete category |

## 7. Administrator Orders

Admin access required.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/admin/orders | View all orders |
| PATCH | /api/admin/orders/:id/status | Update order status |

Supported status values: Placed, Shipped and Delivered.

## HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Forbidden |
| 404 | Not found |
| 500 | Server error |

## Notes
- Prices are stored in integer paise.
- Public product listings exclude inactive products.
- Customers can access only their own cart and orders.
- Admin routes require authentication and administrator authorization.
- Logout clears the token on the client.
