const express = require("express");
const router = express.Router();
const db = require("../config/db");
const verifyAdmin = require("../middleware/authMiddleware");

// Get Admin Dashboard Statistics
router.get("/dashboard", verifyAdmin, async (req, res) => {
    try {
        // Total Products
        const [products] = await db.query(
            "SELECT COUNT(*) AS totalProducts FROM products"
        );

        // Total Orders
        const [orders] = await db.query(
            "SELECT COUNT(*) AS totalOrders FROM orders"
        );

        // Total Customers
        const [customers] = await db.query(
            "SELECT COUNT(*) AS totalCustomers FROM users WHERE role = 'customer'"
        );

        // Total Revenue
        const [revenue] = await db.query(
            "SELECT COALESCE(SUM(total_amount), 0) AS totalRevenue FROM orders"
        );

        // Recent Orders
        const [recentOrders] = await db.query(`
            SELECT
                orders.id,
                orders.total_amount,
                orders.order_status,
                orders.created_at,
                users.name AS customer_name
            FROM orders
            JOIN users ON orders.user_id = users.id
            ORDER BY orders.id DESC
            LIMIT 5
        `);

        res.status(200).json({
            message: "Dashboard data fetched successfully!",
            stats: {
                totalProducts: products[0].totalProducts,
                totalOrders: orders[0].totalOrders,
                totalCustomers: customers[0].totalCustomers,
                totalRevenue: revenue[0].totalRevenue
            },
            recentOrders
        });

    } catch (error) {
        console.error("Admin Dashboard Error:", error);

        res.status(500).json({
            message: "Unable to fetch dashboard data"
        });
    }
});
// Get All Products (Admin)
router.get("/products", verifyAdmin, async (req, res) => {
    try {
        const [products] = await db.query(
            "SELECT * FROM products ORDER BY id DESC"
        );

        res.status(200).json({
            message: "Products fetched successfully!",
            products
        });

    } catch (error) {
        console.error("Fetch Products Error:", error);

        res.status(500).json({
            message: "Unable to fetch products"
        });
    }
});
// Get All Products for Admin
router.get("/products", verifyAdmin, async (req, res) => {
    try {
        const [products] = await db.query(
            "SELECT * FROM products ORDER BY id DESC"
        );

        res.status(200).json({
            success: true,
            message: "Products fetched successfully",
            totalProducts: products.length,
            products: products
        });

    } catch (error) {
        console.error("Admin Products Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch products"
        });
    }
});
// Add New Product (Admin)
router.post("/products", verifyAdmin, async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            stock,
            image,
            category_id
        } = req.body;

        if (!name || price === undefined || price <= 0) {
            return res.status(400).json({
                success: false,
                message: "Name and valid price are required"
            });
        }

        const [result] = await db.query(
            `INSERT INTO products
            (name, description, price, stock, image, category_id)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                name,
                description || null,
                price,
                stock ?? 0,
                image || null,
                category_id || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Product added successfully",
            productId: result.insertId
        });

    } catch (error) {
        console.error("Add Product Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to add product"
        });
    }
});
// Update Product (Admin)
router.put("/products/:id", verifyAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name,
            description,
            price,
            stock,
            image,
            category_id
        } = req.body;

        const [result] = await db.query(
            `UPDATE products
             SET name = ?, description = ?, price = ?,
                 stock = ?, image = ?, category_id = ?
             WHERE id = ?`,
            [
                name,
                description,
                price,
                stock,
                image,
                category_id,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.json({
            success: true,
            message: "Product updated successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to update product"
        });
    }
});
// Delete Product (Admin)
router.delete("/products/:id", verifyAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM products WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (error) {
        console.error("Delete Product Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete product"
        });
    }
});
// Get All Orders (Admin)
router.get("/orders", verifyAdmin, async (req, res) => {
    try {
        const [orders] = await db.query(`
            SELECT
                orders.id,
                orders.user_id,
                users.name AS customer_name,
                orders.total_amount,
                orders.shipping_address,
                orders.payment_method,
                orders.order_status,
                orders.created_at
            FROM orders
            JOIN users ON orders.user_id = users.id
            ORDER BY orders.id DESC
        `);

        res.status(200).json({
            success: true,
            message: "All orders fetched successfully!",
            totalOrders: orders.length,
            orders: orders
        });

    } catch (error) {
        console.error("Admin Orders Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch orders"
        });
    }
});
// Update Order Status (Admin)
router.put("/orders/:id/status", verifyAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { order_status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(order_status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        const [result] = await db.query(
            "UPDATE orders SET order_status = ? WHERE id = ?",
            [order_status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Order status updated successfully!"
        });

    } catch (error) {
        console.error("Update Order Status Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update order status"
        });
    }
});
// Get All Customers (Admin)
router.get("/users", verifyAdmin, async (req, res) => {
    try {
        const [users] = await db.query(`
            SELECT
                id,
                name,
                email,
                phone,
                address,
                role,
                created_at
            FROM users
            WHERE role = 'customer'
            ORDER BY id DESC
        `);

        res.status(200).json({
            success: true,
            message: "Customers fetched successfully!",
            totalUsers: users.length,
            users: users
        });

    } catch (error) {
        console.error("Admin Users Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch customers"
        });
    }
});
// Delete Customer (Admin)
router.delete("/users/:id", verifyAdmin, async (req, res) => {
    try {
        const userId = req.params.id;

        // Check whether customer exists
        const [users] = await db.query(
            "SELECT id FROM users WHERE id = ? AND role = 'customer'",
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        // Delete customer
        await db.query(
            "DELETE FROM users WHERE id = ? AND role = 'customer'",
            [userId]
        );

        res.json({
            success: true,
            message: "Customer deleted successfully!"
        });

    } catch (error) {
        console.error("Delete User Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete customer. Check related database records."
        });
    }
});

module.exports = router;