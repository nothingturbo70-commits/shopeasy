
const API_URL = 'http://127.0.0.1:3000';

const checkoutForm = document.getElementById('checkoutForm');

// CHECK LOGIN
const token = localStorage.getItem('token');

if (!token) {
    alert('Please login before checkout.');
    window.location.href = 'login.html';
}

// PLACE ORDER
checkoutForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const orderDetails = {
        shipping_name: document.getElementById('fullName').value.trim(),
        shipping_phone: document.getElementById('phone').value.trim(),
        shipping_address: document.getElementById('address').value.trim(),
        shipping_city: document.getElementById('city').value.trim(),
        shipping_pincode: document.getElementById('pincode').value.trim()
    };

    try {
        const response = await fetch(`${API_URL}/api/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(orderDetails)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || 'Unable to place order.');
            return;
        }

        alert(`Order placed successfully! Order ID: ${data.orderId}`);

        window.location.href =
            `order-success.html?id=${data.orderId}`;

    } catch (error) {
        alert('Cannot connect to server.');
    }
});
