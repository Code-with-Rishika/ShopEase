// Get logged-in user
const userData = localStorage.getItem("shopeaseUser");
const user = userData ? JSON.parse(userData) : null;

const detailsContainer = document.getElementById("order-details");

// Get Order ID from URL
const params = new URLSearchParams(window.location.search);
const orderId = params.get("id");

// Load Order Details
async function loadOrderDetails() {

    if (!user) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }

    if (!orderId || !/^\d+$/.test(orderId)) {
        detailsContainer.innerHTML = `
            <div class="detail-card">
                <h2>Invalid Order ID</h2>
                <p>Please select a valid order.</p>
            </div>
        `;
        return;
    }

    try {

        const response = await fetch(
            `https://shopease-backend-6fi5.onrender.com/api/orders/details/${orderId}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load order");
        }

        const order = result.order;
        const items = result.items;

        // Ensure order belongs to logged-in user
        if (Number(order.user_id) !== Number(user.id)) {
            throw new Error("You are not authorized to view this order.");
        }

        // Status styling
        const status = String(order.order_status || "Pending")
            .toLowerCase();

        // Product items
        const productsHTML = items.map(item => {

            const quantity = Number(item.quantity);
            const price = Number(item.price);

            return `
                <div class="product-item">

                    <div class="product-info">

                        <h3>${escapeHTML(item.name)}</h3>

                        <p>Product ID: ${item.product_id}</p>

                        <p>Quantity: ${quantity}</p>

                        <p>Price: ₹${price.toLocaleString("en-IN")}</p>

                    </div>

                    <div class="product-price">
                        ₹${(price * quantity).toLocaleString("en-IN")}
                    </div>

                </div>
            `;

        }).join("");

        // Display order
        detailsContainer.innerHTML = `

            <!-- Order Summary -->
            <div class="detail-card">

                <h2>📦 Order Information</h2>

                <div class="summary-grid">

                    <div class="summary-item">
                        <p>Order ID</p>
                        <h3>#${order.id}</h3>
                    </div>

                    <div class="summary-item">
                        <p>Order Status</p>
                        <span class="status-badge ${status}">
                            ${escapeHTML(order.order_status)}
                        </span>
                    </div>

                    <div class="summary-item">
                        <p>Payment Method</p>
                        <h3>${escapeHTML(order.payment_method)}</h3>
                    </div>

                    <div class="summary-item">
                        <p>Order Date</p>
                        <h3>${formatDate(order.created_at)}</h3>
                    </div>

                </div>

            </div>

            <!-- Product Details -->
            <div class="detail-card">

                <h2>🛍️ Ordered Products</h2>

                ${productsHTML || "<p>No products found.</p>"}

            </div>

            <!-- Shipping Address -->
            <div class="detail-card">

                <h2>📍 Shipping Address</h2>

                <p class="address-text">
                    ${escapeHTML(order.shipping_address)}
                </p>

            </div>

            <!-- Total -->
            <div class="total-box">

                <h3>Total Amount</h3>

                <strong>
                    ₹${Number(order.total_amount).toLocaleString("en-IN")}
                </strong>

            </div>

        `;

    } catch (error) {

        console.error("Order Details Error:", error);

        detailsContainer.innerHTML = `
            <div class="detail-card">
                <h2>Unable to Load Order</h2>
                <p>${escapeHTML(error.message)}</p>
                <br>
                <a href="my-orders.html" class="back-link">
                    ← Back to My Orders
                </a>
            </div>
        `;

    }
}


// Escape HTML to safely display database text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// Format date
function formatDate(value) {

    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}


// Start
loadOrderDetails();