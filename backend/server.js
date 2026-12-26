require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

// Import routes
const cartRoutes = require("./routes/cartRoutes");
const productRoutes = require("./routes/products");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");

console.log("Cart:", typeof cartRoutes);
console.log("Products:", typeof productRoutes);
console.log("Auth:", typeof authRoutes);
// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/cart", cartRoutes);
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to ShopEase!");
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});