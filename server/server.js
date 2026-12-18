require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./db');
const authRoutes = require('./routes/auth');
const cartRoutes = require('./routes/cart');
const path = require('path');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

const app = express();

app.use(cors({
    origin: 'http://127.0.0.1:3000'
}));
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, '../public')));
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to ShopEasy API',
        status: 'Running'
    });
});


// GET PRODUCTS WITH SEARCH, CATEGORY, SORTING AND PAGINATION
app.get('/api/products', (req, res) => {
    const search = String(req.query.search || '').trim();
    const category = req.query.category;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 8));
    const offset = (page - 1) * limit;

    const sortOptions = {
        price_asc: 'products.price ASC',
        price_desc: 'products.price DESC'
    };
    const orderBy = sortOptions[req.query.sort] || 'products.id DESC';

    let where = 'WHERE products.is_active = 1';
    const params = [];

    if (search) {
        where += ' AND products.name LIKE ?';
        params.push(`%${search}%`);
    }

    if (category) {
        where += ' AND products.category_id = ?';
        params.push(category);
    }

    const total = db.prepare(`
        SELECT COUNT(*) AS count
        FROM products
        ${where}
    `).get(...params).count;

    const products = db.prepare(`
        SELECT products.id, products.name, products.description,
               products.price, products.stock, products.image_url,
               categories.name AS category
        FROM products
        JOIN categories ON products.category_id = categories.id
        ${where}
        ORDER BY ${orderBy}
        LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    res.json({
        products,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
    });
});

// GET ALL CATEGORIES
app.get('/api/categories', (req, res) => {
    const categories = db.prepare(`
        SELECT id, name
        FROM categories
        ORDER BY name
    `).all();

    res.json(categories);
});
// GET SINGLE PRODUCT DETAILS
app.get('/api/products/:id', (req, res) => {
    const product = db.prepare(`
        SELECT products.id, products.name,
               products.description, products.price,
               products.stock, products.image_url,
               categories.name AS category
        FROM products
        JOIN categories
        ON products.category_id = categories.id
        WHERE products.id = ?
        AND products.is_active = 1
    `).get(req.params.id);

    if (!product) {
        return res.status(404).json({
            error: 'Product not found'
        });
    }

    res.json(product);
});
// START SERVER
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`ShopEasy server running on port ${PORT}`);
});

