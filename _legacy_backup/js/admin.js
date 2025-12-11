async function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    // prevent empty login
    if (!email || !password) {
        alert("Enter email and password");
        return;
    }

    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            alert("Login failed: " + error.message);
            return;
        }

        alert("Login successful!");
        window.location.href = "admin-dashboard.html";

    } catch (err) {
        console.error("Unexpected error:", err);
        alert("An unexpected error occurred.");
    }
}

document.getElementById("loginBtn").addEventListener("click", login);
