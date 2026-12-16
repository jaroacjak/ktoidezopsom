// ======================================================
// OCHRANA STRÁNOK – POVINNÉ PRIHLÁSENIE
// ======================================================

const currentPage = window.location.pathname
    .split("/")
    .pop()
    .toLowerCase();

const protectedPages = ["index.html", "admin.html"];

if (protectedPages.includes(currentPage)) {
    onAuthStateChanged(auth, async user => {

        // Bez prihlásenia
        if (!user) {
            window.location.replace("login.html");
            return;
        }

        try {
            // Načítanie profilu používateľa
            const snapshot = await get(
                ref(db, `users/${user.uid}`)
            );

            // Profil neexistuje
            if (!snapshot.exists()) {
                await signOut(auth);
                window.location.replace("login.html");
                return;
            }

            const profile = snapshot.val();

            // Kontrola povinných údajov
            if (
                !profile.name ||
                !profile.username ||
                !profile.email
            ) {
                await signOut(auth);
                window.location.replace("login.html");
                return;
            }

            // Administrácia iba pre admina
            if (
                currentPage === "admin.html" &&
                profile.role !== "admin"
            ) {
                window.location.replace("index.html");
                return;
            }

        } catch (error) {
            console.error("Chyba overenia:", error);

            await signOut(auth);
            window.location.replace("login.html");
        }
    });
}
