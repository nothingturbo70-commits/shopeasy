
const API_URL = 'http://127.0.0.1:3000';

const ordersList = document.getElementById('ordersList');
const token = localStorage.getItem('token');

// CHECK LOGIN
if (!token) {
    alert('Please login to view your orders.');
    window.location.href = 'login.html';
}

// LOAD CUSTOMER ORDERS
async function loadOrders() {
    try {
        const response = await fetch(`${API_URL}/api/orders`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const orders = await response.json();

        if (!response.ok) {
            ordersList.textContent =
                orders.error || 'Unable to load orders.';
            return;
        }

        ordersList.replaceChildren();

        if (orders.length === 0) {
            ordersList.textContent = 'You have not placed any orders yet.';
            return;
        }

        orders.forEach(order => {
            const card = document.createElement('div');
            card.className = 'product-card';

            const heading = document.createElement('h2');
            heading.textContent = `Order #${order.id}`;

            const date = document.createElement('p');
            date.textContent = `Date: ${order.created_at}`;

            const total = document.createElement('h3');
            total.textContent =
                `Total: ₹${(order.total_amount / 100).toFixed(2)}`;

            const status = document.createElement('p');
            status.textContent = `Status: ${order.status}`;

            const payment = document.createElement('p');
            payment.textContent =
                `Payment: ${order.payment_method}`;

            const itemsHeading = document.createElement('h3');
            itemsHeading.textContent = 'Products:';

            card.append(
                heading,
                date,
                total,
                status,
                payment,
                itemsHeading
            );

            order.items.forEach(item => {
                const product = document.createElement('p');

                product.textContent =
                    `${item.name} × ${item.quantity} — ₹${(
                        item.unit_price * item.quantity / 100
                    ).toFixed(2)}`;

                card.appendChild(product);
            });

            ordersList.appendChild(card);
        });

    } catch (error) {
        ordersList.textContent = 'Cannot connect to server.';
        console.error(error);
    }
}

loadOrders();
