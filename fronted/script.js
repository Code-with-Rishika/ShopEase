const container = document.getElementById("product-container");
const userData = localStorage.getItem("shopeaseUser");
console.log("Stored Data:",userData);
const user = userData? JSON.parse(userData):null;
console.log("current User:",user);

async function loadProducts() {
    try {
        const response = await fetch("https://shopease-backend-6fi5.onrender.com/api/products");
        const products = await response.json();

        container.innerHTML = "";

        products.forEach(product => {
            container.innerHTML += `
                <div class="product-card">
                    <h3>${product.name}</h3>
                    <p>${product.description || ""}</p>
                    <p class="price">₹${product.price}</p>
                    <p>Stock: ${product.stock}</p>
                    <p>Category: ${product.category_name}</p>

                    <button onclick="addToCart(${product.id})">
                        Add to Cart
                    </button>
                </div>
            `;
        });

    } catch (error) {
        console.log(error);
        container.innerHTML = "Unable to load products";
    }
}

async function addToCart(productId) {
    try {
        const response = await fetch("https://shopease-backend-6fi5.onrender.com/api/cart/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                user_id: user.id,
                product_id: productId,
                quantity: 1
            })
        });

        const result = await response.json();
        alert(result.message || result.error);

    } catch (error) {
        console.log("Add to Cart Error:",error);
        alert("Error:"+error.message);
    }
}

loadProducts();