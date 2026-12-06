import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import "../style/gradepage.css";
import "../style/gvtheme.css";
import CursorTrail from "../components/cursortrail";
import { Backdrop, Brand, SealLogo } from "../components/brand";
import { Avatar, ThemeToggle } from "../components/common";
import { average, passed } from "../data/students";
import {
    TEACHERS, teacherSession, teacherLogout, studentsFor, saveGrade, resetGrade,
    getComment, saveComment, useDataVersion,
} from "../data/teacherdata";

const Modal = ({ title, onClose, children }) => {
    useEffect(() => {
        const k = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", k);
        return () => window.removeEventListener("keydown", k);
    }, [onClose]);
    return (
        <div className="gv-tmodal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <div className="gv-tmodal-card" role="dialog" aria-modal="true" aria-label={title}>
                <h3>{title}</h3>
                {children}
            </div>
        </div>
    );
};

const GradeForm = ({ row, onSave, onReset, onClose }) => {
    const [v, setV] = useState({ att: row.s.att, mid: row.s.mid, fin: row.s.fin });
    const [err, setErr] = useState("");
    const submit = (e) => {
        e.preventDefault();
        const vals = {};
        for (const k of ["att", "mid", "fin"]) {
            const n = Number(v[k]);
            if (v[k] === "" || !Number.isFinite(n) || n < 0 || n > 100) { setErr("Enter numbers from 0 to 100 in every box."); return; }
            vals[k] = n;
        }
        onSave(vals);
    };
    const field = (k, label) => (
        <label className="gv-tfield">{label}
            <input type="number" min="0" max="100" step="0.1" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
        </label>
    );
    return (
        <form onSubmit={submit}>
            <p className="gv-tsub"><b>{row.name}</b> · {row.id} · {row.s.code} {row.s.name}</p>
            <div className="gv-tfields">{field("att", "Attendance (%)")}{field("mid", "Midterm")}{field("fin", "Final")}</div>
            {err && <div className="gv-error" role="alert">{err}</div>}
            <div className="gv-tactions">
                {row.s.edited && <button type="button" className="gv-secondary" onClick={onReset}>Restore original</button>}
                <button type="button" className="gv-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="gv-primary">Save grade</button>
            </div>
        </form>
    );
};

const CommentForm = ({ row, existing, onSave, onClose }) => {
    const [text, setText] = useState(existing ? existing.text : "");
    return (
        <form onSubmit={(e) => { e.preventDefault(); onSave(text); }}>
            <p className="gv-tsub"><b>{row.name}</b> will see this in their dashboard under Teacher Feedback.</p>
            <label className="gv-tfield">Your comment
                <textarea rows="5" maxLength="500" value={text} onChange={(e) => setText(e.target.value)} placeholder="Write about their work, attendance, or what to improve." autoFocus />
            </label>
            <small className="gv-tcount">{text.length}/500</small>
            <div className="gv-tactions">
                <button type="button" className="gv-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="gv-primary">{text.trim() ? "Save comment" : existing ? "Delete comment" : "Save comment"}</button>
            </div>
        </form>
    );
};

