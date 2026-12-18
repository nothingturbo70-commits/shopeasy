
const API_URL = 'http://127.0.0.1:3000/api/cart';

const token = localStorage.getItem('token');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');

async function loadCart() {
    if (!token) {
        alert('Please login first.');
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await fetch(API_URL, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || 'Unable to load cart');
            return;
        }

        if (data.items.length === 0) {
            cartItems.innerHTML = '<p>Your cart is empty.</p>';
        } else {
            cartItems.innerHTML = data.items.map(item => `
                <div class="cart-item">

<h3>${String(item.name ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
})[char])}</h3>
                    <p>Price: ₹${(item.price / 100).toFixed(2)}</p>
                    <p>Quantity: ${item.quantity}</p>

                    <button onclick="changeQuantity(${item.product_id}, ${item.quantity - 1})">−</button>
                    <button onclick="changeQuantity(${item.product_id}, ${item.quantity + 1})">+</button>

                    <p>Subtotal: ₹${(item.subtotal / 100).toFixed(2)}</p>

                    <button onclick="removeItem(${item.product_id})">
                        Remove
                    </button>
                </div>
            `).join('');
        }

        cartTotal.textContent =
            `Total: ₹${(data.total / 100).toFixed(2)}`;

    } catch (error) {
        alert('Cannot connect to server.');
    }
}

// CHANGE QUANTITY
async function changeQuantity(productId, quantity) {
    if (quantity < 1) {
        return removeItem(productId);
    }

    const response = await fetch(`${API_URL}/${productId}`, {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ quantity })
    });

    const data = await response.json();

    if (!response.ok) {
        alert(data.error || 'Unable to update quantity');
        return;
    }

    loadCart();
}

// REMOVE ITEM
async function removeItem(productId) {
    const response = await fetch(`${API_URL}/${productId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (response.ok) {
        loadCart();
    } else {
        alert('Unable to remove product.');
    }
}

loadCart();

