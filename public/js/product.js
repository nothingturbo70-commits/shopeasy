const API_URL = 'http://127.0.0.1:3000';

const productDetails = document.getElementById('productDetails');

const params = new URLSearchParams(window.location.search);
const productId = params.get('id');

// LOAD PRODUCT DETAILS
async function loadProductDetails() {
    if (!productId || !/^\d+$/.test(productId)) {
        productDetails.textContent = 'Invalid product.';
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/api/products/${productId}`
        );

        const product = await response.json();

        if (!response.ok) {
            productDetails.textContent = 'Product not found.';
            return;
        }

        productDetails.innerHTML = `
            <div class="product-card">
                <img src="${product.image_url}"
                     alt="${product.name}"
                     style="width:100%; max-width:300px; border-radius:10px;">

                <h1>${product.name}</h1>

                <p>${product.description}</p>

                <h2>₹${(product.price / 100).toFixed(2)}</h2>

                <p>Category: ${product.category}</p>

                <p>
                    ${product.stock > 0
                        ? `In Stock: ${product.stock}`
                        : 'Out of Stock'}
                </p>

                <button id="addToCartButton"
                    ${product.stock <= 0 ? 'disabled' : ''}>
                    ${product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
            </div>
        `;

        const addButton = document.getElementById('addToCartButton');

        if (product.stock > 0) {
            addButton.addEventListener('click', () => {
                addToCart(product.id);
            });
        }

    } catch (error) {
        productDetails.textContent = 'Unable to load product details.';
    }
}

// ADD TO CART
async function addToCart(productId) {
    const token = localStorage.getItem('token');

    if (!token) {
        alert('Please login before adding products to cart.');
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/cart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                productId: productId,
                quantity: 1
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || 'Unable to add product.');
            return;
        }

        alert('Product added to cart successfully!');

    } catch (error) {
        alert('Cannot connect to server.');
    }
}

loadProductDetails();
