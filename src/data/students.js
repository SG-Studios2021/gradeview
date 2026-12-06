/* ---------- SAMPLE DATA (replace with real data later) ---------- */
/* Every student takes the same subjects, but each has their own scores. */
export const SUBJECTS = {
    "1st Semester": [
        ["IT101", "Introduction to Computing", 3],
        ["CC102", "Computer Programming 1", 3],
        ["MATH101", "Discrete Mathematics", 3],
        ["NSTP1", "National Service Training", 3],
        ["GE101", "Mathematics in the Modern World", 3],
    ],
    "2nd Semester": [
        ["CC103", "Computer Programming 2", 3],
        ["CC104", "Data Structures and Algorithms", 3],
        ["IT105", "Web Systems and Technologies", 3],
        ["PE102", "Physical Education 2", 2],
        ["GE104", "Understanding the Self", 3],
    ],
};

/* scores are [attendance, midterm, final], in the same order as SUBJECTS */
const makeGrades = (scores) =>
    Object.fromEntries(
        Object.entries(SUBJECTS).map(([sem, list]) => [
            sem,
            list.map(([code, name, units], i) => ({
                code, name, units,
                att: scores[sem][i][0], mid: scores[sem][i][1], fin: scores[sem][i][2],
            })),
        ])
    );

export const STUDENTS = {
    /* 1 failed subject (GE101) */
    "20241779": {
        photo: "/images/cris.png",
        name: "Cris Lourence Vale",
        grades: makeGrades({
            "1st Semester": [[98, 90, 92], [95, 88, 91], [90, 82, 85], [100, 94, 96], [80, 68, 66]],
            "2nd Semester": [[96, 91, 93], [94, 86, 89], [100, 95, 97], [92, 82, 84], [85, 80, 82]],
        }),
    },
    /* 3 failed subjects (IT101, MATH101, CC104) */
    "20241930": {
        photo: "/images/nilrex.png",
        name: "Nilrex Urquiza",
        grades: makeGrades({
            "1st Semester": [[88, 72, 74], [84, 76, 79], [75, 65, 68], [95, 88, 90], [86, 78, 80]],
            "2nd Semester": [[82, 74, 77], [78, 66, 69], [90, 82, 85], [88, 80, 82], [84, 77, 79]],
        }),
    },
    /* 2 failed subjects (CC102, GE104) */
    "20242008": {
        photo: "/images/edrian.png",
        name: "Edrian Caburnay",
        grades: makeGrades({
            "1st Semester": [[92, 85, 88], [85, 70, 72], [88, 79, 81], [98, 90, 93], [84, 80, 82]],
            "2nd Semester": [[90, 83, 85], [80, 76, 78], [93, 86, 88], [85, 78, 80], [78, 68, 70]],
        }),
    },
    /* 1 failed subject (CC104) */
    "20230525": {
        photo: "/images/neil.png",
        name: "Niel Bryan Nana",
        grades: makeGrades({
            "1st Semester": [[90, 82, 85], [88, 80, 83], [85, 78, 80], [96, 88, 90], [92, 84, 86]],
            "2nd Semester": [[86, 79, 81], [82, 72, 74], [95, 88, 90], [90, 80, 83], [88, 81, 84]],
        }),
    },
};

/* Demo only. A real system checks a hashed password on the server. */
export const DEMO_PASSWORD = "12345678";

/* Saved email is remembered in this browser (design demo, nothing is really sent) */
export const loadAccount = (id) => {
    try { return JSON.parse(localStorage.getItem(`gv-account-${id}`)) || {}; } catch { return {}; }
};
export const storeAccount = (id, data) => {
    try { localStorage.setItem(`gv-account-${id}`, JSON.stringify(data)); } catch { /* storage unavailable */ }
};

/* Sample computation only. Confirm your school's grading policy. */
export const average = (s) => Math.round((s.att * 0.1 + s.mid * 0.4 + s.fin * 0.5) * 10) / 10;
export const points = (avg) => (avg >= 90 ? 4.0 : avg >= 85 ? 3.5 : avg >= 80 ? 3.0 : avg >= 75 ? 2.0 : 0);
export const passed = (s) => average(s) >= 75;

export const gpaOf = (list) => {
    const units = list.reduce((a, s) => a + s.units, 0);
    if (!units) return 0;
    return list.reduce((a, s) => a + points(average(s)) * s.units, 0) / units;
};