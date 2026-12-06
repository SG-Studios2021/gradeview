import { useEffect, useState } from "react";
import { STUDENTS } from "./students";

/* ================= TEACHERS =================
   Add or change teachers here. Photos live in public/images.
   "match" decides which student subjects belong to the teacher's class.
   NOTE: this is demo-level security (see the note in the chat): passwords sit in the
   source code and edits are saved in the browser, not on a server. */
export const TEACHERS = {
    T0001: {
        name: "Reignear Berador Magallanes",
        photo: "/images/sirmag.png",
        password: "magallanes2026",
        subjects: [
            { key: "IT105-2543C", code: "IT105", title: "Integrative Programming", section: "2543C",
              match: (s) => /IT\s*105/i.test(s.code) || /integrative/i.test(s.name) },
            { key: "DSA-2553C", code: "2553C", title: "Data Structure and Algorithm", section: "2553C",
              match: (s) => /data\s*struct/i.test(s.name) || /2553C/i.test(s.code) },
        ],
    },
    T0002: {
        name: "John Patrick Eleria",
        photo: "/images/sirpat.jpg",
        password: "eleria2026",
        subjects: [], // add his subjects here the same way as above
    },
};

/* ---------- saved data (browser storage) ---------- */
const EDITS = "gv-grade-edits";     // { studentId: { "sem|code": {att, mid, fin} } }
const NOTES = "gv-teacher-comments"; // { studentId: { "sem|code": { teacherId: {text, at} } } }
const SESSION = "gv-teacher";

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const write = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ }
    window.dispatchEvent(new Event("gv-data"));
};

/* re-render a component whenever grades or comments change (also across tabs) */
export const useDataVersion = () => {
    const [v, setV] = useState(0);
    useEffect(() => {
        const bump = () => setV((n) => n + 1);
        window.addEventListener("gv-data", bump);
        window.addEventListener("storage", bump);
        return () => { window.removeEventListener("gv-data", bump); window.removeEventListener("storage", bump); };
    }, []);
    return v;
};

/* ---------- teacher session ---------- */
export const teacherLogin = (id, password) => {
    const key = String(id).trim().toUpperCase();
    const t = TEACHERS[key];
    if (!t || t.password !== password) return null;
    try { sessionStorage.setItem(SESSION, key); } catch { /* ignore */ }
    return key;
};
export const teacherSession = () => {
    try { const id = sessionStorage.getItem(SESSION); return TEACHERS[id] ? id : null; } catch { return null; }
};
export const teacherLogout = () => { try { sessionStorage.removeItem(SESSION); } catch { /* ignore */ } };

/* ---------- grades with the teacher's edits applied ---------- */
export const effectiveGrades = (studentId) => {
    const base = (STUDENTS[studentId] && STUDENTS[studentId].grades) || {};
    const ed = read(EDITS)[studentId] || {};
    const out = {};
    for (const [sem, list] of Object.entries(base)) {
        out[sem] = list.map((s) => (ed[`${sem}|${s.code}`] ? { ...s, ...ed[`${sem}|${s.code}`], edited: true } : s));
    }
    return out;
};

export const saveGrade = (studentId, sem, code, vals) => {
    const all = read(EDITS);
    all[studentId] = { ...(all[studentId] || {}), [`${sem}|${code}`]: vals };
    write(EDITS, all);
};
export const resetGrade = (studentId, sem, code) => {
    const all = read(EDITS);
    if (all[studentId]) delete all[studentId][`${sem}|${code}`];
    write(EDITS, all);
};

/* ---------- students in a teacher's subject ---------- */
export const studentsFor = (subject) => {
    const rows = [];
    for (const [id, st] of Object.entries(STUDENTS)) {
        for (const [sem, list] of Object.entries(effectiveGrades(id))) {
            list.filter(subject.match).forEach((s) => rows.push({ id, name: st.name, photo: st.photo, sem, s }));
        }
    }
    return rows.sort((a, b) => a.name.localeCompare(b.name));
};

/* ---------- comments ---------- */
export const getComment = (studentId, sem, code, teacherId) =>
    ((read(NOTES)[studentId] || {})[`${sem}|${code}`] || {})[teacherId] || null;

export const saveComment = (studentId, sem, code, teacherId, text) => {
    const all = read(NOTES);
    const st = (all[studentId] = all[studentId] || {});
    const slot = (st[`${sem}|${code}`] = st[`${sem}|${code}`] || {});
    if (text.trim()) slot[teacherId] = { text: text.trim(), at: Date.now() };
    else delete slot[teacherId];
    write(NOTES, all);
};

/* every comment written about one student, newest first */
export const commentsFor = (studentId) => {
    const grades = effectiveGrades(studentId);
    const out = [];
    for (const [k, byTeacher] of Object.entries(read(NOTES)[studentId] || {})) {
        const [sem, code] = k.split("|");
        const subj = (grades[sem] || []).find((s) => s.code === code);
        for (const [tid, n] of Object.entries(byTeacher)) {
            const t = TEACHERS[tid];
            if (!t) continue;
            out.push({ key: `${k}|${tid}`, sem, subjectCode: code, subjectName: subj ? subj.name : "", teacherName: t.name, teacherPhoto: t.photo, text: n.text, at: n.at });
        }
    }
    return out.sort((a, b) => b.at - a.at);
};
