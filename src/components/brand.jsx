import { useEffect } from "react";

export const SITE_NAME = "Saint John Paul II Grade View";

/* Full-screen campus photo behind every page. The photo is dimmed, and a
   circle of light follows the cursor (or finger) and reveals it. Cards
   tilt toward the pointer. Put <Backdrop /> once at the top of each page. */
export const Backdrop = () => {
    useEffect(() => {
        document.title = SITE_NAME;
        const root = document.documentElement;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) return;

        let raf = 0;
        const onScroll = () => {
            const max = document.documentElement.scrollHeight - innerHeight;
            root.style.setProperty("--sp", max > 0 ? (scrollY / max).toFixed(4) : "0");
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        const move = (e) => {
            const p = e.touches ? e.touches[0] : e;
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                root.style.setProperty("--mx", p.clientX + "px");
                root.style.setProperty("--my", p.clientY + "px");
                root.style.setProperty("--px", (p.clientX / innerWidth - 0.5).toFixed(3));
                root.style.setProperty("--py", (p.clientY / innerHeight - 0.5).toFixed(3));
                const card = e.target.closest && e.target.closest(".gv-feature, .gv-glass, .gv-step, .gv-demo-chip, .gv-summary > div");
                if (card) {
                    const r = card.getBoundingClientRect();
                    card.style.setProperty("--rx", (-((p.clientY - r.top) / r.height - 0.5) * 8).toFixed(2) + "deg");
                    card.style.setProperty("--ry", (((p.clientX - r.left) / r.width - 0.5) * 10).toFixed(2) + "deg");
                    card.style.setProperty("--gx", (((p.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
                    card.setAttribute("data-tilt", "");
                }
            });
        };
        const leave = (e) => {
            const card = e.target.closest && e.target.closest("[data-tilt]");
            if (card) { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); }
        };
        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("touchmove", move, { passive: true });
        document.addEventListener("pointerout", leave);
        return () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("touchmove", move);
            document.removeEventListener("pointerout", leave);
            cancelAnimationFrame(raf);
        };
    }, []);

    return (
        <div className="gv-backdrop" aria-hidden="true">
            <div className="gv-backdrop-photo" />
            <div className="gv-backdrop-lit" />
            <div className="gv-backdrop-scrim" />
            <div className="gv-progress" />
        </div>
    );
};

/* The school seal with a slow orbit ring and a glint. sizes: sm | md | xl */
export const SealLogo = ({ size = "md" }) => (
    <span className={`gv-seal gv-seal-${size}`}>
        <i className="gv-seal-ring" />
        <i className="gv-seal-ring gv-seal-ring-b" />
        <img src="/seal.png" alt="St. John Paul II College of Davao seal" draggable="false" />
        <i className="gv-seal-glint" />
    </span>
);

/* Seal + site name, used in every navbar. */
export const Brand = () => (
    <>
        <SealLogo size="sm" />
        <span className="gv-brand-text">
            <small>Saint John Paul II</small>
            <b>Grade View</b>
        </span>
    </>
);
