import { useState } from "react";

/* Theme (dark / light). Saved in this browser and applied as <html data-theme="...">.
   This runs as soon as any page loads, so the right colors show from the start. */
const THEME_KEY = "gv-theme";
const savedTheme = () => {
    try {
        const t = localStorage.getItem(THEME_KEY);
        if (t === "light" || t === "dark") return t;
    } catch { /* storage unavailable */ }
    return "dark";
};
document.documentElement.dataset.theme = savedTheme();

/* Logo shown inside a fixed-size frame so it never grows past the frame */
export const LogoFrame = ({ size = "sm" }) => (
    <span className={`gv-logo-frame ${size}`}>
        <img src="/images/logo.png" alt="St. John Paul II College of Davao seal" />
    </span>
);

/* Round photo of the signed-in student; shows initials if the image is missing */
export const Avatar = ({ name, src }) => {
    const [broken, setBroken] = useState(false);
    const initials = name.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("");
    return (
        <span className="gv-avatar">
            {broken ? (
                <b aria-hidden="true">{initials}</b>
            ) : (
                <img src={src} alt={`Photo of ${name}`} onError={() => setBroken(true)} />
            )}
        </span>
    );
};

/* Sun / moon button that switches between light and dark mode */
export const ThemeToggle = () => {
    const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "dark");
    const isDark = theme === "dark";
    const toggle = () => {
        const next = isDark ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
        setTheme(next);
    };
    const label = isDark ? "Switch to light mode" : "Switch to dark mode";
    return (
        <button type="button" className="gv-theme" onClick={toggle} aria-label={label} title={label}>
            {isDark ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
            ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
                </svg>
            )}
        </button>
    );
};