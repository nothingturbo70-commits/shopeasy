const API_URL = 'http://127.0.0.1:3000';

const productDetails = document.getElementById('productDetails');
const params = new URLSearchParams(window.location.search);
const productId = params.get('id');

async function loadProductDetails() {
    if (!productId || !/^\d+$/.test(productId)) {
        productDetails.textContent = 'Invalid product.';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/products/${productId}`);
        const product = await response.json();

        if (!response.ok) {
            productDetails.textContent = 'Product not found.';
            return;
        }

        productDetails.replaceChildren();

        const card = document.createElement('div');
        card.className = 'product-card';

        const image = document.createElement('img');
        if (product.image_url) {
            try {
                const imageURL = new URL(product.image_url, window.location.origin);

                if (imageURL.protocol === 'http:' || imageURL.protocol === 'https:') {
                    image.src = imageURL.href;
                }
            } catch {
                image.alt = 'Product image unavailable';
            }
        }
        image.alt = product.name;
        image.style.width = '100%';
        image.style.maxWidth = '300px';
        image.style.objectFit = 'contain';

        const name = document.createElement('h1');
        name.textContent = product.name;

        const description = document.createElement('p');
        description.textContent = product.description;

        const price = document.createElement('h2');
        price.textContent = `₹${(product.price / 100).toFixed(2)}`;

        const category = document.createElement('p');
        category.textContent = `Category: ${product.category}`;

        const stock = document.createElement('p');
        stock.textContent = product.stock > 0
            ? `In Stock: ${product.stock}`
            : 'Out of Stock';

        card.append(image, name, description, price, category, stock);

        if (product.stock > 0) {
            const quantityLabel = document.createElement('label');
            quantityLabel.textContent = 'Quantity: ';

            const quantity = document.createElement('input');
            quantity.type = 'number';
            quantity.id = 'productQuantity';
            quantity.min = '1';
            quantity.max = String(product.stock);
            quantity.value = '1';
            quantity.required = true;
            quantity.style.width = '90px';

            const addButton = document.createElement('button');
            addButton.textContent = 'Add to Cart';

            addButton.addEventListener('click', () => {
                const amount = Number(quantity.value);

                if (!Number.isInteger(amount) ||
                    amount < 1 ||
                    amount > product.stock) {
                    alert('Please enter a valid quantity.');
                    return;
                }

                addToCart(product.id, amount);
            });

            card.append(quantityLabel, quantity, addButton);
        } else {
            const unavailable = document.createElement('p');
            unavailable.textContent = 'Out of Stock';
            card.appendChild(unavailable);
        }

        productDetails.appendChild(card);

    } catch (error) {
        productDetails.textContent =
            'Unable to load product details.';
    }
}

async function addToCart(productId, quantity) {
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
            body: JSON.stringify({ productId, quantity })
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