/* TEACHER PAGE (/teacher). Only reachable after a teacher log-in. */
const TeacherPage = () => {
    const navigate = useNavigate();
    const version = useDataVersion();
    const tid = teacherSession();
    const teacher = tid ? TEACHERS[tid] : null;
    const [subjIdx, setSubjIdx] = useState(0);
    const [search, setSearch] = useState("");
    const [modal, setModal] = useState(null); // { type: "grade" | "comment", row }
    const [toast, setToast] = useState("");

    const subject = teacher ? teacher.subjects[subjIdx] : null;
    const rows = useMemo(() => (subject ? studentsFor(subject) : []), [subject, version]); // eslint-disable-line react-hooks/exhaustive-deps
    const visible = rows.filter((r) => {
        const t = search.trim().toLowerCase();
        return !t || r.name.toLowerCase().includes(t) || r.id.includes(t);
    });

    if (!teacher) return <Navigate to="/login" replace />;

    const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2200); };
    const logout = () => { teacherLogout(); navigate("/"); };
    const avg = rows.length ? rows.reduce((a, r) => a + average(r.s), 0) / rows.length : 0;
    const rate = rows.length ? Math.round((rows.filter((r) => passed(r.s)).length / rows.length) * 100) : 0;

    return (
        <div className="gv">
            <Backdrop />
            <CursorTrail />
            <nav className="gv-nav">
                <div className="gv-logo"><Brand /></div>
                <div className="gv-links"><span className="gv-role-tag">Teacher portal</span></div>
                <div className="gv-nav-actions"><ThemeToggle /></div>
            </nav>

            <section className="gv-section gv-alt gv-dash-page">
                <div className="gv-portal">
                    <div className="gv-dash">
                        <div className="gv-dash-top">
                            <div className="gv-dash-id">
                                <SealLogo size="md" />
                                <Avatar name={teacher.name} src={teacher.photo} />
                                <div className="gv-profile">
                                    <h4>{teacher.name}</h4>
                                    <p className="gv-small">TEACHER ID: {tid}</p>
                                </div>
                            </div>
                            <button className="gv-secondary" onClick={logout}>Log Out</button>
                        </div>

                        <h3 className="gv-view-title">Class records</h3>

                        {teacher.subjects.length === 0 ? (
                            <div className="gv-empty gv-fb-empty">
                                <strong>No subjects assigned yet</strong>
                                <small>Subjects for this teacher are set in data/teacherdata.js.</small>
                            </div>
                        ) : (
                            <>
                                <div className="gv-tabs">
                                    {teacher.subjects.map((s, i) => (
                                        <button key={s.key} className={i === subjIdx ? "active" : ""} aria-pressed={i === subjIdx} onClick={() => setSubjIdx(i)}>
                                            {s.code} · {s.title} ({s.section})
                                        </button>
                                    ))}
                                </div>

                                <div className="gv-summary">
                                    <div><span>Students</span><strong>{rows.length}</strong></div>
                                    <div><span>Class average</span><strong>{avg.toFixed(1)}</strong></div>
                                    <div><span>Passing rate</span><strong>{rate}%</strong></div>
                                </div>

                                <div className="gv-controls">
                                    <div className="gv-search">
                                        <span aria-hidden="true">⌕</span>
                                        <input type="search" aria-label="Search students" placeholder="Search student name or ID..." value={search} onChange={(e) => setSearch(e.target.value)} />
                                    </div>
                                </div>

                                <div className="gv-table-wrap">
                                    <table>
                                        <thead>
                                            <tr><th>Student</th><th>Attendance</th><th>Midterm</th><th>Final</th><th>Average</th><th>Status</th><th>Actions</th></tr>
                                        </thead>
                                        <tbody>
                                            {visible.map((r) => {
                                                const has = !!getComment(r.id, r.sem, r.s.code, tid);
                                                return (
                                                    <tr key={`${r.id}|${r.sem}|${r.s.code}`}>
                                                        <td><b>{r.name}</b><small>{r.id} · {r.sem}</small></td>
                                                        <td>{r.s.att}%</td>
                                                        <td>{r.s.mid}</td>
                                                        <td>{r.s.fin}</td>
                                                        <td className="gv-avg">{average(r.s).toFixed(1)}{r.s.edited && <i className="gv-edited" title="Changed by a teacher">edited</i>}</td>
                                                        <td><em className={passed(r.s) ? "ok" : "bad"}>{passed(r.s) ? "Passed" : "Failed"}</em></td>
                                                        <td className="gv-row-actions">
                                                            <button type="button" onClick={() => setModal({ type: "grade", row: r })}>Edit grade</button>
                                                            <button type="button" className={has ? "has" : ""} onClick={() => setModal({ type: "comment", row: r })}>{has ? "Edit comment" : "Comment"}</button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                            {visible.length === 0 && (
                                                <tr><td colSpan="7" className="gv-empty"><strong>No students found</strong><small>No student in the records has this subject, or the search matches nobody.</small></td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </section>

            {modal && modal.type === "grade" && (
                <Modal title="Edit grade" onClose={() => setModal(null)}>
                    <GradeForm
                        row={modal.row}
                        onClose={() => setModal(null)}
                        onSave={(vals) => { saveGrade(modal.row.id, modal.row.sem, modal.row.s.code, vals); setModal(null); say("Grade saved"); }}
                        onReset={() => { resetGrade(modal.row.id, modal.row.sem, modal.row.s.code); setModal(null); say("Original grade restored"); }}
                    />
                </Modal>
            )}
            {modal && modal.type === "comment" && (
                <Modal title="Comment on student" onClose={() => setModal(null)}>
                    <CommentForm
                        row={modal.row}
                        existing={getComment(modal.row.id, modal.row.sem, modal.row.s.code, tid)}
                        onClose={() => setModal(null)}
                        onSave={(text) => { saveComment(modal.row.id, modal.row.sem, modal.row.s.code, tid, text); setModal(null); say(text.trim() ? "Comment saved" : "Comment deleted"); }}
                    />
                </Modal>
            )}
            {toast && <div className="gv-toast" role="status">{toast}</div>}
        </div>
    );
};

export default TeacherPage;
