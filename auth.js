// ======================================================
// PRIHLÁSENIE – POVINNÉ PRIHLÁSENIE A PRIRADENIE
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

            // Prihlásenie
            const credential = await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            const user = credential.user;

            // Načítanie profilu
            const profileSnapshot = await get(
                ref(db, `users/${user.uid}`)
            );

            if (!profileSnapshot.exists()) {
                await signOut(auth);
                showError("Tento účet ešte nemá vytvorený profil. Kontaktujte administrátora.");
                return;
            }

            const profile = profileSnapshot.val();

            // Overenie priradenia
            if (
                !profile.name ||
                !profile.username ||
                !profile.email
            ) {
                await signOut(auth);
                showError("Nemáte dokončené priradenie používateľa. Kontaktujte administrátora.");
                return;
            }

            // Presmerovanie podľa roly
            if (profile.role === "admin") {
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
