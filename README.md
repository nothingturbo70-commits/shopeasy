# ShopEasy - E-Commerce Application

## Project Overview
ShopEasy is a full-stack e-commerce web application where customers can browse products, search and filter products, manage their shopping cart, place Cash on Delivery orders and view order history.

Administrators can manage products, categories and customer orders.

## Technology Stack
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js and Express.js
- Database: SQLite with better-sqlite3
- Authentication: JSON Web Tokens (JWT)
- Password hashing: bcryptjs
- Version control: Git and GitHub

## Main Features

### Guest
- Browse products
- Search products
- Filter by category
- View product details
- Register and log in

### Customer
- Add products to cart
- Update quantities and remove items
- Checkout with shipping information
- Cash on Delivery
- View order history and details

### Administrator
- Add, edit and deactivate products
- Manage categories
- View customer orders
- Update order status

## Installation

1. Clone the GitHub repository:
   git clone https://github.com/nothingturbo70-commits/shopeasy.git

2. Enter the server directory:
   cd shopeasy/server

3. Install dependencies:
   npm install

4. Create the environment file:
   cp .env.example .env

5. Set PORT=3000 and a strong random JWT_SECRET in .env.

6. Initialize a fresh database using schema.sql and seed.sql.

7. Register an account and promote your own account to admin using the database.

8. Start the server:
   npm start

9. Open http://127.0.0.1:3000/

## Database
The project uses six tables:
- users
- categories
- products
- cart_items
- orders
- order_items

Product prices and order amounts are stored as integer paise.

## Security
- Password hashing using bcryptjs
- JWT-based authentication
- Role-based administrator access
- Parameterized SQL queries
- Server-side input validation
- Safe handling of dynamic user content
- Private environment configuration

## Payment
Cash on Delivery is supported. No external payment gateway is integrated.

## Documentation
- API reference: docs/API.md
- ER diagram: docs/ER_DIAGRAM.md

## GitHub
https://github.com/nothingturbo70-commits/shopeasy
