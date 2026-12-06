import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import "../style/gradepage.css";
import "../style/gvtheme.css";
import { Backdrop, Brand, SealLogo } from "../components/brand";
import { ForgotPassword, PasswordField, VerifyEmailModal, maskEmail } from "../components/accountsecurity";
import { STUDENTS, loadAccount, storeAccount } from "../data/students";

import CursorTrail from "../components/cursortrail";
import { ThemeToggle } from "../components/common";
import { useAuth } from "../authcontext";
import { teacherLogin, teacherSession } from "../data/teacherdata";

/* LOG-IN PAGE (/login). After a successful log-in the student goes to /dashboard. */
const LoginPage = () => {
    const navigate = useNavigate();
    const { user, checkCredentials, signIn, resetPassword } = useAuth();

    const [studentId, setStudentId] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [authView, setAuthView] = useState("login"); // "login" | "forgot"
    const [pendingLogin, setPendingLogin] = useState(null); // { id, acc } while the login code is asked
    const [notice, setNotice] = useState("");
    const [role, setRole] = useState("student"); // "student" | "teacher"

    /* already signed in? skip the log-in page */
    if (user) return <Navigate to="/dashboard" replace />;
    if (teacherSession()) return <Navigate to="/teacher" replace />;

    const finishLogin = (id, acc) => {
        signIn(id, acc);
        setPendingLogin(null);
        navigate("/dashboard");
    };

    const handleLogin = (e) => {
        e.preventDefault();
        if (!studentId.trim() || !password.trim()) {
            setError("Please enter your student ID and password.");
            return;
        }
        if (role === "teacher") {
            if (!teacherLogin(studentId, password)) {
                setError("Incorrect teacher ID or password.");
                return;
            }
            navigate("/teacher");
            return;
        }
        const id = studentId.trim();
        /* one generic message so the form never reveals which part was wrong */
        if (!checkCredentials(id, password)) {
            setError("Incorrect student ID or password.");
            return;
        }
        const acc = loadAccount(id);
        setError("");
        setNotice("");
        if (acc.email) {
            setPendingLogin({ id, acc }); // password was right: ask for the emailed code before signing in
            return;
        }
        finishLogin(id, acc);
    };

    const loginCodeAccepted = () => {
        const acc = { ...pendingLogin.acc, verified: true }; // entering the code also verifies the email
        storeAccount(pendingLogin.id, acc);
        finishLogin(pendingLogin.id, acc);
    };

    const lookupEmail = (id) => (STUDENTS[id] ? loadAccount(id).email : undefined);

    const handleReset = (id, next) => {
        resetPassword(id, next);
        setStudentId(STUDENTS[id] ? id : "");
        setPassword("");
        setError("");
        setNotice("Password reset. Log in with your new password.");
        setAuthView("login");
    };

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
                    <Link to="/">← Back to home</Link>
                </div>
                <div className="gv-nav-actions">
                    <ThemeToggle />
                </div>
            </nav>

            <section className="gv-auth-page">
                <div className="gv-portal">
                    {authView === "forgot" ? (
                        <ForgotPassword
                            lookupEmail={lookupEmail}
                            onBack={() => setAuthView("login")}
                            onReset={handleReset}
                        />
                    ) : (
                        <>
                            <form className="gv-login" onSubmit={handleLogin}>
                                <SealLogo size="md" />
                                <h3>{role === "teacher" ? "Teacher Log-in" : "Student Log-in"}</h3>
                                <p>Type your {role === "teacher" ? "teacher" : "student"} ID and password.</p>

                                <div className="gv-tabs gv-role" role="group" aria-label="Log in as">
                                    <button type="button" className={role === "student" ? "active" : ""} aria-pressed={role === "student"} onClick={() => { setRole("student"); setError(""); }}>Student</button>
                                    <button type="button" className={role === "teacher" ? "active" : ""} aria-pressed={role === "teacher"} onClick={() => { setRole("teacher"); setError(""); }}>Teacher</button>
                                </div>

                                <label htmlFor="sid">{role === "teacher" ? "Teacher ID" : "Student ID"}</label>
                                <input
                                    id="sid"
                                    type="text"
                                    autoComplete="username"
                                    placeholder={role === "teacher" ? "e.g. T0001" : "e.g. 20241779"}
                                    value={studentId}
                                    onChange={(e) => setStudentId(e.target.value)}
                                />

                                <div className="gv-left">
                                    <PasswordField
                                        id="pw"
                                        label="Password"
                                        value={password}
                                        onChange={setPassword}
                                        autoComplete="current-password"
                                    />
                                </div>

                                {role === "student" && (
                                <button type="button" className="gv-link gv-forgot" onClick={() => { setAuthView("forgot"); setError(""); setNotice(""); }}>
                                    Forgot password?
                                </button>
                                )}

                                {notice && <div className="gv-notice" role="status">{notice}</div>}
                                {error && <div className="gv-error" role="alert">{error}</div>}

                                <button type="submit" className="gv-primary gv-full">
                                    Log In
                                </button>
                            </form>

                            {pendingLogin && (
                                <VerifyEmailModal
                                    target={maskEmail(pendingLogin.acc.email)}
                                    title="Verify it's you"
                                    closeLabel="Cancel"
                                    doneTitle="Verified"
                                    doneText="Signing you in..."
                                    onVerified={loginCodeAccepted}
                                    onClose={() => { setPendingLogin(null); setPassword(""); }}
                                />
                            )}
                        </>
                    )}
                </div>
            </section>
        </div>
    );
};

export default LoginPage;