const userData = localStorage.getItem("shopeaseUser");
const user = userData ? JSON.parse(userData) : null;

const cartItemsContainer = document.getElementById("cart-items");
const subtotalElement = document.getElementById("subtotal");
const totalElement = document.getElementById("total");
const checkoutButton = document.getElementById("checkout-btn");

if (!user || !user.id) {
    alert("Please login to view your cart!");
    window.location.href = "login.html";
}

function formatPrice(price) {
    return "₹" + Number(price).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Load Cart
async function loadCart() {
    try {
        const response = await fetch(
            `https://shopease-backend-6fi5.onrender.com/api/cart/${user.id}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch cart");
        }

        const result = await response.json();

        cartItemsContainer.innerHTML = "";

        if (!result.items || result.items.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart">
                    <div class="empty-icon">🛒</div>
                    <h2>Your Cart is Empty!</h2>
                    <p>You haven't added any products yet.</p>
                    <a href="index.html" class="shop-now-btn">
                        Start Shopping →
                    </a>
                </div>
            `;

            subtotalElement.textContent = "₹0";
            totalElement.textContent = "₹0";
            checkoutButton.disabled = true;
            return;
        }

        checkoutButton.disabled = false;

        result.items.forEach(item => {
            const card = document.createElement("div");
            card.className = "cart-product";

            card.innerHTML = `
                <div class="product-info">
                    <h3>${escapeHTML(item.name)}</h3>
                    <p>${escapeHTML(item.description || "Quality product from ShopEase")}</p>
                    <div class="product-price">
                        ${formatPrice(item.price)} each
                    </div>
                </div>

                <div class="quantity-controls">
                    <button
                        class="quantity-btn"
                        onclick="updateQuantity(${Number(item.cart_item_id)}, ${Number(item.quantity) - 1})"
                        ${Number(item.quantity) <= 1 ? "disabled" : ""}
                    >−</button>

                    <span>${Number(item.quantity)}</span>

                    <button
                        class="quantity-btn"
                        onclick="updateQuantity(${Number(item.cart_item_id)}, ${Number(item.quantity) + 1})"
                    >+</button>
                </div>

                <div class="product-subtotal">
                    ${formatPrice(item.subtotal)}
                </div>

                <button
                    class="remove-btn"
                    onclick="removeProduct(${Number(item.cart_item_id)})"
                >
                    🗑️ Remove
                </button>
            `;

            cartItemsContainer.appendChild(card);
        });

        const total = Number(result.total) || 0;

        subtotalElement.textContent = formatPrice(total);
        totalElement.textContent = formatPrice(total);

    } catch (error) {
        console.error("Cart Error:", error);

        cartItemsContainer.innerHTML = `
            <div class="error-message">
                Unable to load cart. Please try again.
            </div>
        `;
    }
}

// Update Quantity
async function updateQuantity(cartItemId, quantity) {
    if (quantity < 1) return;

    try {
        const response = await fetch(
            "https://shopease-backend-6fi5.onrender.com/api/cart/update",
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    user_id: user.id,
                    cart_item_id: cartItemId,
                    quantity: quantity
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Unable to update quantity");
            return;
        }

        await loadCart();

    } catch (error) {
        console.error("Update Error:", error);
        alert("Unable to update quantity");
    }
}

// Remove Product
async function removeProduct(cartItemId) {
    const confirmRemove = confirm(
        "Are you sure you want to remove this product?"
    );

    if (!confirmRemove) return;

    try {
        const response = await fetch(
            `https://shopease-backend-6fi5.onrender.com/api/cart/remove/${cartItemId}`,
            {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    user_id: user.id
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Unable to remove product");
            return;
        }

        alert("Product removed successfully!");
        await loadCart();

    } catch (error) {
        console.error("Remove Error:", error);
        alert("Unable to remove product");
    }
}

// Checkout placeholder
// Checkout Functionality
checkoutButton.addEventListener("click", async () => {

    const shippingAddress = prompt(
        "Please enter your complete shipping address:"
    );

    if (!shippingAddress || !shippingAddress.trim()) {
        alert("Shipping address is required!");
        return;
    }

    checkoutButton.disabled = true;
    checkoutButton.textContent = "Placing Order...";

    try {
        const response = await fetch(
            "https://shopease-backend-6fi5.onrender.com/api/orders/place-order",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    user_id: user.id,
                    shipping_address: shippingAddress.trim()
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Order placement failed");
        }

        alert(
            "Order placed successfully!\n" +
            "Order ID: " + result.orderId +
            "\nTotal: ₹" + result.totalAmount
        );

        window.location.href = "my-orders.html";

    } catch (error) {
        console.error("Checkout Error:", error);
        alert("Checkout failed: " + error.message);

        checkoutButton.disabled = false;
        checkoutButton.textContent = "Proceed to Checkout";
    }
});

if (user && user.id) {
    loadCart();
}