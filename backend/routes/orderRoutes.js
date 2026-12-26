const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Place Order
router.post("/place-order", async (req, res) => {
    let connection;

    try {
        const { user_id, shipping_address } = req.body;

        if (!user_id || !shipping_address || !shipping_address.trim()) {
            return res.status(400).json({
                message: "User ID and shipping address are required"
            });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        // Get user's cart
        const [cart] = await connection.query(
            "SELECT id FROM cart WHERE user_id = ?",
            [user_id]
        );

        if (cart.length === 0) {
            await connection.rollback();

            return res.status(400).json({
                message: "Your cart is empty"
            });
        }

        const cartId = cart[0].id;

        // Get cart products
        const [items] = await connection.query(
            `SELECT
                ci.product_id,
                ci.quantity,
                p.name,
                p.price,
                p.stock
             FROM cart_items ci
             JOIN products p ON ci.product_id = p.id
             WHERE ci.cart_id = ?
             FOR UPDATE`,
            [cartId]
        );

        if (items.length === 0) {
            await connection.rollback();

            return res.status(400).json({
                message: "Your cart is empty"
            });
        }

        // Check product stock
        for (const item of items) {
            if (Number(item.quantity) > Number(item.stock)) {
                await connection.rollback();

                return res.status(400).json({
                    message: `Insufficient stock for ${item.name}`
                });
            }
        }

        // Calculate total
        const totalAmount = items.reduce(
            (sum, item) =>
                sum + Number(item.price) * Number(item.quantity),
            0
        );

        // Create order
        const [order] = await connection.query(
            `INSERT INTO orders
             (user_id, total_amount, shipping_address, payment_method, order_status)
             VALUES (?, ?, ?, ?, ?)`,
            [
                user_id,
                totalAmount,
                shipping_address.trim(),
                "COD",
                "Pending"
            ]
        );

        const orderId = order.insertId;

        // Save order items and update stock
        for (const item of items) {
            await connection.query(
                `INSERT INTO order_items
                 (order_id, product_id, quantity, price)
                 VALUES (?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    item.quantity,
                    item.price
                ]
            );

            await connection.query(
                "UPDATE products SET stock = stock - ? WHERE id = ?",
                [item.quantity, item.product_id]
            );
        }

        // Clear user's cart
        await connection.query(
            "DELETE FROM cart_items WHERE cart_id = ?",
            [cartId]
        );

        await connection.commit();

        res.status(201).json({
            message: "Order placed successfully!",
            orderId: orderId,
            totalAmount: totalAmount,
            paymentMethod: "COD"
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Place Order Error:", error);

        res.status(500).json({
            message: "Unable to place order"
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
});
// Get All Orders of a User
router.get("/my-orders/:userId", async (req, res) => {
    try {
        const userId = req.params.userId;

        const [orders] = await db.query(
            `SELECT 
                id,
                total_amount,
                shipping_address,
                payment_method,
                order_status,
                created_at
             FROM orders
             WHERE user_id = ?
             ORDER BY id DESC`,
            [userId]
        );

        res.status(200).json({
            message: "Orders fetched successfully!",
            orders: orders
        });

    } catch (error) {
        console.error("Get Orders Error:", error);

        res.status(500).json({
            message: "Unable to fetch orders"
        });
    }
});
// Get Single Order Details
router.get("/details/:orderId", async (req, res) => {
    try {
        const orderId = req.params.orderId;

        // Get order information
        const [orders] = await db.query(
            `SELECT 
                id,
                user_id,
                total_amount,
                shipping_address,
                payment_method,
                order_status,
                created_at
             FROM orders
             WHERE id = ?`,
            [orderId]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        // Get products in this order
        const [items] = await db.query(
            `SELECT
                oi.product_id,
                oi.quantity,
                oi.price,
                p.name,
                p.description
             FROM order_items oi
             JOIN products p ON oi.product_id = p.id
             WHERE oi.order_id = ?`,
            [orderId]
        );

        res.status(200).json({
            message: "Order details fetched successfully!",
            order: orders[0],
            items: items
        });

    } catch (error) {
        console.error("Order Details Error:", error);

        res.status(500).json({
            message: "Unable to fetch order details"
        });
    }
});
module.exports = router;