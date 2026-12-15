
const API_URL = 'http://127.0.0.1:3000';

const userInfo = document.getElementById('userInfo');
const user = JSON.parse(localStorage.getItem('user'));

const productList = document.getElementById('productList');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');

if (user) {
    userInfo.textContent = `Hello, ${user.name}!`;
} else {
    userInfo.textContent = 'You are browsing as a guest.';
}

// LOAD CATEGORIES
async function loadCategories() {
    try {
        const response = await fetch(`${API_URL}/api/categories`);
        if (!response.ok) throw new Error();

        const categories = await response.json();

        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            categoryFilter.appendChild(option);
        });
    } catch (error) {
        console.error(error);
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

// LOAD PRODUCTS
async function loadProducts() {
    productList.textContent = 'Loading products...';

    try {
        const params = new URLSearchParams();

        if (searchInput.value.trim()) {
            params.append('search', searchInput.value.trim());
        }

        if (categoryFilter.value) {
            params.append('category', categoryFilter.value);
        }

        const response = await fetch(
            `${API_URL}/api/products?${params.toString()}`
        );

        if (!response.ok) throw new Error();

        const products = await response.json();
        productList.replaceChildren();

        if (products.length === 0) {
            productList.textContent = 'No products found.';
            return;
        }

        products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';

            const name = document.createElement('h3');
            name.textContent = product.name;

            const description = document.createElement('p');
            description.textContent = product.description || '';

            const price = document.createElement('p');
            price.textContent = `₹${(product.price / 100).toFixed(2)}`;

            const stock = document.createElement('p');
            stock.textContent = product.stock > 0
                ? `In Stock: ${product.stock}`
                : 'Out of Stock';

            const button = document.createElement('button');
            button.textContent = product.stock > 0
                ? 'Add to Cart'
                : 'Out of Stock';

            button.disabled = product.stock <= 0;

button.addEventListener('click', () => {
    addToCart(product.id);
});

// VIEW PRODUCT DETAILS
const detailsButton = document.createElement('button');
detailsButton.textContent = 'View Details';

detailsButton.addEventListener('click', () => {
    window.location.href = `product.html?id=${product.id}`;
});

card.append(name, description, price, stock, button, detailsButton);

            productList.appendChild(card);
        });

    } catch (error) {
        productList.textContent = 'Unable to load products.';
        console.error(error);
    }
}

// SEARCH AND FILTER
searchInput.addEventListener('input', loadProducts);
categoryFilter.addEventListener('change', loadProducts);

// LOGOUT
document.getElementById('logoutButton').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    alert('You have been logged out.');
    window.location.href = 'login.html';
});

// INITIALIZE
async function initializeHome() {
    await loadCategories();
    await loadProducts();
}

initializeHome();
