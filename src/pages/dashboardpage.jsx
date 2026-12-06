import { useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { AccountPanel, VerifyEmailModal, maskEmail } from "../components/accountsecurity";
import { STUDENTS, average, passed, gpaOf } from "../data/students";
import { effectiveGrades, commentsFor, useDataVersion } from "../data/teacherdata";

import "../style/gradepage.css";
import "../style/gvtheme.css";
import { Backdrop, Brand, SealLogo } from "../components/brand";
import CursorTrail from "../components/cursortrail";
import { Avatar, ThemeToggle } from "../components/common";
import { useAuth } from "../authcontext";

/* DASHBOARD PAGE (/dashboard). Only reachable after logging in. */
const DashboardPage = () => {
    const navigate = useNavigate();
    const { user, account, signOut, saveEmail, removeEmail, markVerified, changePassword } = useAuth();

    const [semester, setSemester] = useState("1st Semester");
    const [view, setView] = useState("grades"); // "grades" | "overview" | "account"
    const [showVerify, setShowVerify] = useState(false);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    useDataVersion(); // refresh when a teacher changes a grade or writes a comment

    const student = user ? STUDENTS[user] : null;
    const grades = student ? effectiveGrades(user) : {};
    const comments = student ? commentsFor(user) : [];
    const subjects = grades[semester] || [];
    const all = Object.values(grades).flat();

    const visible = useMemo(() => {
        const term = search.trim().toLowerCase();
        return subjects.filter((s) => {
            const matchesSearch =
                s.code.toLowerCase().includes(term) || s.name.toLowerCase().includes(term);
            const matchesFilter =
                filter === "All" ||
                (filter === "Passed" && passed(s)) ||
                (filter === "Failed" && !passed(s));
            return matchesSearch && matchesFilter;
        });
    }, [subjects, search, filter]);

    /* not logged in? send them back to the login page */
    if (!student) return <Navigate to="/login" replace />;

    const semGpa = gpaOf(subjects);
    const cumGpa = gpaOf(all);
    const credits = all.filter(passed).reduce((a, s) => a + s.units, 0);
    const passedCount = all.filter(passed).length;
    const failedCount = all.length - passedCount;

    const handleLogout = () => {
        signOut();
        navigate("/");
    };

    const exportCSV = () => {
        const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
        const rows = [
            ["Subject Code", "Subject Name", "Units", "Attendance", "Midterm", "Final", "Average", "Status"],
            ...visible.map((s) => [
                s.code, s.name, s.units, `${s.att}%`, s.mid, s.fin, average(s),
                passed(s) ? "Passed" : "Failed",
            ]),
        ];
        const csv = rows.map((r) => r.map(q).join(",")).join("\r\n");
        const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `SaintJohnPaulII-GradeView-${user}-${semester.replaceAll(" ", "-")}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="gv">
            <Backdrop />
            <CursorTrail />

            {/* NAVBAR */}
            <nav className="gv-nav">
                <div className="gv-logo">
                    <Brand />
                </div>
                <div className="gv-links">
                    <a href="#top" onClick={(e) => { e.preventDefault(); setView("grades"); }}>Grades</a>
                    <a href="#top" onClick={(e) => { e.preventDefault(); setView("overview"); }}>Overview</a>
                    <a href="#top" onClick={(e) => { e.preventDefault(); setView("feedback"); }}>Feedback</a>
                    <a href="#top" onClick={(e) => { e.preventDefault(); setView("account"); }}>Account</a>
                    <a href="#top" onClick={(e) => { e.preventDefault(); handleLogout(); }}>Log Out</a>
                </div>
                <div className="gv-nav-actions">
                    <ThemeToggle />
                </div>
            </nav>

            <section className="gv-section gv-alt gv-dash-page" id="top">
                <div className="gv-portal">
                    <div className="gv-dash">
                        <div className="gv-dash-top">
                            <div className="gv-dash-id">
                                <SealLogo size="md" />
                                <Avatar name={student.name} src={student.photo} />
                                <div className="gv-profile">
                                    <h4>{student.name}</h4>
                                    <p className="gv-small">STUDENT ID: {user}</p>
                                    <div className="gv-chips">
                                        <span className="gv-chip ok"><b>{passedCount}</b> Passed</span>
                                        <span className="gv-chip bad"><b>{failedCount}</b> Failed</span>
                                        <button type="button" className={`gv-chip gv-chip-mail${account.verified ? " ok" : ""}`} onClick={() => setView("account")}>
                                            {account.email ? (account.verified ? "✓ Email verified" : "✉ Email pending") : "+ Add email"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <button className="gv-secondary" onClick={handleLogout}>
                                Log Out
                            </button>
                        </div>

                        <h3 className="gv-view-title">
                            {view === "grades" ? "Academic Grades" : view === "overview" ? "Academic Overview" : view === "feedback" ? "Teacher Feedback" : "Account Settings"}
                        </h3>

                        {/* PAGE SWITCH */}
                        <div className="gv-pages" role="group" aria-label="Dashboard pages">
                            <button className={view === "grades" ? "active" : ""} aria-pressed={view === "grades"} onClick={() => setView("grades")}>
                                Academic Grades
                            </button>
                            <button className={view === "overview" ? "active" : ""} aria-pressed={view === "overview"} onClick={() => setView("overview")}>
                                Academic Overview
                            </button>
                            <button className={view === "feedback" ? "active" : ""} aria-pressed={view === "feedback"} onClick={() => setView("feedback")}>
                                Teacher Feedback{comments.length ? ` (${comments.length})` : ""}
                            </button>
                            <button className={view === "account" ? "active" : ""} aria-pressed={view === "account"} onClick={() => setView("account")}>
                                Account
                            </button>
                        </div>

                        {view === "grades" ? (
                            <>
                                <div className="gv-tabs">
                                    {Object.keys(grades).map((sem) => (
                                        <button
                                            key={sem}
                                            className={sem === semester ? "active" : ""}
                                            aria-pressed={sem === semester}
                                            onClick={() => setSemester(sem)}
                                        >
                                            {sem}
                                        </button>
                                    ))}
                                </div>

                                {/* SEARCH + FILTER + EXPORT */}
                                <div className="gv-controls">
                                    <div className="gv-search">
                                        <span aria-hidden="true">⌕</span>
                                        <input
                                            type="search"
                                            aria-label="Search subjects"
                                            placeholder="Search subject code or name..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                        />
                                    </div>
                                    <select aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
                                        <option value="All">All statuses</option>
                                        <option value="Passed">Passed</option>
                                        <option value="Failed">Failed</option>
                                    </select>
                                    <button className="gv-secondary gv-export" onClick={exportCSV}>
                                        ↓ Export CSV
                                    </button>
                                </div>

                                <div className="gv-table-wrap">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Subject</th>
                                                <th>Units</th>
                                                <th>Attendance</th>
                                                <th>Midterm</th>
                                                <th>Final</th>
                                                <th>Average</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {visible.map((s) => (
                                                <tr key={s.code}>
                                                    <td>
                                                        <b>{s.code}</b>
                                                        <small>{s.name}</small>
                                                    </td>
                                                    <td>{s.units}</td>
                                                    <td>{s.att}%</td>
                                                    <td>{s.mid}</td>
                                                    <td>{s.fin}</td>
                                                    <td className="gv-avg">{average(s).toFixed(1)}</td>
                                                    <td>
                                                        <em className={passed(s) ? "ok" : "bad"}>
                                                            {passed(s) ? "Passed" : "Failed"}
                                                        </em>
                                                    </td>
                                                </tr>
                                            ))}
                                            {visible.length === 0 && (
                                                <tr>
                                                    <td colSpan="7" className="gv-empty">
                                                        <strong>No subjects found</strong>
                                                        <small>Try another search or change the status filter.</small>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <p className="gv-count">
                                    Showing {visible.length} of {subjects.length} subjects
                                </p>

                                <div className="gv-summary">
                                    <div><span>Semester GPA</span><strong>{semGpa.toFixed(2)}</strong></div>
                                    <div><span>Cumulative GPA</span><strong>{cumGpa.toFixed(2)}</strong></div>
                                    <div><span>Completed Credits</span><strong>{credits}</strong></div>
                                </div>
                            </>
                        ) : view === "feedback" ? (
                            <div className="gv-fb-list">
                                {comments.length === 0 ? (
                                    <div className="gv-empty gv-fb-empty">
                                        <strong>No teacher comments yet</strong>
                                        <small>When a teacher writes a comment about you, it shows up here.</small>
                                    </div>
                                ) : (
                                    comments.map((c) => (
                                        <article className="gv-fb" key={c.key}>
                                            <Avatar name={c.teacherName} src={c.teacherPhoto} />
                                            <div>
                                                <header>
                                                    <b>{c.teacherName}</b>
                                                    <span>{c.subjectCode} {c.subjectName}</span>
                                                </header>
                                                <p>{c.text}</p>
                                                <time>{new Date(c.at).toLocaleDateString("en-PH", { dateStyle: "medium" })}</time>
                                            </div>
                                        </article>
                                    ))
                                )}
                            </div>
                        ) : view === "account" ? (
                            <AccountPanel
                                account={account}
                                onSaveEmail={saveEmail}
                                onRemoveEmail={removeEmail}
                                onOpenVerify={() => setShowVerify(true)}
                                onChangePassword={changePassword}
                            />
                        ) : (
                            <>
                                <div className="gv-summary gv-summary-4">
                                    <div><span>Total Subjects</span><strong>{all.length}</strong></div>
                                    <div><span>Passed</span><strong>{passedCount}</strong></div>
                                    <div><span>Failed</span><strong>{failedCount}</strong></div>
                                    <div><span>Cumulative GPA</span><strong>{cumGpa.toFixed(2)}</strong></div>
                                </div>

                                <div className="gv-table-wrap gv-overview-table">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Semester</th>
                                                <th>Subjects</th>
                                                <th>Units passed</th>
                                                <th>Average</th>
                                                <th>GPA</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {Object.entries(grades).map(([sem, list]) => (
                                                <tr key={sem}>
                                                    <td><b>{sem}</b></td>
                                                    <td>{list.length}</td>
                                                    <td>{list.filter(passed).reduce((a, s) => a + s.units, 0)}</td>
                                                    <td className="gv-avg">
                                                        {(list.reduce((a, s) => a + average(s), 0) / list.length).toFixed(1)}
                                                    </td>
                                                    <td className="gv-avg">{gpaOf(list).toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <button className="gv-primary gv-overview-btn" onClick={() => setView("grades")}>
                                    View Subject Grades →
                                </button>
                            </>
                        )}

                        {showVerify && account.email && (
                            <VerifyEmailModal
                                target={maskEmail(account.email)}
                                onVerified={() => { markVerified(); setShowVerify(false); }}
                                onClose={() => setShowVerify(false)}
                            />
                        )}

                        <p className="gv-disclaimer">
                            Demo data only. Grades and GPA are illustrative and must be
                            verified against official school grading policies.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default DashboardPage;