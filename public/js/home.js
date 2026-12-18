const API_URL = 'http://127.0.0.1:3000';

const userInfo = document.getElementById('userInfo');
const user = JSON.parse(localStorage.getItem('user'));

const productList = document.getElementById('productList');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const sortFilter = document.getElementById('sortFilter');
const pagination = document.getElementById('pagination');
let currentPage = 1;

if (user) {
    userInfo.textContent = `Hello, ${user.name}!`;
} else {
    userInfo.textContent = 'You are browsing as a guest.';
}

// UPDATE DYNAMIC CART COUNT
async function updateCartCount() {
    const badge = document.getElementById('cartCount');
    const token = localStorage.getItem('token');

    if (!badge) return;

    if (!token) {
        badge.textContent = '0';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/cart`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error();

        const data = await response.json();
        const count = data.items.reduce(
            (sum, item) => sum + item.quantity, 0
        );

        badge.textContent = count;
    } catch (error) {
        console.error('Unable to update cart count:', error);
    }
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
        await updateCartCount();
    } catch (error) {
        alert('Cannot connect to server.');
    }
}

// CREATE PRODUCT CARD
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';

    const imageBox = document.createElement('div');
    imageBox.className = 'product-image-box';

    if (product.image_url) {
        const image = document.createElement('img');
        image.className = 'product-image';
try {
    const imageURL = new URL(product.image_url, window.location.origin);

    if (imageURL.protocol === 'http:' || imageURL.protocol === 'https:') {
        image.src = imageURL.href;
    } else {
        imageBox.textContent = '🛍️';
        imageBox.classList.add('image-placeholder');
        return imageBox;
    }
} catch {
    imageBox.textContent = '🛍️';
    imageBox.classList.add('image-placeholder');
    return imageBox;
}
        image.alt = product.name;
        image.loading = 'lazy';

        image.onerror = () => {
            image.remove();
            imageBox.textContent = '🛍️';
            imageBox.classList.add('image-placeholder');
        };

        imageBox.appendChild(image);
    } else {
        imageBox.textContent = '🛍️';
        imageBox.classList.add('image-placeholder');
    }

    const content = document.createElement('div');
    content.className = 'product-card-content';

    const name = document.createElement('h3');
    name.textContent = product.name;

    const description = document.createElement('p');
    description.className = 'product-description';
    description.textContent = product.description || 'Discover this product.';

    const price = document.createElement('p');
    price.className = 'product-price';
    price.textContent = `₹${(product.price / 100).toFixed(2)}`;

    const stock = document.createElement('span');
    stock.className = product.stock > 0
        ? 'stock-label in-stock'
        : 'stock-label out-of-stock';

    stock.textContent = product.stock > 0
        ? `✓ ${product.stock} available`
        : 'Currently unavailable';

    const actions = document.createElement('div');
    actions.className = 'product-actions';

    const button = document.createElement('button');
    button.className = 'add-cart-button';
    button.textContent = product.stock > 0
        ? 'Add to Cart'
        : 'Out of Stock';
    button.disabled = product.stock <= 0;

    button.addEventListener('click', () => {
        addToCart(product.id);
    });

    const detailsButton = document.createElement('button');
    detailsButton.className = 'details-button';
    detailsButton.textContent = 'View Details';

    detailsButton.addEventListener('click', () => {
        window.location.href = `product.html?id=${product.id}`;
    });

    actions.append(button, detailsButton);
    content.append(name, description, price, stock, actions);
    card.append(imageBox, content);

    return card;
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

        if (sortFilter.value) {
            params.append('sort', sortFilter.value);
        }

        params.append('page', currentPage);
        params.append('limit', 8);

        const response = await fetch(
            `${API_URL}/api/products?${params.toString()}`
        );

        if (!response.ok) throw new Error();

        const data = await response.json();
        const products = data.products;

        productList.replaceChildren();
        pagination.replaceChildren();

        if (products.length === 0) {
            productList.textContent = 'No products found.';
            return;
        }

        products.forEach(product => {
            productList.appendChild(createProductCard(product));
        });

        if (data.totalPages > 1) {
            const previous = document.createElement('button');
            previous.textContent = 'Previous';
            previous.disabled = data.page <= 1;
            previous.addEventListener('click', () => {
                currentPage--;
                loadProducts();
            });

            const pageInfo = document.createElement('span');
            pageInfo.textContent =
                ` Page ${data.page} of ${data.totalPages} `;

            const next = document.createElement('button');
            next.textContent = 'Next';
            next.disabled = data.page >= data.totalPages;
            next.addEventListener('click', () => {
                currentPage++;
                loadProducts();
            });

            pagination.append(previous, pageInfo, next);
        }

    } catch (error) {
        productList.textContent = 'Unable to load products.';
        console.error(error);
    }
}

// SEARCH AND FILTER
searchInput.addEventListener('input', () => {
    currentPage = 1;
    loadProducts();
});
categoryFilter.addEventListener('change', () => {
    currentPage = 1;
    loadProducts();
});

sortFilter.addEventListener('change', () => {
    currentPage = 1;
    loadProducts();
});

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
    await updateCartCount();
}

initializeHome();
