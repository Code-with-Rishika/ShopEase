const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/", async (req, res) => {
    try {
        const sql = `
            SELECT 
                products.*,
                categories.name AS category_name
            FROM products
            LEFT JOIN categories
            ON products.category_id = categories.id
        `;

        const [results] = await db.query(sql);

        res.json(results);

    } catch (err) {
        console.log("Product Error:", err.message);

        res.status(500).json({
            message: "Error fetching products",
            error: err.message
        });
    }
});

module.exports = router;