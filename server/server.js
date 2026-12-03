require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./db');
const authRoutes = require('./routes/auth');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to ShopEasy API',
        status: 'Running'
    });
});

app.get('/api/products', (req, res) => {
    const products = db.prepare(`
        SELECT id, name, description, price, stock, image_url
        FROM products
        WHERE is_active = 1
    `).all();

    res.json(products);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`ShopEasy server running on port ${PORT}`);
});
