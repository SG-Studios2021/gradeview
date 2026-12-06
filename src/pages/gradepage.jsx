import { Link } from "react-router-dom";
import "../style/gradepage.css";
import "../style/gvtheme.css";
import { Backdrop, Brand, SealLogo } from "../components/brand";
import CursorTrail from "../components/cursortrail";
import { useAuth } from "../authcontext";
import TeamSection from "../components/teamsection";
import ContactSection from "../components/contactsection";
import { ThemeToggle } from "../components/common";

const FEATURES = [
    { n: "01", t: "Secure Log-in", d: "Students sign in with their student ID and password. No valid credentials, no access." },
    { n: "02", t: "Grades Per Subject", d: "Attendance, midterm, final exam, and overall average for every subject, per semester." },
    { n: "03", t: "GPA & Credits", d: "Cumulative GPA and total completed credits, all in one dashboard." },
    { n: "04", t: "Own Records Only", d: "A student can only ever see his or her own grades. Nobody else's." },
];

const STEPS = [
    { t: "Log in", d: "Enter your student ID and password on the log-in page." },
    { t: "Pick a semester", d: "Switch between semesters with a single click." },
    { t: "View your grades", d: "See your subject grades, GPA, and credits instantly, anytime and anywhere." },
];


const ico = (d) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const ORBS = [
    { t: "FAST", c: "#f5e400", d: "Your grades show up the moment they are posted. No lines at the registrar.", icon: ico(<path d="M13 2 4 14h7l-1 8 9-12h-7z" />) },
    { t: "RELIABLE", c: "#27b5c9", d: "Every subject, semester and GPA in one place, ready whenever you need it.", icon: ico(<><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>) },
    { t: "SECURE", c: "#6cc7a5", d: "Log in with your own ID and password. You only ever see your own grades.", icon: ico(<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>) },
];

/* HOME PAGE (/). The log-in form now lives on its own page at /login. */
const GradePage = () => {
    const { user } = useAuth();
    const portalPath = user ? "/dashboard" : "/login";

    return (
        <div className="gv">
            <Backdrop />
            <CursorTrail />

            {/* NAVBAR */}
            <nav className="gv-nav">
                <Link to="/" className="gv-logo">
                    <Brand />
                </Link>
                <div className="gv-links">
                    <a href="#home">Home</a>
                    <a href="#features">Features</a>
                    <a href="#portal">Portal</a>
                    <a href="#how">How It Works</a>
                    <a href="#team">Team</a>
                    <a href="#contact">Contact</a>
                </div>
                <div className="gv-nav-actions">
                    <ThemeToggle />
                    <Link to={portalPath} className="gv-primary gv-nav-btn">
                        {user ? "Dashboard" : "Log In"}
                    </Link>
                </div>
            </nav>

            {/* HERO */}
            <section className="gv-hero" id="home">
                <div className="gv-hero-text">
                    <p className="gv-small">ST. JOHN PAUL II COLLEGE OF DAVAO</p>
                    <h1>
                        Your grades,
                        <span> one log-in away.</span>
                    </h1>
                    <p className="gv-desc">
                        The Online Grade Viewing System lets students check their
                        grades securely, anytime and anywhere. No long lines at the
                        registrar. No lost printed copies.
                    </p>
                    <div className="gv-buttons">
                        <Link to={portalPath} className="gv-primary">Open Student Portal →</Link>
                        <a href="#features" className="gv-secondary">See Features</a>
                    </div>
                </div>

                <div className="gv-hero-visual">
                    <div className="gv-circle" />
                    <div className="gv-seal-wrap">
                        <SealLogo size="xl" />
                    </div>
                    <div className="gv-orbit" aria-label="Why use Grade View">
                        {ORBS.map((o, i) => (
                            <div className="gv-orb" key={o.t} tabIndex={0} style={{ "--a": `${i * 120 - 90}deg`, "--c": o.c }}>
                                <div className="gv-orb-up">
                                    <div className="gv-orb-card">
                                        <div className="gv-orb-head">
                                            <span className="gv-orb-ico">{o.icon}</span>
                                            <b>{o.t}</b>
                                        </div>
                                        <div className="gv-orb-more"><p>{o.d}</p></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            <section className="gv-section" id="features">
                <div className="gv-heading">
                    <p>01 — FEATURES</p>
                    <h2>
                        Only what matters.
                        <br />
                        Grade viewing.
                    </h2>
                </div>
                <div className="gv-grid">
                    {FEATURES.map((f) => (
                        <div className="gv-feature" key={f.n}>
                            <span>{f.n}</span>
                            <h3>{f.t}</h3>
                            <p>{f.d}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* STUDENT PORTAL (leads to /login) */}
            <section className="gv-section gv-alt" id="portal">
                <div className="gv-heading gv-center">
                    <p>02 — STUDENT PORTAL</p>
                    <h2>
                        Ready to check
                        <br />
                        your grades?
                    </h2>
                </div>
                <div className="gv-cta-row">
                    <Link to={portalPath} className="gv-primary">
                        {user ? "Go to Dashboard →" : "Go to Log-in →"}
                    </Link>
                </div>
                <p className="gv-cta-note">
                    Get to see your grades.
                    <br />
                    Welcome...
                </p>
            </section>

            {/* HOW IT WORKS */}
            <section className="gv-section" id="how">
                <div className="gv-heading">
                    <p>03 — HOW IT WORKS</p>
                    <h2>
                        Three steps.
                        <br />
                        That's it.
                    </h2>
                </div>
                <div className="gv-steps">
                    {STEPS.map((s, i) => (
                        <div className="gv-step" key={s.t}>
                            <div className="gv-num">0{i + 1}</div>
                            <div>
                                <h3>{s.t}</h3>
                                <p>{s.d}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* TEAM */}
            <TeamSection />

            {/* CONTACT */}
            <ContactSection />

            {/* FOOTER */}
            <footer className="gv-footer">
                <p className="gv-small">ONLINE GRADE VIEWING SYSTEM</p>
                <h2>
                    Faster. Safer.
                    <span> Clearer.</span>
                </h2>
                <div className="gv-bottom">
                    <span>© 2026 Saint John Paul II Grade View · Vale, Caburnay, Nana & Urquiza</span>
                    <span>St. John Paul II College of Davao</span>
                </div>
            </footer>
        </div>
    );
};

export default GradePage;