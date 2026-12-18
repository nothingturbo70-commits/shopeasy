
const express = require('express');
const router = express.Router();

const db = require('../db');
const {
    authenticateToken,
    requireAdmin
} = require('../middleware/auth');

// All routes below require admin login
router.use(authenticateToken, requireAdmin);


// GET ADMIN DASHBOARD STATISTICS
router.get('/stats', (req, res) => {
    const stats = {
        products: db.prepare(`
            SELECT COUNT(*) AS total
            FROM products WHERE is_active = 1
        `).get().total,

        customers: db.prepare(`
            SELECT COUNT(*) AS total
            FROM users WHERE role = 'customer'
        `).get().total,

        orders: db.prepare(`
            SELECT COUNT(*) AS total
            FROM orders
        `).get().total,

        sales: db.prepare(`
            SELECT COALESCE(SUM(total_amount), 0) AS total
            FROM orders
        `).get().total
    };

    res.json(stats);
});

// GET ACTIVE PRODUCTS
router.get('/products', (req, res) => {
    const products = db.prepare(`
        SELECT id, name, description, price,
               stock, category_id, image_url, is_active
        FROM products
        WHERE is_active = 1
        ORDER BY id DESC
    `).all();

    res.json(products);
});

// ADD PRODUCT
router.post('/products', (req, res) => {
    const {
        name, description, price,
        stock, category_id, image_url
    } = req.body;

    if (
        typeof name !== 'string' ||
        !name.trim() || name.trim().length > 100 ||
        typeof description !== 'string' ||
        !description.trim() || description.trim().length > 2000 ||
        !Number.isInteger(Number(price)) || Number(price) <= 0 ||
        !Number.isInteger(Number(stock)) || Number(stock) < 0 ||
        !Number.isInteger(Number(category_id)) || Number(category_id) <= 0 ||
        (image_url !== undefined &&
            (typeof image_url !== 'string' || image_url.length > 1000))
    ) {
        return res.status(400).json({
            error: 'Please provide valid product details.'
        });
    }

    try {
        const result = db.prepare(`
            INSERT INTO products
            (name, description, price, stock,
             category_id, image_url, is_active)
            VALUES (?, ?, ?, ?, ?, ?, 1)
        `).run(
            name.trim(),
            description.trim(),
            Math.round(Number(price) * 100),
            Number(stock),
            Number(category_id),
            image_url || ''
        );

        res.status(201).json({
            message: 'Product added successfully.',
            id: result.lastInsertRowid
        });
    } catch (error) {
        res.status(400).json({
            error: 'Unable to add product. Check category.'
        });
    }
});

// UPDATE PRODUCT
router.put('/products/:id', (req, res) => {
    const {
        name, description, price,
        stock, category_id, image_url
    } = req.body;

    if (
        typeof name !== 'string' ||
        !name.trim() || name.trim().length > 100 ||
        typeof description !== 'string' ||
        !description.trim() || description.trim().length > 2000 ||
        !Number.isInteger(Number(price)) || Number(price) <= 0 ||
        !Number.isInteger(Number(stock)) || Number(stock) < 0 ||
        !Number.isInteger(Number(category_id)) || Number(category_id) <= 0 ||
        (image_url !== undefined &&
            (typeof image_url !== 'string' || image_url.length > 1000))
    ) {
        return res.status(400).json({
            error: 'Please provide valid product details.'
        });
    }

    const result = db.prepare(`
        UPDATE products
        SET name = ?, description = ?, price = ?,
            stock = ?, category_id = ?, image_url = ?
        WHERE id = ?
    `).run(
        name.trim(),
        description.trim(),
        Math.round(Number(price) * 100),
        Number(stock),
        Number(category_id),
        image_url || '',
        req.params.id
    );

    if (!result.changes) {
        return res.status(404).json({
            error: 'Product not found.'
        });
    }

    res.json({ message: 'Product updated successfully.' });
});

