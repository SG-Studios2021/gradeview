import { createContext, useContext, useState } from "react";
import { STUDENTS, DEMO_PASSWORD, loadAccount, storeAccount } from "./data/students";

/* Holds "who is logged in" so the login page and the dashboard page can share it. */
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

/* remember the login for this browser tab, so a refresh on /dashboard keeps you in */
const readUser = () => {
    try {
        const id = sessionStorage.getItem("gv-user");
        return id && STUDENTS[id] ? id : null;
    } catch { return null; }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(readUser);
    const [account, setAccount] = useState(() => {
        const id = readUser();
        return id ? loadAccount(id) : {};
    });
    const [passwords, setPasswords] = useState({}); // changed passwords, kept until the site is reloaded

    const checkCredentials = (id, pw) => !!STUDENTS[id] && pw === (passwords[id] ?? DEMO_PASSWORD);

    const signIn = (id, acc) => {
        try { sessionStorage.setItem("gv-user", id); } catch { /* ignore */ }
        setUser(id);
        setAccount(acc);
    };
    const signOut = () => {
        try { sessionStorage.removeItem("gv-user"); } catch { /* ignore */ }
        setUser(null);
        setAccount({});
    };

    const saveEmail = (email) => {
        const acc = { email, verified: false };
        setAccount(acc); storeAccount(user, acc);
    };
    const removeEmail = () => { setAccount({}); storeAccount(user, {}); };
    const markVerified = () => {
        const acc = { ...account, verified: true };
        setAccount(acc); storeAccount(user, acc);
    };
    const changePassword = (current, next) => {
        if (current !== (passwords[user] ?? DEMO_PASSWORD)) return { ok: false, error: "Current password is incorrect." };
        setPasswords((p) => ({ ...p, [user]: next }));
        return { ok: true };
    };
    const resetPassword = (id, next) => {
        if (STUDENTS[id]) setPasswords((p) => ({ ...p, [id]: next }));
    };

    return (
        <AuthContext.Provider value={{
            user, account, checkCredentials, signIn, signOut,
            saveEmail, removeEmail, markVerified, changePassword, resetPassword,
        }}>
            {children}
        </AuthContext.Provider>
    );
};