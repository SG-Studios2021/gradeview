import { createContext, useContext, useEffect, useState } from "react";

/* Dark by default. The choice is remembered in this browser. */
const KEY = "gv-theme";

const initialTheme = () => {
    try {
        const saved = localStorage.getItem(KEY);
        if (saved === "light" || saved === "dark") return saved;
    } catch { /* storage unavailable */ }
    return "dark";
};

/* set before the first paint so the page never flashes the wrong color */
const first = initialTheme();
document.documentElement.dataset.theme = first;

const ThemeContext = createContext({ theme: "dark", toggle: () => {} });
export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(first);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        try { localStorage.setItem(KEY, theme); } catch { /* ignore */ }
    }, [theme]);

    const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

    return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
};