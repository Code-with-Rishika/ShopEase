// Get logged-in user
const userData = localStorage.getItem("shopeaseUser");
const user = userData ? JSON.parse(userData) : null;

const ordersContainer = document.getElementById("orders-container");

// Check login
if (!user) {
    alert("Please login to view your orders.");
    window.location.href = "login.html";
}

// Fetch all orders
async function loadOrders() {

    try {

        const response = await fetch(
            `https://shopease-backend-6fi5.onrender.com/api/orders/my-orders/${user.id}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to fetch orders");
        }

        const orders = result.orders;

        // Empty orders
        if (!orders || orders.length === 0) {

            ordersContainer.innerHTML = `
                <div class="empty-orders">
                    <div class="empty-icon">📦</div>
                    <h2>No Orders Yet!</h2>
                    <p>You haven't placed any orders. Start shopping today!</p>
                    <a href="index.html" class="shop-btn">
                        Start Shopping
                    </a>
                </div>
            `;

            return;
        }

        // Display orders
        ordersContainer.innerHTML = orders.map(order => {

            const status = String(order.order_status || "Pending")
                .toLowerCase();

            const date = order.created_at
                ? new Date(order.created_at).toLocaleDateString("en-IN")
                : "Date unavailable";

            return `
                <div class="order-card">

                    <div class="order-top">

                        <div>
                            <div class="order-id">
                                Order #${order.id}
                            </div>

                            <div class="order-date">
                                Placed on ${date}
                            </div>
                        </div>

                        <span class="order-status ${status}">
                            ${order.order_status}
                        </span>

                    </div>

                    <div class="order-bottom">

                        <div class="order-info">

                            <p>Order Total</p>

                            <h3>
                                ₹${Number(order.total_amount).toLocaleString("en-IN")}
                            </h3>

                            <p>
                                Payment:
                                <strong>${order.payment_method}</strong>
                            </p>

                        </div>

                        <button
                            class="details-btn"
                            onclick="viewOrderDetails(${order.id})">

                            View Details →

                        </button>

                    </div>

                </div>
            `;

        }).join("");

    } catch (error) {

        console.error("Orders Error:", error);

        ordersContainer.innerHTML = `
            <div class="empty-orders">
                <div class="empty-icon">⚠️</div>
                <h2>Something Went Wrong</h2>
                <p>${error.message}</p>
                <button class="details-btn" onclick="loadOrders()">
                    Try Again
                </button>
            </div>
        `;
    }
}


// View individual order details
function viewOrderDetails(orderId) {

    window.location.href = `order-details.html?id=${orderId}`;

}


// Load orders
if (user) {
    loadOrders();
}