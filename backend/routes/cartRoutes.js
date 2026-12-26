const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Get user's cart
router.get("/:userId", async (req, res) => {
    try {
        const userId = req.params.userId;

        const [cart] = await db.query(
            "SELECT id FROM cart WHERE user_id = ?",
            [userId]
        );

        if (cart.length === 0) {
            return res.json({
                items: [],
                total: 0
            });
        }

        const cartId = cart[0].id;

        const [items] = await db.query(
            `SELECT
                ci.id AS cart_item_id,
                ci.product_id,
                ci.quantity,
                p.name,
                p.description,
                p.price,
                (p.price * ci.quantity) AS subtotal
            FROM cart_items ci
            JOIN products p ON ci.product_id = p.id
            WHERE ci.cart_id = ?`,
            [cartId]
        );

        const total = items.reduce(
            (sum, item) => sum + Number(item.subtotal),
            0
        );

        res.json({
            items,
            total
        });

    } catch (error) {
        console.error("Get Cart Error:", error);
        res.status(500).json({
            message: "Unable to fetch cart"
        });
    }
});
// Add product to cart
router.post("/add", async (req, res) => {
    try {
        const { user_id, product_id, quantity } = req.body;

        if (!user_id || !product_id || !quantity || quantity < 1) {
            return res.status(400).json({
                message: "Invalid cart details"
            });
        }

        const [existing] = await db.query(
            "SELECT * FROM cart WHERE user_id = ?",
            [user_id]
        );

        let cartId;

        if (existing.length > 0) {
            cartId = existing[0].id;
        } else {
            const [newCart] = await db.query(
                "INSERT INTO cart (user_id) VALUES (?)",
                [user_id]
            );
            cartId = newCart.insertId;
        }

        const [items] = await db.query(
            "SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?",
            [cartId, product_id]
        );

        if (items.length > 0) {
            await db.query(
                "UPDATE cart_items SET quantity = quantity + ? WHERE id = ?",
                [quantity, items[0].id]
            );
        } else {
            await db.query(
                "INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)",
                [cartId, product_id, quantity]
            );
        }

        res.json({
            message: "Product added to cart successfully!"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error adding product to cart",
            error: error.message
        });
    }
});
// Update Cart Quantity
router.put("/update", async (req, res) => {
    try {
        const { user_id, cart_item_id, quantity } = req.body;

        if (
            !user_id ||
            !cart_item_id ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                message: "Invalid quantity details"
            });
        }

        // Check whether this cart item belongs to the user
        const [items] = await db.query(
            `SELECT ci.id, p.stock
             FROM cart_items ci
             JOIN cart c ON ci.cart_id = c.id
             JOIN products p ON ci.product_id = p.id
             WHERE ci.id = ? AND c.user_id = ?`,
            [cart_item_id, user_id]
        );

        if (items.length === 0) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        if (quantity > items[0].stock) {
            return res.status(400).json({
                message: "Requested quantity is not available in stock"
            });
        }

        await db.query(
            "UPDATE cart_items SET quantity = ? WHERE id = ?",
            [quantity, cart_item_id]
        );

        res.json({
            message: "Cart quantity updated successfully!"
        });

    } catch (error) {
        console.error("Update Cart Error:", error);

        res.status(500).json({
            message: "Unable to update cart quantity"
        });
    }
});
// Remove Product from Cart
router.delete("/remove/:cartItemId", async (req, res) => {
    try {
        const { cartItemId } = req.params;
        const { user_id } = req.body;

        if (!user_id || !cartItemId) {
            return res.status(400).json({
                message: "User ID and Cart Item ID are required"
            });
        }

        // Check cart item belongs to user
        const [items] = await db.query(
            `SELECT ci.id
             FROM cart_items ci
             JOIN cart c ON ci.cart_id = c.id
             WHERE ci.id = ? AND c.user_id = ?`,
            [cartItemId, user_id]
        );

        if (items.length === 0) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        await db.query(
            "DELETE FROM cart_items WHERE id = ?",
            [cartItemId]
        );

        res.json({
            message: "Product removed from cart successfully!"
        });

    } catch (error) {
        console.error("Remove Cart Error:", error);

        res.status(500).json({
            message: "Unable to remove product"
        });
    }
});
module.exports = router;