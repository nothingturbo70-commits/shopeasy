
const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET CUSTOMER CART
router.get('/', authenticateToken, (req, res) => {
    try {
        const items = db.prepare(`
            SELECT
                cart_items.product_id,
                products.name,
                products.price,
                products.image_url,
                products.stock,
                cart_items.quantity,
                (products.price * cart_items.quantity) AS subtotal
            FROM cart_items
            JOIN products ON products.id = cart_items.product_id
            WHERE cart_items.user_id = ?
AND products.is_active = 1
        `).all(req.user.id);

        const total = items.reduce((sum, item) => sum + item.subtotal, 0);

        res.json({ items, total });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Unable to load cart' });
    }
});

// ADD PRODUCT TO CART
router.post('/', authenticateToken, (req, res) => {
    try {
        const productId = Number(req.body.productId);
        const quantity = Number(req.body.quantity ?? 1);

        if (!Number.isInteger(productId) || productId <= 0 ||
            !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({ error: 'Invalid product or quantity' });
        }

        const product = db.prepare(`
            SELECT id, stock, is_active
            FROM products
            WHERE id = ?
        `).get(productId);

        if (!product || product.is_active !== 1) {
            return res.status(404).json({ error: 'Product not found' });
        }

        const existing = db.prepare(`
            SELECT quantity FROM cart_items
            WHERE user_id = ? AND product_id = ?
        `).get(req.user.id, productId);

        const newQuantity = (existing?.quantity || 0) + quantity;

        if (newQuantity > product.stock) {
            return res.status(400).json({ error: 'Not enough stock available' });
        }

        db.prepare(`
            INSERT INTO cart_items (user_id, product_id, quantity)
            VALUES (?, ?, ?)
            ON CONFLICT(user_id, product_id)
            DO UPDATE SET quantity = excluded.quantity
        `).run(req.user.id, productId, newQuantity);

        res.json({ message: 'Product added to cart' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Unable to add product' });
    }
});

// UPDATE CART QUANTITY
router.patch('/:productId', authenticateToken, (req, res) => {
    try {
        const productId = Number(req.params.productId);
        const quantity = Number(req.body.quantity);

        if (!Number.isInteger(productId) || productId <= 0 ||
            !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({ error: 'Invalid product or quantity' });
        }

        const product = db.prepare(`
            SELECT stock, is_active FROM products WHERE id = ?
        `).get(productId);

        if (!product || product.is_active !== 1) {
            return res.status(404).json({ error: 'Product not found' });
        }

        if (quantity > product.stock) {
            return res.status(400).json({ error: 'Not enough stock available' });
        }

        const result = db.prepare(`
            UPDATE cart_items
            SET quantity = ?
            WHERE user_id = ? AND product_id = ?
        `).run(quantity, req.user.id, productId);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Cart item not found' });
        }

        res.json({ message: 'Cart quantity updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Unable to update cart' });
    }
});

// REMOVE PRODUCT FROM CART
router.delete('/:productId', authenticateToken, (req, res) => {
    try {
        const productId = Number(req.params.productId);

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({ error: 'Invalid product ID' });
        }

const result = db.prepare(`
    DELETE FROM cart_items
    WHERE user_id = ? AND product_id = ?
`).run(req.user.id, productId);

if (result.changes === 0) {
    return res.status(404).json({
        error: 'Cart item not found'
    });
}

res.json({ message: 'Product removed from cart' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Unable to remove product' });
    }
});

module.exports = router;
