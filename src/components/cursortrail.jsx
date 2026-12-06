import { useEffect, useRef } from "react";

/* Wavy ribbon + glowing sparks + ripples that follow the cursor.
   The color is set in gvtheme.css (gold on dark, blue on light). It reads --accent-rgb from Gradepage.css, so it also
   switches shade in light mode. If that variable is missing, it uses blue anyway. */
const FALLBACK_BLUE = [76, 141, 255];

const readAccent = () => {
    try {
        const raw = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb");
        const parts = raw.split(",").map((n) => parseInt(n, 10));
        if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) return parts;
    } catch { /* use fallback */ }
    return FALLBACK_BLUE;
};

/* mix a color toward white, used for the bright centre of each spark */
const lighten = (rgb, amount) => rgb.map((v) => Math.round(v + (255 - v) * amount));

function startCursorTrail(cvs) {
    const ctx = cvs.getContext("2d");
    if (!ctx) return () => {};

    /* respect the "reduce motion" setting of the device */
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return () => {};

    let C = readAccent();
    let HOT = lighten(C, 0.7);
    const rgba = (a, rgb = C) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;

    let W = 0, H = 0, raf = 0, running = true, frame = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
        W = window.innerWidth;
        H = window.innerHeight;
        cvs.width = W * dpr;
        cvs.height = H * dpr;
        cvs.style.width = W + "px";
        cvs.style.height = H + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let mx = -200, my = -200, smx = -200, smy = -200, seen = false;
    const onMove = (e) => {
        mx = e.clientX;
        my = e.clientY;
        if (!seen) { smx = mx; smy = my; seen = true; } // no streak from the corner on the first move
    };
    window.addEventListener("pointermove", onMove);

    const trail = [], sparks = [], ripples = [];
    const MAX_TRAIL = 40, MAX_SPARKS = 160;
    let t = 0, lastSpawn = 0, lastRipple = 0;

    /* click or tap: a ring of sparks bursts out */
    const onDown = (e) => {
        for (let i = 0; i < 16; i++) {
            const a = (i / 16) * 6.283 + Math.random() * 0.4, sp = 1.5 + Math.random() * 2.5;
            sparks.push({
                x: e.clientX, y: e.clientY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
                life: 1, decay: 0.02 + Math.random() * 0.015, size: 1.5 + Math.random() * 2.5, phase: Math.random() * 6.283,
            });
        }
        ripples.push({ x: e.clientX, y: e.clientY, r: 4, maxR: 70, life: 1 });
        if (ripples.length > 5) ripples.shift();
    };
    window.addEventListener("pointerdown", onDown);

    function draw() {
        if (!running) return;

        /* pick up a theme change (dark / light) every half second or so */
        if (frame++ % 30 === 0) {
            C = readAccent();
            HOT = lighten(C, 0.7);
        }

        ctx.clearRect(0, 0, W, H);
        t += 0.03;
        smx += (mx - smx) * 0.12;
        smy += (my - smy) * 0.12;
        const dx = mx - smx, dy = my - smy;
        const speed = Math.hypot(dx, dy);

        if (seen) {
            trail.push({ x: smx, y: smy, t });
            if (trail.length > MAX_TRAIL) trail.shift();
        }
        /* fade the trail out when the mouse is still */
        if (speed < 0.3 && trail.length) trail.shift();

        const now = performance.now();

        /* sparks */
        if (now - lastSpawn > 30 && speed > 0.3) {
            lastSpawn = now;
            const count = Math.min(3, 1 + speed * 0.15);
            for (let i = 0; i < count; i++) {
                sparks.push({
                    x: smx + (Math.random() - 0.5) * 6,
                    y: smy + (Math.random() - 0.5) * 6,
                    vx: (Math.random() - 0.5) + dx * 0.02,
                    vy: (Math.random() - 0.5) + dy * 0.02 - 0.5,
                    life: 1,
                    decay: 0.008 + Math.random() * 0.012,
                    size: 1 + Math.random() * 2.5,
                    phase: Math.random() * 6.283,
                });
            }
        }
        if (sparks.length > MAX_SPARKS) sparks.splice(0, sparks.length - MAX_SPARKS);

        /* ripples */
        if (now - lastRipple > 180 && speed > 1) {
            lastRipple = now;
            ripples.push({ x: smx, y: smy, r: 3, maxR: 25 + speed * 2, life: 1 });
        }
        if (ripples.length > 5) ripples.shift();

        /* wavy ribbon (3 layered strokes) + soft glow */
        if (trail.length > 3) {
            ctx.save();
            for (let w = 0; w < 3; w++) {
                const amp = [4, 7, 2][w], freq = [0.15, 0.08, 0.22][w], alpha = [0.35, 0.16, 0.12][w];
                ctx.beginPath();
                for (let i = 0; i < trail.length; i++) {
                    const p = trail[i], prog = i / trail.length;
                    const wave = Math.sin(p.t * 3 + i * freq) * amp * prog;
                    let nx = 0, ny = 1;
                    if (i < trail.length - 1) {
                        const n = trail[i + 1], tx = n.x - p.x, ty = n.y - p.y, len = Math.hypot(tx, ty) || 1;
                        nx = -ty / len;
                        ny = tx / len;
                    }
                    const x = p.x + nx * wave, y = p.y + ny * wave;
                    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
                }
                ctx.strokeStyle = rgba(alpha);
                ctx.lineWidth = [3, 6, 1.5][w];
                ctx.lineCap = "round";
                ctx.lineJoin = "round";
                ctx.stroke();
            }
            const R = 45 + speed * 2;
            const g = ctx.createRadialGradient(smx, smy, 0, smx, smy, R);
            g.addColorStop(0, rgba(0.18));
            g.addColorStop(0.4, rgba(0.07));
            g.addColorStop(1, rgba(0));
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(smx, smy, R, 0, 6.283);
            ctx.fill();
            ctx.restore();
        }

        /* draw ripples */
        for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i];
            rp.r += (rp.maxR - rp.r) * 0.08;
            rp.life -= 0.025;
            if (rp.life <= 0) { ripples.splice(i, 1); continue; }
            ctx.save();
            ctx.globalAlpha = rp.life * rp.life * 0.4;
            ctx.strokeStyle = rgba(0.6);
            ctx.lineWidth = 1.5 * rp.life;
            ctx.beginPath();
            ctx.arc(rp.x, rp.y, rp.r, 0, 6.283);
            ctx.stroke();
            ctx.restore();
        }

        /* draw sparks */
        for (let i = sparks.length - 1; i >= 0; i--) {
            const p = sparks[i];
            p.x += p.vx + Math.sin(t * 4 + p.phase) * 0.3;
            p.y += p.vy + Math.cos(t * 3 + p.phase) * 0.2;
            p.vy += 0.008;
            p.vx *= 0.985;
            p.life -= p.decay;
            if (p.life <= 0) { sparks.splice(i, 1); continue; }
            const a = p.life * p.life;
            const r = p.size * (0.5 + p.life * 0.5);
            const pulse = 1 + Math.sin(t * 6 + p.phase) * 0.15;
            ctx.save();
            ctx.globalAlpha = a * 0.3;                         // glow
            ctx.fillStyle = rgba(0.5);
            ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.5 * pulse, 0, 6.283); ctx.fill();
            ctx.globalAlpha = a * 0.85;                        // core
            ctx.fillStyle = rgba(1);
            ctx.beginPath(); ctx.arc(p.x, p.y, r * pulse, 0, 6.283); ctx.fill();
            ctx.globalAlpha = a;                               // bright centre
            ctx.fillStyle = rgba(0.7, HOT);
            ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.3 * pulse, 0, 6.283); ctx.fill();
            ctx.restore();
        }

        raf = requestAnimationFrame(draw);
    }

    /* pause while the tab is hidden */
    const onVis = () => {
        cancelAnimationFrame(raf);
        if (!document.hidden && running) raf = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(draw);

    /* cleanup for React */
    return function stop() {
        running = false;
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", onDown);
        document.removeEventListener("visibilitychange", onVis);
        ctx.clearRect(0, 0, W, H);
    };
}

/* Add <CursorTrail /> once inside a page. It draws on one fixed canvas
   that ignores the mouse, so it never blocks clicks. */
export default function CursorTrail() {
    const ref = useRef(null);
    useEffect(() => startCursorTrail(ref.current), []);
    return (
        <canvas
            ref={ref}
            aria-hidden="true"
            style={{ position: "fixed", inset: 0, zIndex: 9995, pointerEvents: "none" }}
        />
    );
}