// DELETE PRODUCT (SOFT DELETE)
router.delete('/products/:id', (req, res) => {
    const result = db.prepare(`
        UPDATE products
        SET is_active = 0
        WHERE id = ?
    `).run(req.params.id);

    if (!result.changes) {
        return res.status(404).json({
            error: 'Product not found.'
        });
    }

    res.json({ message: 'Product removed successfully.' });
});

// GET CATEGORIES
router.get('/categories', (req, res) => {
    const categories = db.prepare(`
        SELECT id, name
        FROM categories
        ORDER BY name
    `).all();

    res.json(categories);
});

// UPDATE CATEGORY
router.put('/categories/:id', (req, res) => {
    const categoryId = Number(req.params.id);

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({
            error: 'Invalid category ID.'
        });
    }

    const { name } = req.body;

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        name.trim().length > 50
    ) {
        return res.status(400).json({
            error: 'Category name is required.'
        });
    }

    try {
        const result = db.prepare(`
            UPDATE categories
            SET name = ?
            WHERE id = ?
        `).run(name.trim(), categoryId);

        if (!result.changes) {
            return res.status(404).json({
                error: 'Category not found.'
            });
        }

        res.json({
            message: 'Category updated successfully.'
        });
    } catch (error) {
        res.status(400).json({
            error: 'Category name already exists.'
        });
    }
});


// ADD CATEGORY
router.post('/categories', (req, res) => {
    const { name } = req.body;

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        name.trim().length > 50
    ) {
        return res.status(400).json({
            error: 'Category name is required.'
        });
    }

    try {
        const result = db.prepare(`
            INSERT INTO categories (name)
            VALUES (?)
        `).run(name.trim());

        res.status(201).json({
            message: 'Category added successfully.',
            id: result.lastInsertRowid
        });
    } catch (error) {
        res.status(400).json({
            error: 'Category already exists or is invalid.'
        });
    }
});

// DELETE CATEGORY (ONLY IF NO PRODUCTS ARE LINKED)
router.delete('/categories/:id', (req, res) => {
    const categoryId = Number(req.params.id);

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({
            error: 'Invalid category ID.'
        });
    }

    const linkedProducts = db.prepare(`
        SELECT COUNT(*) AS total
        FROM products
        WHERE category_id = ?
    `).get(categoryId);

    if (linkedProducts.total > 0) {
        return res.status(400).json({
            error: 'Cannot delete category. Products are linked to it.'
        });
    }

    const result = db.prepare(`
        DELETE FROM categories
        WHERE id = ?
    `).run(categoryId);

    if (!result.changes) {
        return res.status(404).json({
            error: 'Category not found.'
        });
    }

    res.json({
        message: 'Category deleted successfully.'
    });
});


// VIEW ALL ORDERS
router.get('/orders', (req, res) => {
    const orders = db.prepare(`
        SELECT orders.*,
               users.name AS customer_name,
               users.email AS customer_email
        FROM orders
        JOIN users ON users.id = orders.user_id
        ORDER BY orders.id DESC
    `).all();

    const getItems = db.prepare(`
        SELECT products.name,
               order_items.quantity,
               order_items.unit_price
        FROM order_items
        JOIN products
        ON products.id = order_items.product_id
        WHERE order_items.order_id = ?
    `);

    const result = orders.map(order => ({
        ...order,
        items: getItems.all(order.id)
    }));

    res.json(result);
});

// UPDATE ORDER STATUS
router.patch('/orders/:id/status', (req, res) => {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
        return res.status(400).json({
            error: 'Invalid order ID.'
        });
    }

    const { status } = req.body;
    const allowedStatuses = [
        'Placed',
        'Shipped',
        'Delivered'
    ];

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            error: 'Invalid order status.'
        });
    }

    const result = db.prepare(`
        UPDATE orders
        SET status = ?
        WHERE id = ?
    `).run(status, orderId);

    if (!result.changes) {
        return res.status(404).json({
            error: 'Order not found.'
        });
    }

    res.json({
        message: 'Order status updated successfully.'
    });
});

module.exports = router;
