// ======================================================
// PRIHLÁSENIE
// ======================================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async event => {
        event.preventDefault();

        const login = document.getElementById("login")?.value.trim() || "";
        const password = document.getElementById("password")?.value || "";

        if (!login) return showError("Zadajte používateľské meno alebo e-mail.");
        if (!password) return showError("Zadajte heslo.");

        setLoading(true);

        try {
            let email = login;

            if (!login.includes("@")) {
                const foundUser = await findUserByUsername(login);

                if (!foundUser || !foundUser.email) {
                    showError("Používateľ s týmto menom neexistuje.");
                    return;
                }

                email = foundUser.email;
            }

            const credential = await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            const user = credential.user;

            const roleSnapshot = await get(
                ref(db, `users/${user.uid}/role`)
            );

            if (roleSnapshot.exists() && roleSnapshot.val() === "admin") {
                window.location.href = "admin.html";
            } else {
                window.location.href = "index.html";
            }

        } catch (error) {
            showError(firebaseError(error));
        } finally {
            setLoading(false);
        }
    });
}
