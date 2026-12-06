import { useEffect, useState } from "react";

/* Office details for St. John Paul II College of Davao. Edit here if anything changes. */
const INFO = {
    address: "Ecoland Drive (corner Quimpo Boulevard), Matina, Davao City, 8000 Davao del Sur",
    phone: "+63 82 297 8755",
    emails: ["info@sjp2cd.edu.ph", "admission@sjp2cd.edu.ph"],
    lines: [
        ["Tele/Fax & Accounting", "(082) 299-3375"],
        ["Registrar & College of Nursing", "(082) 297-2033"],
        ["IT Department", "(082) 299-3378"],
        ["School Director", "(082) 297-5586"],
    ],
};
/* open hours, 24h clock in minutes. day: 0 = Sunday */
const HOURS = [
    { days: "Monday to Friday", from: 9 * 60, to: 16.5 * 60, set: [1, 2, 3, 4, 5], label: "9:00 AM – 4:30 PM" },
    { days: "Saturday", from: 9 * 60, to: 12 * 60, set: [6], label: "9:00 AM – 12:00 PM" },
    { days: "Sunday", set: [0], label: "Closed" },
];

/* current day and minutes in Davao (Asia/Manila), whatever the visitor's time zone */
const manilaNow = () => {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    const get = (t) => p.find((x) => x.type === t).value;
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    return { day, mins: (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10) };
};

const CopyBtn = ({ text }) => {
    const [done, setDone] = useState(false);
    const copy = async () => {
        try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1600); } catch { /* clipboard blocked */ }
    };
    return (
        <button type="button" className="gv-copy" onClick={copy} aria-label={`Copy ${text}`}>
            {done ? "Copied" : "Copy"}
        </button>
    );
};

const ContactSection = () => {
    const [now, setNow] = useState(manilaNow);
    useEffect(() => {
        const id = setInterval(() => setNow(manilaNow()), 30000);
        return () => clearInterval(id);
    }, []);

    const today = HOURS.find((h) => h.set.includes(now.day));
    const open = today.from !== undefined && now.mins >= today.from && now.mins < today.to;
    const mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("St. John Paul II College of Davao, Ecoland Drive, Matina, Davao City");

    return (
        <section className="gv-section gv-contact" id="contact">
            <div className="gv-heading">
                <p>05 — CONTACT</p>
                <h2>
                    Questions about
                    <br />
                    your grades?
                </h2>
            </div>

            <div className={`gv-open-badge ${open ? "on" : "off"}`} role="status">
                <i aria-hidden="true" />
                {open ? `Offices are open now · closes ${today.label.split("– ")[1]}` : "Offices are closed right now · see hours below"}
            </div>

            <div className="gv-contact-grid">
                <div className="gv-feature gv-contact-card">
                    <h3>Visit us</h3>
                    <p>{INFO.address}</p>
                    <a className="gv-contact-link" href={mapsUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>
                </div>

                <div className="gv-feature gv-contact-card">
                    <h3>Call</h3>
                    <p><a href={`tel:${INFO.phone.replace(/\s/g, "")}`}>{INFO.phone}</a> <small>Main and admissions</small></p>
                    <ul className="gv-lines">
                        {INFO.lines.map(([who, num]) => (
                            <li key={who}><span>{who}</span><a href={`tel:${num.replace(/[^\d+]/g, "")}`}>{num}</a></li>
                        ))}
                    </ul>
                </div>

                <div className="gv-feature gv-contact-card">
                    <h3>Email</h3>
                    {INFO.emails.map((m) => (
                        <p className="gv-mail" key={m}>
                            <a href={`mailto:${m}`}>{m}</a>
                            <CopyBtn text={m} />
                        </p>
                    ))}
                    <small>Include your student ID and full name so the registrar can find your record.</small>
                </div>

                <div className="gv-feature gv-contact-card">
                    <h3>Office hours</h3>
                    <ul className="gv-lines gv-hours">
                        {HOURS.map((h) => (
                            <li key={h.days} className={h.set.includes(now.day) ? "today" : ""}>
                                <span>{h.days}</span><b>{h.label}</b>
                            </li>
                        ))}
                    </ul>
                    <small>Times shown in Davao City time.</small>
                </div>
            </div>
        </section>
    );
};

export default ContactSection;
