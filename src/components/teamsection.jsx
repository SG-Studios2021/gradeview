import { useEffect, useRef, useState } from "react";

/* Photos live in public/images. Change a name or ID here if needed. */
const TEAM = [
    { name: "Cris Lourence Vale", id: "20241779", img: "/images/cris.png" },
    { name: "Nilrex Urquiza", id: "20241930", img: "/images/nilrex.png" },
    { name: "Edrian Caburnay", id: "20242008", img: "/images/edrian.png" },
    { name: "Niel Bryan Nana", id: "20230525", img: "/images/neil.png" },
];

const initials = (name) =>
    name.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("");

const MemberCard = ({ m, i }) => {
    const [broken, setBroken] = useState(false);
    const [open, setOpen] = useState(false); // false = hidden identity, true = unlocked
    const ref = useRef(null);

    /* a card unlocks ONLY when it is clicked (or Enter / Space on the keyboard) */
    const reveal = () => setOpen(true);
    const onKey = (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reveal(); }
    };

    /* spotlight follows the cursor and the card tilts slightly toward it */
    const onMove = (e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        el.style.setProperty("--ry", `${((x - 0.5) * 10).toFixed(2)}deg`);
        el.style.setProperty("--rx", `${((0.5 - y) * 10).toFixed(2)}deg`);
    };
    const onLeave = () => {
        const el = ref.current;
        if (!el) return;
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
    };

    return (
        <article
            className={`gv-member${open ? " open" : ""}`}
            role="button"
            tabIndex={0}
            aria-pressed={open}
            aria-label={open ? m.name : "Hidden team member. Click to reveal."}
            onClick={reveal}
            onKeyDown={onKey}
            ref={ref}
            style={{ "--d": `${i * 110}ms` }}
            onMouseMove={onMove}
            onMouseLeave={onLeave}
        >
            <div className="gv-member-photo">
                {broken ? (
                    <div className="gv-member-fallback" aria-hidden="true">{open ? initials(m.name) : "?"}</div>
                ) : (
                    <img
                        src={m.img}
                        alt={open ? `Photo of ${m.name}` : "Hidden team member"}
                        loading="lazy"
                        onError={() => setBroken(true)}
                    />
                )}
                <span className="gv-member-glow" aria-hidden="true" />
                <div className="gv-member-veil" aria-hidden="true">
                    <span className="gv-member-q">?</span>
                    <i className="gv-member-scan" />
                    <span className="gv-member-cap">Click to reveal</span>
                </div>
                <span className="gv-member-corners" aria-hidden="true" />
                <span className="gv-member-flash" aria-hidden="true" />
                <span className="gv-member-no" aria-hidden="true">0{i + 1}</span>
            </div>
            <div className="gv-member-info">
                <h3>{m.name}</h3>
                <p className="gv-member-id">
                    <span>STUDENT ID</span> {m.id}
                </p>
            </div>
        </article>
    );
};

const TeamSection = () => {
    const ref = useRef(null);
    const [shown, setShown] = useState(false);

    /* cards rise in when the section scrolls into view */
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === "undefined") { setShown(true); return; }
        const io = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) { setShown(true); io.disconnect(); } },
            { threshold: 0.15 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    return (
        <section className={`gv-section gv-alt gv-team${shown ? " in" : ""}`} id="team" ref={ref}>
            <div className="gv-heading">
                <p>04 — THE TEAM</p>
                <h2>
                    The people
                    <br />
                    behind Saint John Paul II Grade View.
                </h2>
            </div>
            <p className="gv-team-sub">
                Built by four students of St. John Paul II College of Davao. Click a card to reveal who is behind it.
            </p>
            <div className="gv-team-grid">
                {TEAM.map((m, i) => (
                    <MemberCard m={m} i={i} key={m.id} />
                ))}
            </div>
        </section>
    );
};

export default TeamSection;
