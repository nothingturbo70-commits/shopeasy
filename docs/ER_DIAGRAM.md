# ShopEasy Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ CART_ITEMS : owns
    USERS ||--o{ ORDERS : places
    CATEGORIES ||--o{ PRODUCTS : contains
    PRODUCTS ||--o{ CART_ITEMS : appears_in
    ORDERS ||--o{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : referenced_by

    USERS {
        int id PK
        text name
        text email UK
        text password_hash
        text role
        text phone
        text address
    }

    CATEGORIES {
        int id PK
        text name UK
    }

    PRODUCTS {
        int id PK
        int category_id FK
        text name
        text description
        int price
        int stock
        text image_url
        int is_active
    }

    CART_ITEMS {
        int id PK
        int user_id FK
        int product_id FK
        int quantity
    }

    ORDERS {
        int id PK
        int user_id FK
        int total_amount
        text status
        text shipping_name
        text shipping_phone
        text shipping_address
        text shipping_city
        text shipping_pincode
        text payment_method
    }

    ORDER_ITEMS {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        int unit_price
    }


```

## Relationships

1. One user can own multiple cart items.
2. One user can place multiple orders.
3. One category can contain multiple products.
4. One product can appear in multiple cart items.
5. One order can contain multiple order items.
6. One product can be referenced by multiple order items.
