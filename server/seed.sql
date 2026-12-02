PRAGMA foreign_keys = ON;

INSERT INTO categories (name) VALUES
('Electronics'),
('Fashion'),
('Home & Kitchen');

INSERT INTO products
(category_id, name, description, price, stock, image_url)
VALUES
(1, 'Wireless Mouse', 'Ergonomic wireless mouse', 59900, 20, 'https://placehold.co/300x300?text=Mouse'),
(1, 'Mechanical Keyboard', 'RGB mechanical keyboard', 249900, 12, 'https://placehold.co/300x300?text=Keyboard'),
(1, 'USB-C Cable', 'Fast charging cable', 29900, 0, 'https://placehold.co/300x300?text=Cable'),
(1, 'Bluetooth Headphones', 'Wireless stereo headphones', 149900, 3, 'https://placehold.co/300x300?text=Headphones'),
(1, 'Power Bank', '10000mAh portable charger', 119900, 4, 'https://placehold.co/300x300?text=Powerbank'),

(2, 'Cotton T-Shirt', 'Comfortable cotton T-shirt', 49900, 30, 'https://placehold.co/300x300?text=Tshirt'),
(2, 'Denim Jeans', 'Classic blue denim jeans', 129900, 15, 'https://placehold.co/300x300?text=Jeans'),
(2, 'Casual Shirt', 'Regular fit casual shirt', 89900, 18, 'https://placehold.co/300x300?text=Shirt'),
(2, 'Sports Shoes', 'Lightweight running shoes', 199900, 10, 'https://placehold.co/300x300?text=Shoes'),
(2, 'Backpack', 'Everyday travel backpack', 99900, 8, 'https://placehold.co/300x300?text=Backpack'),

(3, 'Water Bottle', 'Stainless steel water bottle', 39900, 25, 'https://placehold.co/300x300?text=Bottle'),
(3, 'Coffee Mug', 'Ceramic coffee mug', 24900, 40, 'https://placehold.co/300x300?text=Mug'),
(3, 'Table Lamp', 'Modern LED table lamp', 79900, 14, 'https://placehold.co/300x300?text=Lamp'),
(3, 'Bedsheet Set', 'Soft double bedsheet set', 89900, 9, 'https://placehold.co/300x300?text=Bedsheet'),
(3, 'Storage Organizer', 'Multipurpose storage box', 54900, 16, 'https://placehold.co/300x300?text=Organizer');
