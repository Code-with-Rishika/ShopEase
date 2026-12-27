const API_URL = "https://shopease-backend-6fi5.onrender.com/api/admin";

// Get JWT token
const token = localStorage.getItem("shopeaseToken");

// Check admin authentication
if (!token) {
    alert("Please login as admin first!");
    window.location.href = "login.html";
}

// API request helper
async function adminFetch(endpoint) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}

// Load dashboard statistics
async function loadDashboard() {
    try {
        const data = await adminFetch("/dashboard");

        const stats = data.stats;

        document.getElementById("totalProducts").textContent =
            stats.totalProducts ?? 0;

        document.getElementById("totalOrders").textContent =
            stats.totalOrders ?? 0;

        document.getElementById("totalUsers").textContent =
            stats.totalCustomers ?? 0;

        document.getElementById("totalRevenue").textContent =
            "₹" + Number(stats.totalRevenue ?? 0).toLocaleString("en-IN");

    } catch (error) {
        console.error("Dashboard Error:", error);
        alert("Dashboard loading failed: " + error.message);
    }
}

// Load all products
async function loadProducts() {
    const table = document.getElementById("productTable");

    try {
        const data = await adminFetch("/products");

        table.innerHTML = "";

        if (!data.products || data.products.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="5">No products found</td>
                </tr>
            `;
            return;
        }

        data.products.forEach(product => {
            const row = document.createElement("tr");

            const values = [
                product.id,
                product.name,
                "₹" + Number(product.price).toLocaleString("en-IN"),
                product.stock
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.onclick = () => editProduct(product);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.onclick = () => deleteProduct(product.id);

            actionCell.append(editButton, deleteButton);
            row.appendChild(actionCell);

            table.appendChild(row);
        });

    } catch (error) {
        console.error("Products Error:", error);
        table.innerHTML = `
            <tr>
                <td colspan="5">Failed to load products</td>
            </tr>
        `;
    }
}

// Edit product
function editProduct(product) {
    alert("Edit Product ID: " + product.id);
}

// Delete product
async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/products/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        alert(data.message);
        loadProducts();

    } catch (error) {
        alert("Delete failed: " + error.message);
    }
}

// Add product button
document.getElementById("addProductBtn").addEventListener("click", () => {
    document.getElementById("addProductFormContainer").style.display = "block";
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("shopeaseToken");
    localStorage.removeItem("shopeaseUser");
    window.location.href = "login.html";
});

// Initialize dashboard
loadDashboard();
loadProducts();
// Show Add Product Form
document.getElementById("addProductBtn").addEventListener("click", () => {
    document.getElementById("addProductFormContainer").style.display = "block";
});

// Hide Add Product Form
document.getElementById("cancelProductBtn").addEventListener("click", () => {
    document.getElementById("addProductFormContainer").style.display = "none";
});

// Add Product API
document.getElementById("addProductForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("shopeaseToken");

    const product = {
        name: document.getElementById("productName").value.trim(),
        description: document.getElementById("productDescription").value.trim(),
        price: Number(document.getElementById("productPrice").value),
        stock: Number(document.getElementById("productStock").value),
        image: document.getElementById("productImage").value.trim(),
        category_id: Number(document.getElementById("productCategory").value)
    };

    try {
        const response = await fetch("https://shopease-backend-6fi5.onrender.com/api/admin/products", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(product)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Product could not be added!");
            return;
        }

        alert("Product added successfully!");

        document.getElementById("addProductForm").reset();
        document.getElementById("addProductFormContainer").style.display = "none";

        loadProducts();
        loadDashboard();

    } catch (error) {
        console.error("Add Product Error:", error);
        alert("Server error! Please check your backend.");
    }
});
// Edit Product
async function editProduct(product) {

    const name = prompt("Enter Product Name:", product.name);
    if (name === null) return;

    const category = prompt("Enter Category:", product.category);
    if (category === null) return;

    const price = prompt("Enter Price:", product.price);
    if (price === null) return;

    const stock = prompt("Enter Stock:", product.stock);
    if (stock === null) return;

    const description = prompt(
        "Enter Description:",
        product.description || ""
    );
    if (description === null) return;

    if (!name.trim() || !category.trim() ||
        Number(price) <= 0 || Number(stock) < 0) {
        alert("Please enter valid product details!");
        return;
    }

    try {
        const response = await fetch(
            `https://shopease-backend-6fi5.onrender.com/api/admin/products/${product.id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " +
                        localStorage.getItem("shopeaseToken")
                },
                body: JSON.stringify({
                    name: name.trim(),
                    category: category.trim(),
                    price: Number(price),
                    stock: Number(stock),
                    description: description.trim()
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Update failed");
        }

        alert("Product updated successfully!");
        loadProducts();

    } catch (error) {
        console.error("Edit Product Error:", error);
        alert("Update failed: " + error.message);
    }
}

// Admin Sidebar Navigation - Show All Sections

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {

    link.addEventListener("click", function(e) {

        e.preventDefault();

        const sectionId = this.dataset.section;
        const target = document.getElementById(sectionId);
        if(sectionId === "orderSection"){
            loadOrders();
        }

        if (target) {
            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

        navLinks.forEach(nav => nav.classList.remove("active"));
        this.classList.add("active");

    });

});
// Load All Customers

let allUsers = [];

async function loadUsers() {

    const table = document.getElementById("usersTable");

    try {

        const data = await adminFetch("/users");

        allUsers = data.users || [];

        displayUsers(allUsers);

    } catch (error) {

        console.error("Users Error:", error);

        table.innerHTML = `
            <tr>
                <td colspan="6">Failed to load users</td>
            </tr>
        `;
    }
}


// Display Customers

function displayUsers(users) {

    const table = document.getElementById("usersTable");

    table.innerHTML = "";

    if (users.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="6">No customers found</td>
            </tr>
        `;
        return;
    }

    users.forEach(user => {

        const row = document.createElement("tr");

        const values = [
            user.id,
            user.name,
            user.email,
            user.phone || "N/A",
            user.address || "N/A",
            user.created_at
                ? new Date(user.created_at).toLocaleDateString("en-IN")
                : "N/A"
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "N/A";

            row.appendChild(cell);

        });
const actionCell = document.createElement("td");

const deleteButton = document.createElement("button");

deleteButton.textContent = "Delete";
deleteButton.style.background = "#ef4444";
deleteButton.style.color = "white";
deleteButton.style.border = "none";
deleteButton.style.padding = "8px 14px";
deleteButton.style.borderRadius = "6px";
deleteButton.style.cursor = "pointer";

deleteButton.onclick = () => deleteUser(user.id);

actionCell.appendChild(deleteButton);
row.appendChild(actionCell);
        table.appendChild(row);

    });

}


// Search Customers

document.getElementById("userSearch").addEventListener("input", function() {

    const searchValue = this.value.toLowerCase();

    const filteredUsers = allUsers.filter(user => {

        return (
            (user.name || "").toLowerCase().includes(searchValue) ||
            (user.email || "").toLowerCase().includes(searchValue)
        );

    });

    displayUsers(filteredUsers);

});


// Load users when page opens

loadUsers();
async function deleteUser(id) {

    if (!confirm("Are you sure you want to delete this customer?")) {
        return;
    }

    try {

        const response = await fetch(
            `https://shopease-backend-6fi5.onrender.com/api/admin/users/${id}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const responseText = await response.text();

        let data;

        try {
            data = JSON.parse(responseText);
        } catch (error) {
            console.error("Invalid Server Response:", responseText);
            throw new Error("Server returned an invalid response. Check backend API.");
        }

        if (!response.ok) {
            throw new Error(data.message || "Delete failed");
        }

        alert(data.message);

        loadUsers();
        loadDashboard();

    } catch (error) {

        console.error("Delete User Error:", error);
        alert("Delete failed: " + error.message);

    }
}
// ===============================
// ORDER MANAGEMENT
// ===============================

// Load all orders
async function loadOrders() {
    console.log("ORDER FUNCTION LOADED");

    const table = document.getElementById("ordersTable");

    try {
        const data = await adminFetch("/orders");

        table.innerHTML = "";

        if (!data.orders || data.orders.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6">No orders found</td>
                </tr>
            `;
            return;
        }

        data.orders.forEach(order => {

            const row = document.createElement("tr");

            const values = [
                order.id,
                order.customer_name || "Customer",
                "₹" + Number(order.total_amount || 0).toLocaleString("en-IN"),
                order.created_at
                    ? new Date(order.created_at).toLocaleDateString("en-IN")
                    : "N/A",
                order.order_status || "Pending"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            // Status action
            const actionCell = document.createElement("td");

            const statusSelect = document.createElement("select");

            ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"]
                .forEach(status => {

                    const option = document.createElement("option");
                    option.value = status;
                    option.textContent = status;

                    if (status === order.order_status) {
                        option.selected = true;
                    }

                    statusSelect.appendChild(option);
                });

            const updateButton = document.createElement("button");
            updateButton.textContent = "Update";

            updateButton.onclick = () => {
                updateOrderStatus(order.id, statusSelect.value);
            };

            actionCell.append(statusSelect, updateButton);
            row.appendChild(actionCell);

            table.appendChild(row);
        });

    } catch (error) {

        console.error("Orders Error:", error);

        table.innerHTML = `
            <tr>
                <td colspan="6">Failed to load orders: ${error.message}</td>
            </tr>
        `;
    }
}


// Update order status
async function updateOrderStatus(orderId, status) {

    try {

        const response = await fetch(
            `${API_URL}/orders/${orderId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    order_status: status
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Status update failed");
        }

        alert("Order status updated successfully!");

        loadOrders();

    } catch (error) {

        console.error("Order Status Error:", error);
        alert("Update failed: " + error.message);

    }
}
loadOrders();