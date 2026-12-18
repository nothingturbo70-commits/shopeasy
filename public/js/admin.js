
const API_URL = 'http://127.0.0.1:3000/api/admin';
const token = localStorage.getItem('token');

const headers = {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + token
};

if (!token) {
    alert('Please login first.');
    window.location.href = 'login.html';
}

async function apiRequest(url, options = {}) {
    const response = await fetch(API_URL + url, {
        ...options,
        headers: { ...headers, ...options.headers }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Request failed.');
    }

    return data;
}

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

// LOAD DASHBOARD STATISTICS
async function loadStats() {
    const stats = await apiRequest('/stats');

    document.getElementById('statProducts').textContent = stats.products;
    document.getElementById('statCustomers').textContent = stats.customers;
    document.getElementById('statOrders').textContent = stats.orders;
    document.getElementById('statSales').textContent =
        '₹' + (stats.sales / 100).toFixed(2);
}

// LOAD CATEGORIES

async function loadCategories() {
    const categories = await apiRequest('/categories');

    const select = document.getElementById('productCategory');

    select.innerHTML = '<option value="">Select Category</option>';

    categories.forEach(category => {
        select.innerHTML += `
            <option value="${category.id}">
                ${escapeHTML(category.name)}
            </option>
        `;
    });

    document.getElementById('adminCategories').innerHTML =
        categories.map(category => `
            <div class="cart-item">
                <p>${escapeHTML(category.name)}</p>

                <button onclick="editCategory(${category.id})">
                    Edit
                </button>

                <button onclick="deleteCategory(${category.id})">
                    Delete
                </button>
            </div>
        `).join('');
}




// LOAD PRODUCTS
async function loadProducts() {
    const products = await apiRequest('/products');
    const container = document.getElementById('adminProducts');

    if (!products.length) {
        container.textContent = 'No products found.';
        return;
    }

    container.innerHTML = products.map(product => `
        <div class="cart-item">
            <h3>${escapeHTML(product.name)}</h3>
            <p>Price: ₹${Number(product.price / 100).toFixed(2)}</p>
            <p>Stock: ${product.stock}</p>
            <p>Status: ${product.is_active ? 'Active' : 'Inactive'}</p>

            ${product.is_active ? `
                <button onclick="editProduct(${product.id})">
                    Edit
                </button>
                <button onclick="deleteProduct(${product.id})">
                    Delete
                </button>
            ` : ''}
        </div>
    `).join('');
}

// ADD OR UPDATE PRODUCT
document.getElementById('productForm')
.addEventListener('submit', async event => {
    event.preventDefault();

    const id = document.getElementById('productId').value;

    const product = {
        name: document.getElementById('productName').value.trim(),
        description: document.getElementById('productDescription').value.trim(),
        price: Number(document.getElementById('productPrice').value),
        stock: Number(document.getElementById('productStock').value),
        category_id: Number(document.getElementById('productCategory').value),
        image_url: document.getElementById('productImage').value.trim()
    };

    try {
        await apiRequest(
            id ? `/products/${id}` : '/products',
            {
                method: id ? 'PUT' : 'POST',
                body: JSON.stringify(product)
            }
        );

        alert(id ? 'Product updated!' : 'Product added!');

        resetProductForm();
        loadProducts();

    } catch (error) {
        alert(error.message);
    }
});

// EDIT PRODUCT
async function editProduct(id) {
    try {
        const products = await apiRequest('/products');
        const product = products.find(item => item.id === id);

        if (!product) return;

        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productDescription').value = product.description;
        document.getElementById('productPrice').value = (product.price / 100).toFixed(2);
        document.getElementById('productStock').value = product.stock;
        document.getElementById('productCategory').value = product.category_id;
        document.getElementById('productImage').value = product.image_url || '';

        document.getElementById('saveProduct').textContent = 'Update Product';

        window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (error) {
        alert(error.message);
    }
}

// RESET FORM
function resetProductForm() {
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('saveProduct').textContent = 'Add Product';
}

// DELETE PRODUCT
async function deleteProduct(id) {
    if (!confirm('Are you sure you want to remove this product?')) {
        return;
    }

    try {
        await apiRequest(`/products/${id}`, {
            method: 'DELETE'
        });

        alert('Product removed!');
        loadProducts();

    } catch (error) {
        alert(error.message);
    }
}

async function editCategory(id) {
    const name = prompt('Enter the new category name:');

    if (name === null) return;

    if (!name.trim()) {
        alert('Category name cannot be empty.');
        return;
    }

    try {
        await apiRequest(`/categories/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ name: name.trim() })
        });

        alert('Category updated successfully!');
        await loadCategories();

    } catch (error) {
        alert(error.message);
    }
}

async function deleteCategory(id) {
    if (!confirm('Are you sure you want to delete this category?')) {
        return;
    }

    try {
        await apiRequest(`/categories/${id}`, {
            method: 'DELETE'
        });

        alert('Category deleted successfully!');
        await loadCategories();

    } catch (error) {
        alert(error.message);
    }
}

// ADD CATEGORY
document.getElementById('categoryForm')
.addEventListener('submit', async event => {
    event.preventDefault();

    const name = document.getElementById('categoryName').value.trim();

    try {
        await apiRequest('/categories', {
            method: 'POST',
            body: JSON.stringify({ name })
        });

        alert('Category added!');
        event.target.reset();
        loadCategories();

    } catch (error) {
        alert(error.message);
    }
});

// LOAD ALL ORDERS
async function loadOrders() {
    const orders = await apiRequest('/orders');
    const container = document.getElementById('adminOrders');

    if (!orders.length) {
        container.textContent = 'No orders found.';
        return;
    }

    container.innerHTML = orders.map(order => `
        <div class="cart-item">
            <h3>Order #${order.id}</h3>
            <p>Customer: ${escapeHTML(order.customer_name)}</p>
            <p>Email: ${escapeHTML(order.customer_email)}</p>
            <p>Total: ₹${Number(order.total_amount / 100).toFixed(2)}</p>
            <p>Payment: ${escapeHTML(order.payment_method)}</p>
            <p>Current Status: ${escapeHTML(order.status)}</p>

            <h4>Items:</h4>

            ${order.items.map(item => `
                <p>
                    ${escapeHTML(item.name)}
                    × ${item.quantity}
                    — ₹${Number(item.unit_price / 100).toFixed(2)}
                </p>
            `).join('')}

            <select id="status-${order.id}">
                ${['Placed', 'Shipped', 'Delivered'].map(status => `
                    <option value="${status}"
                        ${order.status === status ? 'selected' : ''}>
                        ${status}
                    </option>
                `).join('')}
            </select>

            <button onclick="updateOrderStatus(${order.id})">
                Update Status
            </button>
        </div>
    `).join('');
}

// UPDATE ORDER STATUS
async function updateOrderStatus(id) {
    const status = document.getElementById(`status-${id}`).value;

    try {
        await apiRequest(`/orders/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        });

        alert('Order status updated!');
        loadOrders();

    } catch (error) {
        alert(error.message);
    }
}

// LOGOUT
function logoutAdmin() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// INITIAL LOAD
async function loadDashboard() {
    try {
        await loadStats();
        await loadCategories();
        await loadProducts();
        await loadOrders();
    } catch (error) {
        alert(error.message);
    }
}

if (token) {
    loadDashboard();
}
