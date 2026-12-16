// ======================================================
// AUTH.JS – KTO IDE SO PSOM?
// ======================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    getDatabase,
    ref,
    get,
    set
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";

// ======================================================
// FIREBASE CONFIG
// ======================================================

const firebaseConfig = {
    apiKey: "AIzaSyBiQt7bHPI15wp4krGq-WzP7BfsSvaEE",
    authDomain: "ktoidezopsom.firebaseapp.com",
    databaseURL: "https://ktoidezopsom-default-rtdb.firebaseio.com",
    projectId: "ktoidezopsom",
    storageBucket: "ktoidezopsom.firebasestorage.app",
    messagingSenderId: "354613832067",
    appId: "1:354613832067:web:ddf12b03ed6b4a61d8aeb6",
    measurementId: "G-Z8YC2L3RK7"
};

// ======================================================
// FIREBASE INIT
// ======================================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

// ======================================================
// REGISTRÁCIA
// ======================================================

async function registerUser(name, username, email, password) {
    try {
        const usernameLower = username.trim().toLowerCase();

        // Kontrola používateľského mena
        const usersSnapshot = await get(ref(db, "users"));

        if (usersSnapshot.exists()) {
            const users = usersSnapshot.val();

            const usernameExists = Object.values(users).some(
                user => user.username?.toLowerCase() === usernameLower
            );

            if (usernameExists) {
                throw new Error("Toto používateľské meno už existuje.");
            }
        }

        // Vytvorenie účtu
        const credential = await createUserWithEmailAndPassword(
            auth,
            email.trim(),
            password
        );

        // Uloženie profilu
        await set(ref(db, `users/${credential.user.uid}`), {
            uid: credential.user.uid,
            name: name.trim(),
            username: username.trim(),
            email: email.trim(),
            role: "user",
            createdAt: Date.now()
        });

        window.location.replace("index.html");

    } catch (error) {
        console.error("Registrácia:", error);
        throw error;
    }
}

// ======================================================
// VYHĽADANIE POUŽÍVATEĽA PODĽA MENA
// ======================================================

async function findUserByUsername(username) {
    const snapshot = await get(ref(db, "users"));

    if (!snapshot.exists()) {
        return null;
    }

    const users = snapshot.val();
    const searchedUsername = username.trim().toLowerCase();

    for (const user of Object.values(users)) {
        if (user.username?.toLowerCase() === searchedUsername) {
            return user.email;
        }
    }

    return null;
}

// ======================================================
// PRIHLÁSENIE – EMAIL ALEBO POUŽÍVATEĽSKÉ MENO
// ======================================================

async function loginUser(login, password) {
    try {
        let email = login.trim();

        if (!email.includes("@")) {
            email = await findUserByUsername(email);

            if (!email) {
                throw new Error("Používateľské meno neexistuje.");
            }
        }

        await signInWithEmailAndPassword(auth, email, password);

        // KAŽDÝ IDE PO PRIHLÁSENÍ NA INDEX
        window.location.replace("index.html");

    } catch (error) {
        console.error("Prihlásenie:", error);
        throw error;
    }
}

// ======================================================
// ZABUDNUTÉ HESLO
// ======================================================

async function resetPassword(email) {
    try {
        await sendPasswordResetEmail(auth, email.trim());
    } catch (error) {
        console.error("Obnova hesla:", error);
        throw error;
    }
}

// ======================================================
// ODHLÁSENIE
// ======================================================

async function logoutUser() {
    await signOut(auth);
    window.location.replace("login.html");
}

// ======================================================
// OCHRANA STRÁNOK
// ======================================================

const currentPage = window.location.pathname
    .split("/")
    .pop()
    .toLowerCase();

const protectedPages = ["index.html", "admin.html"];

if (protectedPages.includes(currentPage)) {

    onAuthStateChanged(auth, async user => {

        if (!user) {
            window.location.replace("login.html");
            return;
        }

        try {
            const snapshot = await get(
                ref(db, `users/${user.uid}`)
            );

            if (!snapshot.exists()) {
                await signOut(auth);
                window.location.replace("login.html");
                return;
            }

            const profile = snapshot.val();

            if (
                !profile.name ||
                !profile.username ||
                !profile.email
            ) {
                await signOut(auth);
                window.location.replace("login.html");
                return;
            }

            // ADMIN.HTML IBA PRE ADMINA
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

// ======================================================
// EXPORT
// ======================================================

export {
    auth,
    db,
    signOut,
    registerUser,
    loginUser,
    resetPassword,
    logoutUser
};
