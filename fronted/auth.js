const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");

// Registration
if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const message = document.getElementById("message");

        const userData = {
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            password: document.getElementById("password").value,
            phone: document.getElementById("phone").value.trim(),
            address: document.getElementById("address").value.trim()
        };

        try {
            const response = await fetch(
                "https://shopease-backend-6fi5.onrender.com/api/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(userData)
                }
            );

            const result = await response.json();

            message.textContent = result.message;

            if (response.ok) {
                message.style.color = "green";
                signupForm.reset();

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1500);
            } else {
                message.style.color = "red";
            }

        } catch (error) {
            message.textContent = "Server connection failed!";
            message.style.color = "red";
        }
    });
}

// Login
if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const message = document.getElementById("message");

        const loginData = {
            email: document.getElementById("loginEmail").value.trim(),
            password: document.getElementById("loginPassword").value
        };

        try {
            const response = await fetch(
                "https://shopease-backend-6fi5.onrender.com/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(loginData)
                }
            );

            const result = await response.json();

            message.textContent = result.message;

            if (response.ok) {
                message.style.color = "green";

                localStorage.setItem(
                    "shopeaseUser",
                    JSON.stringify(result.user)
                );
                localStorage.setItem("shopeaseToken", result.token);

                message.textContent = "Login successful!";

                setTimeout(() => {
                    if (result.user.role === "admin") {
                        window.location.href = "admin.html";
                    } else {
                        window.location.href = "index.html";
                    }
                }, 1200);
            } else {
                message.style.color = "red";
            }

        } catch (error) {
            message.textContent = "Server connection failed!";
            message.style.color = "red";
        }
    });
}