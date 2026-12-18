
const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// PLACE CUSTOMER ORDER
router.post('/', authenticateToken, (req, res) => {
    try {
        const {
            shipping_name,
            shipping_phone,
            shipping_address,
            shipping_city,
            shipping_pincode
        } = req.body;

        // VALIDATE SHIPPING DETAILS
        if (
            typeof shipping_name !== 'string' ||
            !shipping_name.trim() ||
            shipping_name.trim().length > 80 ||
            typeof shipping_phone !== 'string' ||
            !/^[0-9]{10}$/.test(shipping_phone.trim()) ||
            typeof shipping_address !== 'string' ||
            !shipping_address.trim() ||
            shipping_address.trim().length > 250 ||
            typeof shipping_city !== 'string' ||
            !shipping_city.trim() ||
            shipping_city.trim().length > 80 ||
            typeof shipping_pincode !== 'string' ||
            !/^[0-9]{6}$/.test(shipping_pincode.trim())
        ) {
            return res.status(400).json({
                error: 'Please enter valid shipping details. Phone must be 10 digits and PIN code must be 6 digits.'
            });
        }

        const placeOrder = db.transaction(() => {
            const items = db.prepare(`
                SELECT
                    cart_items.product_id,
                    cart_items.quantity,
                    products.name,
                    products.price,
                    products.stock,
                    products.is_active
                FROM cart_items
                JOIN products
                    ON products.id = cart_items.product_id
                WHERE cart_items.user_id = ?
            `).all(req.user.id);

            if (items.length === 0) {
                throw new Error('Your cart is empty.');
            }

            let total = 0;

            for (const item of items) {
                if (
                    item.is_active !== 1 ||
                    item.stock < item.quantity
                ) {
                    throw new Error(
                        `Insufficient stock for ${item.name}.`
                    );
                }

                total += item.price * item.quantity;
            }

            const orderResult = db.prepare(`
                INSERT INTO orders (
                    user_id,
                    total_amount,
                    shipping_name,
                    shipping_phone,
                    shipping_address,
                    shipping_city,
                    shipping_pincode,
                    payment_method
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, 'COD')
            `).run(
                req.user.id,
                total,
                shipping_name.trim(),
                shipping_phone.trim(),
                shipping_address.trim(),
                shipping_city.trim(),
                shipping_pincode.trim()
            );

            const orderId = orderResult.lastInsertRowid;

            const addOrderItem = db.prepare(`
                INSERT INTO order_items (
                    order_id,
                    product_id,
                    quantity,
                    unit_price
                )
                VALUES (?, ?, ?, ?)
            `);

            const reduceStock = db.prepare(`
                UPDATE products
                SET stock = stock - ?
                WHERE id = ? AND stock >= ?
            `);

            for (const item of items) {
                addOrderItem.run(
                    orderId,
                    item.product_id,
                    item.quantity,
                    item.price
                );

                const result = reduceStock.run(
                    item.quantity,
                    item.product_id,
                    item.quantity
                );

                if (result.changes !== 1) {
                    throw new Error(
                        `Unable to update stock for ${item.name}.`
                    );
                }
            }

            db.prepare(`
                DELETE FROM cart_items
                WHERE user_id = ?
            `).run(req.user.id);

            return { orderId, total };
        });

        const order = placeOrder();

        res.status(201).json({
            message: 'Order placed successfully!',
            orderId: order.orderId,
            total: order.total,
            paymentMethod: 'COD'
        });
} catch (error) {
    console.error(error);

    const isClientError = [
        'Your cart is empty.',
    ].includes(error.message) ||
    error.message.startsWith('Insufficient stock') ||
    error.message.startsWith('Unable to update stock');

    res.status(isClientError ? 400 : 500).json({
        error: error.message || 'Unable to place order.'
    });
}

});
// GET LOGGED-IN CUSTOMER ORDERS
router.get('/', authenticateToken, (req, res) => {
    try {
        const orders = db.prepare(`
            SELECT
                id,
                total_amount,
                status,
                payment_method,
                created_at
            FROM orders
            WHERE user_id = ?
            ORDER BY id DESC
        `).all(req.user.id);

        const getItems = db.prepare(`
            SELECT
                order_items.product_id,
                products.name,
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

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Unable to load orders.'
        });
    }
});

// GET ONE ORDER (CUSTOMER CAN ONLY VIEW THEIR OWN ORDER)
router.get('/:id', authenticateToken, (req, res) => {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
        return res.status(400).json({
            error: 'Invalid order ID.'
        });
    }

    try {
        const order = db.prepare(`
            SELECT
                id, total_amount, status, payment_method,
                shipping_name, shipping_phone,
                shipping_address, shipping_city,
                shipping_pincode, created_at
            FROM orders
            WHERE id = ? AND user_id = ?
        `).get(orderId, req.user.id);

        if (!order) {
            return res.status(404).json({
                error: 'Order not found.'
            });
        }

        const items = db.prepare(`
            SELECT
                order_items.product_id,
                products.name,
                order_items.quantity,
                order_items.unit_price
            FROM order_items
            JOIN products
                ON products.id = order_items.product_id
            WHERE order_items.order_id = ?
        `).all(orderId);

        res.json({ ...order, items });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Unable to load order details.'
        });
    }
});

module.exports = router;
