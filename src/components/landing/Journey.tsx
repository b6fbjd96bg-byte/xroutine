import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown, ArrowRight, Binoculars, CloudRain, Flag, Flame, Infinity as InfinityIcon, RefreshCw, Sprout, Sunrise, Tent, Trophy, Zap,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { levelOf, useDream } from "./dreamStore";
import { useScrollProgress } from "./motion";

/*
  The climb: a 100-day scroll story about showing up until a dream comes true.
  Eight chapters. The hiker leaves a tent at night, walks through a forest, a storm and a stumble,
  sees the sun come up, looks back at every tick behind them, finds the rhythm and plants a flag.
  A camera follows the hiker and pulls back at the end to show the whole mountain.
  Scroll drives everything; loops (rain, stars, fireflies) are CSS and stop with reduced motion.
*/

const css = (vars: Record<string, string | number>) => vars as CSSProperties;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
/** Interpolates through [x, y] keys, optionally eased between keys. */
const through = (keys: [number, number][], x: number, eased = false) => {
  if (x <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [x0, y0] = keys[i - 1];
    const [x1, y1] = keys[i];
    if (x <= x1) { const f = (x - x0) / (x1 - x0 || 1); return y0 + (y1 - y0) * (eased ? ease(f) : f); }
  }
  return keys[keys.length - 1][1];
};

// Scroll through the pinned section (0 to 1) to progress along the trail (0 to 1).
// Day 66 covers more trail per scroll: by then the habit runs on its own.
const SUMMIT_AT = 0.9;
const TRAIL_AT: [number, number][] = [[0, 0], [0.1, 0.07], [0.21, 0.2], [0.34, 0.36], [0.46, 0.47], [0.58, 0.6], [0.7, 0.7], [0.84, 0.94], [SUMMIT_AT, 1]];
const DAY_AT: [number, number][] = [[0, 1], [0.07, 3], [0.2, 7], [0.36, 12], [0.47, 21], [0.6, 40], [0.7, 66], [1, 100]];
// Camera zoom by trail progress: 1 shows the whole mountain. It pulls back at Day 40 to look at the path behind.
const ZOOM_AT: [number, number][] = [[0, 0.5], [0.2, 0.56], [0.36, 0.6], [0.47, 0.66], [0.56, 0.7], [0.62, 0.94], [0.67, 0.94], [0.74, 0.72], [0.93, 0.8], [1, 1]];
const STAGE_AT = [0, 0.07, 0.2, 0.36, 0.47, 0.6, 0.7, 0.995];
const STUMBLE: [number, number] = [0.385, 0.425];
const MARKS: [number, number][] = [[0.2, 7], [0.47, 21], [0.6, 40], [0.7, 66]];

const STAGES: { icon: LucideIcon; kicker: string; badge: string; title: string; body: string }[] = [
  { icon: Tent, kicker: "Day 1", badge: "First step", title: "Every dream starts with one tick", body: "It's dark and nobody's watching. You step out of the tent anyway and take the first step." },
  { icon: Sprout, kicker: "Day 3", badge: "Started small", title: "Start so small you can't say no", body: "Two pages. Ten push-ups. Five minutes. Small ticks still count, and every one earns XP." },
  { icon: CloudRain, kicker: "Day 7", badge: "Walked in the rain", title: "The first week is the hardest", body: "This is where most people quit. A streak to protect and a daily nudge keep you walking through the rain." },
  { icon: RefreshCw, kicker: "Day 12", badge: "Came back", title: "You slip. You get back up", body: "One missed day doesn't erase the climb. Your Comeback Score grows every time you return to the trail." },
  { icon: Sunrise, kicker: "Day 21", badge: "Sunrise", title: "Then the sun comes up", body: "It starts to feel lighter. Your XP climbs, levels unlock and the grid fills with proof that you kept going." },
  { icon: Binoculars, kicker: "Day 40", badge: "Looked back", title: "Look how far you've come", body: "Day by day it felt slow. From up here you can see every tick behind you, the way your analytics show it." },
  { icon: InfinityIcon, kicker: "Day 66", badge: "Autopilot", title: "Now it runs on its own", body: "In a University College London study, new habits took about 66 days to become automatic. You stop deciding and just go." },
  { icon: Flag, kicker: "Day 100", badge: "Summit", title: "You did what you said you would", body: "That's how dreams get built. Not in one leap, but one small tick at a time. Then you pick the next mountain." },
];

/* ---------- The world (1200 x 700, with room around it for the camera) ---------- */

const WAYPOINTS: [number, number][] = [
  [140, 650], [350, 616], [520, 562], [405, 522], [560, 454], [700, 402], [606, 362], [742, 304], [706, 272], [820, 194], [860, 124],
];
const smoothPath = (pts: [number, number][]) =>
  pts.reduce((acc, [x, y], i, a) => {
    if (i === 0) return `M${x},${y}`;
    const [x0, y0] = a[i - 2] ?? a[i - 1];
    const [x1, y1] = a[i - 1];
    const [x3, y3] = a[i + 1] ?? [x, y];
    const f = (n: number) => Math.round(n * 10) / 10;
    return `${acc} C${f(x1 + (x - x0) / 6)},${f(y1 + (y - y0) / 6)} ${f(x - (x3 - x1) / 6)},${f(y - (y3 - y1) / 6)} ${x},${y}`;
  }, "");
const TRAIL = smoothPath(WAYPOINTS);

const FAR = "M-400,520 L-280,446 L-150,482 L0,520 L120,440 L240,476 L380,372 L520,438 L640,340 L780,408 L900,318 L1040,390 L1200,330 L1330,404 L1470,342 L1600,420 L1600,1100 L-400,1100 Z";
const MAIN = "M-400,676 C-250,668 -110,656 0,640 C200,600 300,560 420,480 C520,410 600,330 700,250 C760,200 810,150 860,118 C900,150 960,200 1030,260 C1100,320 1160,380 1200,420 C1320,500 1460,548 1600,566 L1600,1100 L-400,1100 Z";
const SNOW = "M860,118 L892,146 L876,143 L864,154 L850,142 L834,147 Z";

// Pines: x, base y, height. All sit inside the mountain, below the tree line.
const PINES: [number, number, number][] = [
  [-330, 726, 46], [-250, 706, 36], [-170, 734, 52], [-80, 704, 40], [-10, 742, 48], [40, 716, 38], [190, 706, 42], [250, 684, 32],
  [320, 704, 48], [400, 656, 40], [470, 622, 36], [560, 604, 34], [620, 566, 40], [660, 616, 46], [760, 640, 42],
  [1110, 560, 40], [1170, 604, 46], [1250, 584, 38], [1330, 640, 44], [1420, 622, 40], [1510, 650, 46],
];
const pine = (x: number, y: number, h: number) => {
  const w = h * 0.46;
  return `M${x},${y - h} L${x + w * 0.62},${y - h * 0.55} L${x + w * 0.3},${y - h * 0.55} L${x + w},${y - h * 0.14} L${x - w},${y - h * 0.14} L${x - w * 0.3},${y - h * 0.55} L${x - w * 0.62},${y - h * 0.55} Z`;
};
const FIREFLIES = Array.from({ length: 16 }, (_, i) => ({ x: -300 + ((i * 97) % 820), y: 600 + ((i * 53) % 130), d: (i % 8) * 420 }));
const LOW_CLOUDS = [[-260, 700, 150], [-20, 724, 120], [220, 716, 170], [470, 740, 140], [760, 720, 160], [1040, 690, 150], [1320, 712, 170]];

// Sky (screen space, 1200 x 700, centered so phones still see the sun and moon)
const STARS = Array.from({ length: 70 }, (_, i) => ({ x: (i * 263) % 1200, y: (i * 131) % 430, r: i % 6 === 0 ? 1.9 : 1.1, d: (i % 9) * 360 }));
const SPARKS = Array.from({ length: 30 }, (_, i) => {
  const a = (i / 30) * Math.PI * 2;
  const r = 36 + (i % 3) * 22 + (i % 2) * 10;
  return { x: Math.round(Math.cos(a) * r), y: Math.round(Math.sin(a) * r), c: ["#f59e0b", "#ef6f4a", "#3bb87a", "#5aa7e0", "#a678d6"][i % 5], d: (i % 6) * 150 };
});

type Pt = { x: number; y: number };

const Journey = () => {
  const boxRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const farRef = useRef<SVGGElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const hikerRef = useRef<SVGGElement>(null);
  const dayRef = useRef<HTMLSpanElement>(null);
  const xpRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const len = useRef(0);
  const lastP = useRef(-1);
  const walkTimer = useRef(0);
  const [stage, setStage] = useState(0);
  const [reached, setReached] = useState(0);
  const [summit, setSummit] = useState(false);
  const [level, setLevel] = useState(1);
  const [geo, setGeo] = useState<{ marks: Pt[]; dots: Pt[]; rock: Pt } | null>(null);
  const { state } = useDream();
  const dream = state?.dream || "Your dream";

  // Measure the trail once in the browser
  useEffect(() => {
    const path = trailRef.current;
    if (!path) return;
    const L = path.getTotalLength();
    len.current = L;
    path.style.strokeDasharray = `${L} ${L}`;
    path.style.strokeDashoffset = `${L}`;
    path.style.opacity = "1";
    const at = (t: number) => { const p = path.getPointAtLength(t * L); return { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 }; };
    setGeo({ marks: MARKS.map(([t]) => at(t)), dots: Array.from({ length: 100 }, (_, i) => at(i / 99)), rock: at((STUMBLE[0] + STUMBLE[1]) / 2) });
    return () => clearTimeout(walkTimer.current);
  }, []);

  const ref = useScrollProgress<HTMLElement>("sticky", (p) => {
    const t = through(TRAIL_AT, p);
    boxRef.current?.style.setProperty("--t", t.toFixed(4));
    const path = trailRef.current;
    const L = len.current;
    if (path && L) {
      const at = path.getPointAtLength(t * L);
      const ahead = path.getPointAtLength(Math.min(L, t * L + 3));
      const behind = path.getPointAtLength(Math.max(0, t * L - 3));
      const dir = ahead.x - behind.x >= 0 ? 1 : -1;
      const fall = Math.sin(Math.PI * clamp((t - STUMBLE[0]) / (STUMBLE[1] - STUMBLE[0])));
      hikerRef.current?.setAttribute("transform", `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) scale(${dir * 1.35} 1.35) rotate(${(-78 * fall).toFixed(1)})`);
      path.style.strokeDashoffset = `${L * (1 - t)}`;

      // Camera: follows the hiker, pulls back at Day 40 and shows the whole mountain at the top
      const svg = svgRef.current;
      if (svg) {
        const r = svg.getBoundingClientRect();
        const aspect = r.width / Math.max(1, r.height);
        const wide = aspect >= 1.1;
        const z0 = through(ZOOM_AT, t, true) * (1 + 0.14 * clamp((p - SUMMIT_AT) / (1 - SUMMIT_AT)));
        const z = wide ? z0 : 0.78 + (z0 - 0.5) * 0.44; // phones zoom less, the view is already narrow
        let vh = 700 * z;
        let vw = vh * aspect;
        if (vw > 2000) { vw = 2000; vh = vw / aspect; }
        let x = at.x - vw * (wide ? 0.6 : 0.5);
        let y = at.y - vh * (wide ? 0.6 : 0.66);
        const o = ease((t - 0.93) / 0.07);
        x += (860 - vw * (wide ? 0.64 : 0.5) - x) * o;
        y += (124 - vh * (wide ? 0.3 : 0.74) - y) * o;
        x = clamp(x, -400, 1600 - vw);
        y = clamp(y, -460, 1100 - vh);
        svg.setAttribute("viewBox", `${x.toFixed(1)} ${y.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
        // The far ridge moves at half speed, so the landscape has depth
        farRef.current?.setAttribute("transform", `translate(${(x * 0.45).toFixed(1)} ${(y * 0.4).toFixed(1)})`);
      }
    }

    const s = STAGE_AT.filter((v) => t >= v).length - 1;
    // The hiker walks only while the page moves, faster once the habit is automatic
    const hiker = hikerRef.current;
    if (hiker) {
      hiker.classList.toggle("fast", s === 6);
      if (lastP.current >= 0 && Math.abs(p - lastP.current) > 0.0002 && t < 1) {
        hiker.classList.add("walking");
        clearTimeout(walkTimer.current);
        walkTimer.current = window.setTimeout(() => hiker.classList.remove("walking"), 180);
      }
    }
    lastP.current = p;

    const day = Math.round(through(DAY_AT, t));
    if (dayRef.current) dayRef.current.textContent = String(day);
    const xp = day * 40;
    if (xpRef.current) xpRef.current.textContent = xp.toLocaleString("en-US");
    if (barRef.current) barRef.current.style.transform = `scaleX(${(day / 100).toFixed(3)})`;
    const lv = levelOf(xp).level;
    setLevel((v) => (v === lv ? v : lv));
    setStage((v) => (v === s ? v : s));
    const r = MARKS.filter(([m]) => t >= m).length;
    setReached((v) => (v === r ? v : r));
    const top = t >= 0.995;
    setSummit((v) => (v === top ? v : top));
  });

  const light = stage >= 4;

  return (
    <section ref={ref} id="journey" aria-label="The climb" className="relative h-[800vh]">
      <div ref={boxRef} className="sticky top-0 h-[100svh] overflow-hidden" style={css({ "--t": 0 })}>
        {/* Sky: night, storm, sunrise, day */}
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(to bottom, #0f0e26 0%, #232048 48%, #4f3a68 78%, #a86f72 100%)" }} />
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(to bottom, #1a2030 0%, #343d52 50%, #556079 100%)", opacity: "clamp(0, min((var(--t) - 0.16) * 10, (0.44 - var(--t)) * 10), 0.9)" }} />
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(to bottom, #44508f 0%, #b9739a 42%, #f39a72 72%, #ffd49a 100%)", opacity: "clamp(0, (var(--t) - 0.4) * 7, 1)" }} />
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(to bottom, #86c3e6 0%, #c9e6f2 42%, #fdf0d6 78%, #fff6e6 100%)", opacity: "clamp(0, (var(--t) - 0.55) * 5, 1)" }} />

        {/* Sky objects stay with the screen: stars, moon, sun, clouds, birds */}
        <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="j-sun-glow">
              <stop offset="0" stopColor="#ffe3a3" stopOpacity="0.9" />
              <stop offset="1" stopColor="#ffb86b" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="j-moon-glow">
              <stop offset="0" stopColor="#e8e6ff" stopOpacity="0.45" />
              <stop offset="1" stopColor="#e8e6ff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g style={{ opacity: "clamp(0, 1 - var(--t) * 2.3, 1)" }}>
            {STARS.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" className="twinkle" style={css({ "--d": `${s.d}ms` })} />
            ))}
          </g>
          <g style={{ transform: "translateY(calc(clamp(0, var(--t) * 1.9, 1) * 560px))", opacity: "clamp(0, 1 - var(--t) * 1.6, 1)" }}>
            <circle cx="660" cy="96" r="90" fill="url(#j-moon-glow)" />
            <circle cx="660" cy="96" r="30" fill="#f1eedc" />
            <circle cx="671" cy="89" r="26" fill="#1c1a40" opacity="0.92" />
          </g>
          <g style={{ transform: "translateY(calc((1 - clamp(0, (var(--t) - 0.4) * 2.6, 1)) * 600px))" }}>
            <circle cx="760" cy="160" r="190" fill="url(#j-sun-glow)" />
            <circle cx="760" cy="160" r="56" fill="#ffd27a" />
          </g>
          <g style={{ opacity: "clamp(0, (var(--t) - 0.5) * 4, 0.9)" }}>
            <g className="drift" style={css({ "--dur": "90s" })}>
              <ellipse cx="200" cy="150" rx="70" ry="18" fill="#fff" />
              <ellipse cx="240" cy="138" rx="44" ry="20" fill="#fff" />
            </g>
            <g className="drift" style={css({ "--dur": "120s", animationDelay: "-60s" })}>
              <ellipse cx="560" cy="90" rx="90" ry="20" fill="#fff" />
              <ellipse cx="610" cy="76" rx="50" ry="22" fill="#fff" />
            </g>
          </g>
          <g className="drift" style={css({ "--dur": "40s", opacity: "clamp(0, (var(--t) - 0.5) * 5, 1)" })}>
            {[[300, 230], [328, 242], [352, 224], [380, 250]].map(([x, y], i) => (
              <path key={i} d={`M${x - 8},${y - 4} Q${x - 4},${y} ${x},${y} Q${x + 4},${y} ${x + 8},${y - 4}`} fill="none" stroke="#3a3f52" strokeWidth="2" strokeLinecap="round" className="bird" style={css({ "--d": `${i * 120}ms` })} />
            ))}
          </g>
        </svg>

        {/* The world: the camera moves over it */}
        <svg ref={svgRef} viewBox="-260 420 640 373" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="j-main" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#5f9c70" />
              <stop offset="0.6" stopColor="#3f7a52" />
              <stop offset="1" stopColor="#2f6142" />
            </linearGradient>
            <radialGradient id="j-lantern">
              <stop offset="0" stopColor="#ffd27a" stopOpacity="0.85" />
              <stop offset="1" stopColor="#ffb86b" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="j-beam" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#fff3c4" stopOpacity="0.75" />
              <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Far ridge, with a night tint that fades */}
          <g ref={farRef}>
            <path d={FAR} fill="#c3d2de" />
            <path d={FAR} fill="#1d1a3d" style={{ opacity: "clamp(0, (0.62 - var(--t)) * 5, 0.82)" }} />
          </g>

          {/* Main mountain, forest and night tint */}
          <path d={MAIN} fill="url(#j-main)" />
          <path d={SNOW} fill="#f4f7f5" />
          <g fill="#2a5a3c">
            {PINES.map(([x, y, h], i) => (
              <g key={i}>
                <path d={pine(x, y, h)} />
                <rect x={x - 2} y={y - h * 0.16} width="4" height={h * 0.18} fill="#4a3a2c" />
              </g>
            ))}
          </g>
          <path d={MAIN} fill="#15122d" style={{ opacity: "clamp(0, (0.58 - var(--t)) * 4, 0.72)" }} />
          <path d={MAIN} fill="#1e2433" style={{ opacity: "clamp(0, min((var(--t) - 0.16) * 10, (0.44 - var(--t)) * 10) * 0.3, 0.3)" }} />

          {/* Fireflies in the night forest */}
          <g style={{ opacity: "clamp(0, 1 - var(--t) * 4, 1)" }}>
            {FIREFLIES.map((f, i) => (
              <circle key={i} cx={f.x} cy={f.y} r="2.2" fill="#ffe27a" className="firefly" style={css({ "--d": `${f.d}ms` })} />
            ))}
          </g>

          {/* Tent and lantern at the start */}
          <g transform="translate(78 652)">
            <ellipse cx="0" cy="2" rx="40" ry="5" fill="#000" opacity="0.2" />
            <path d="M-34,0 L0,-40 L34,0 Z" fill="#ef6f4a" />
            <path d="M0,-40 L34,0 L18,0 Z" fill="#c9553a" />
            <path d="M-9,0 L0,-24 L9,0 Z" fill="#3a2a2a" />
            <g style={{ opacity: "clamp(0, 1 - var(--t) * 3, 1)" }}>
              <circle cx="44" cy="-6" r="34" fill="url(#j-lantern)" className="lantern" />
              <rect x="41" y="-12" width="6" height="9" rx="2" fill="#ffd27a" />
            </g>
          </g>

          {/* Clouds below the hiker once they are high up */}
          <g style={{ opacity: "clamp(0, (var(--t) - 0.55) * 4, 0.92)" }}>
            {LOW_CLOUDS.map(([x, y, w], i) => (
              <g key={i} className="cloud-sway" style={css({ "--d": `${i * -1.7}s` })}>
                <ellipse cx={x} cy={y} rx={w} ry={w * 0.2} fill="#fff" />
                <ellipse cx={x + w * 0.3} cy={y - w * 0.12} rx={w * 0.45} ry={w * 0.2} fill="#fff" />
                <ellipse cx={x - w * 0.35} cy={y - w * 0.06} rx={w * 0.35} ry={w * 0.16} fill="#fff" />
              </g>
            ))}
          </g>

          {/* The path ahead and the path walked */}
          <path d={TRAIL} fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 9" />
          <path ref={trailRef} d={TRAIL} fill="none" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" className="trail-walked" style={{ opacity: 0 }} />
          {/* One dot per step: they light up behind the hiker */}
          {geo?.dots.map((d, i) => (
            <g key={i} transform={`translate(${d.x} ${d.y})`}>
              <circle r="2.2" fill="#fff" opacity="0.5" />
              <circle r="3.4" fill="#ffd27a" stroke="#fff" strokeWidth="1" style={{ opacity: `clamp(0, var(--t) * 99 - ${i - 1}, 1)` }} />
            </g>
          ))}

          {/* The rock that trips the hiker, and the comeback */}
          {geo && (
            <g transform={`translate(${geo.rock.x} ${geo.rock.y})`}>
              <path d="M2,2 C2,-8 10,-12 18,-10 C26,-8 28,-2 26,3 Z" fill="#7b7f8a" />
              <path d="M8,-6 C12,-9 18,-9 21,-6" fill="none" stroke="#a3a8b3" strokeWidth="1.6" strokeLinecap="round" />
              <g className={cn("comeback", stage === 3 && "on")}>
                <text x="10" y="-74" textAnchor="middle" fontSize="15" fontWeight="600" fill="#ffffff" stroke="#1d1a3d" strokeWidth="4" strokeOpacity="0.6" paintOrder="stroke" style={{ fontFamily: "Figtree, sans-serif" }}>
                  Comeback +1
                </text>
              </g>
            </g>
          )}

          {/* Milestones */}
          {geo?.marks.map((m, i) => {
            const on = reached > i;
            const right = i >= 2;
            return (
              <g key={i} transform={`translate(${m.x} ${m.y})`}>
                <circle r={on ? 9 : 7} fill={on ? "#f59e0b" : "#fff"} stroke="#fff" strokeWidth="3" className="transition-[r,fill] duration-500" />
                {on && <circle r="9" fill="none" stroke="#f59e0b" strokeWidth="2" className="spark-ring" />}
                {on && <text y="-18" textAnchor="middle" fontSize="12" fontWeight="600" fill="#f59e0b" stroke="#fff" strokeWidth="3" paintOrder="stroke" className="xp-pop" style={{ fontFamily: "Figtree, sans-serif" }}>+50 XP</text>}
                <text
                  x={right ? 18 : 0}
                  y={right ? 5 : 32}
                  textAnchor={right ? "start" : "middle"}
                  fontSize="15"
                  fontWeight="600"
                  fill={on ? "#1b1a17" : "#ffffff"}
                  stroke={on ? "#fff" : "#1d1a3d"}
                  strokeWidth="3"
                  strokeOpacity={on ? 0.9 : 0.5}
                  paintOrder="stroke"
                  style={{ fontFamily: "Figtree, sans-serif" }}
                >
                  Day {MARKS[i][1]}
                </text>
              </g>
            );
          })}

          {/* Summit: the flag goes up with fireworks and the visitor's dream */}
          <g className="flag-rise" style={{ transform: summit ? "translateY(0)" : "translateY(40px)", opacity: summit ? 1 : 0 }}>
            <line x1="860" y1="120" x2="860" y2="58" stroke="#3a3f52" strokeWidth="3" strokeLinecap="round" />
            <path d="M861,59 Q884,62 906,70 Q884,76 861,82 Z" fill="#ef6f4a" className="flag-wave" />
            <text x="880" y="40" textAnchor="middle" fontSize="18" fontWeight="600" fill="#1b1a17" stroke="#fff" strokeWidth="6" paintOrder="stroke" style={{ fontFamily: "Bricolage Grotesque, Figtree, sans-serif" }}>
              {dream}
            </text>
          </g>
          {summit && (
            <g transform="translate(860 70)">
              {SPARKS.map((s, i) => (
                <circle key={i} r={i % 3 === 0 ? 4 : 3} fill={s.c} className="spark" style={css({ "--x": `${s.x}px`, "--y": `${s.y}px`, "--d": `${s.d}ms` })} />
              ))}
            </g>
          )}

          {/* The hiker */}
          <g ref={hikerRef} className={cn("hiker", summit && "cheer")} transform="translate(140 650) scale(1.35 1.35)">
            {/* Headlamp beam while it's dark */}
            <path d="M4,-36 L64,-56 L64,-14 Z" fill="url(#j-beam)" style={{ opacity: "clamp(0, 1.15 - var(--t) * 2.3, 0.85)" }} />
            {/* Speed lines once it runs on its own */}
            <g className="speed-lines" style={{ opacity: stage === 6 ? 1 : 0 }}>
              <path d="M-16,-30 h-14 M-18,-22 h-20 M-16,-14 h-12" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
            </g>
            <ellipse cx="0" cy="0.5" rx="9" ry="2.4" fill="#000" opacity="0.22" />
            <rect className="leg leg-b" x="-3.2" y="-14" width="4" height="14" rx="2" fill="#2d2b3a" />
            <rect className="leg leg-a" x="-0.6" y="-14" width="4" height="14" rx="2" fill="#3c3a4c" />
            <g className="hiker-body">
              <rect className="arm arm-b" x="-5" y="-27" width="3.4" height="11" rx="1.7" fill="#125a36" />
              <rect x="-11" y="-28" width="7" height="13" rx="3" fill="#ef6f4a" />
              <rect x="-6.5" y="-29" width="12" height="17" rx="5" fill="#1c7d50" />
              <rect className="arm arm-a" x="0.5" y="-27" width="3.6" height="11" rx="1.8" fill="#16663f" />
              <line className="pole" x1="4" y1="-17" x2="9" y2="0" stroke="#5c5a66" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M-5,-30 Q-12,-29 -15,-24" fill="none" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" className="scarf" />
              <circle cx="0" cy="-34.5" r="5.8" fill="#f1c7a1" />
              <path d="M-6,-35.5 a6,6 0 0 1 12,0 z" fill="#2d2b3a" />
              <circle cx="0" cy="-42" r="1.8" fill="#ef6f4a" />
              <circle cx="5.4" cy="-36" r="1.3" fill="#fff3c4" style={{ opacity: "clamp(0, 1.15 - var(--t) * 2.3, 1)" }} />
            </g>
          </g>
        </svg>

        {/* Storm: rain, a cloud bank and lightning during the first week */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ opacity: "clamp(0, min((var(--t) - 0.17) * 12, (0.42 - var(--t)) * 12), 1)" }}>
          <div className="rain absolute inset-0" />
          <div className="rain rain-near absolute inset-0" />
          <div className="lightning absolute inset-0" />
          <svg viewBox="0 0 1200 200" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 top-0 h-[34%] w-full">
            <g className="cloud-sway" fill="#2a3142">
              <ellipse cx="120" cy="30" rx="220" ry="70" />
              <ellipse cx="420" cy="10" rx="260" ry="80" />
              <ellipse cx="760" cy="36" rx="240" ry="70" />
              <ellipse cx="1080" cy="14" rx="260" ry="80" />
            </g>
            <g className="cloud-sway" fill="#3a4357" style={css({ "--d": "-3s" })}>
              <ellipse cx="260" cy="70" rx="180" ry="44" />
              <ellipse cx="620" cy="74" rx="200" ry="40" />
              <ellipse cx="960" cy="66" rx="190" ry="44" />
            </g>
          </svg>
        </div>

        {/* Bottom fade into the page */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-background" style={{ opacity: "clamp(0, (var(--t) - 0.6) * 3, 1)" }} />

        {/* Story captions */}
        <div className="pointer-events-none relative z-10 mx-auto h-full max-w-6xl px-5 pt-24 sm:px-8 sm:pt-28">
          <div className="relative max-w-md">
            {STAGES.map((s, i) => {
              const Icon = s.icon;
              return (
                <div
                  key={i}
                  aria-hidden={stage !== i}
                  className={cn(
                    "stage-item absolute inset-x-0 top-0 rounded-3xl p-6 backdrop-blur-md transition-colors duration-700 sm:p-7",
                    stage === i && "is-active pointer-events-auto",
                    light ? "bg-white/75 text-[#1b1a17] shadow-[0_20px_50px_-24px_hsl(33_30%_20%/0.4)]" : "bg-[#12112a]/50 text-white"
                  )}
                >
                  <p className={cn("flex items-center gap-2 text-sm font-semibold", light ? "text-primary" : "text-amber-300")}>
                    <Icon className="h-4 w-4" />
                    {s.kicker}
                    <span className={cn("ml-auto font-normal tabular-nums", light ? "text-[#1b1a17]/45" : "text-white/45")}>{i + 1} of {STAGES.length}</span>
                  </p>
                  <h2 className="mt-2 font-display text-[30px] font-medium leading-[1.05] tracking-[-0.025em] sm:text-[40px]">
                    {i === 7 && state?.dream ? <>You reached <span className="text-primary">{state.dream.toLowerCase()}</span></> : s.title}
                  </h2>
                  <p className={cn("mt-3 text-[15px] leading-relaxed sm:text-base", light ? "text-[#1b1a17]/70" : "text-white/75")}>{s.body}</p>
                  {i === 7 && (
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Button asChild className="btn-shine btn-shine-auto group rounded-full px-5">
                        <Link to="/signup">Start your climb<ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" /></Link>
                      </Button>
                      <Button asChild variant="outline" className="rounded-full px-5">
                        <a href="#start">Try it here first<ArrowDown /></a>
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Badges earned along the way */}
        <ol aria-label="Badges" className="absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-2.5 lg:flex">
          {STAGES.map((s, i) => {
            const Icon = s.icon;
            const got = stage >= i;
            return (
              <li key={i} className="relative flex items-center justify-end gap-2">
                <span className={cn("whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium transition-opacity duration-500", stage === i ? "opacity-100" : "opacity-0", light ? "bg-white/80 text-[#1b1a17]" : "bg-[#12112a]/60 text-white")}>
                  {s.badge}
                </span>
                <span
                  key={got ? "on" : "off"}
                  className={cn(
                    "relative grid h-9 w-9 place-items-center rounded-full border transition-colors duration-500",
                    got ? "pop-in border-transparent bg-amber-400 text-[#1b1a17]" : light ? "border-[#1b1a17]/15 bg-white/40 text-[#1b1a17]/35" : "border-white/20 bg-white/5 text-white/35"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {got && <span className="burst text-amber-300" />}
                </span>
              </li>
            );
          })}
        </ol>

        {/* Game-style counter */}
        <div className="absolute inset-x-0 bottom-5 z-10 flex justify-center px-3 sm:bottom-8">
          <div className="relative flex items-center gap-4 overflow-hidden whitespace-nowrap rounded-full border border-white/20 bg-[#12112a]/55 px-5 py-2.5 text-white shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)] backdrop-blur-md sm:gap-6 sm:px-6">
            <span className="flex items-center gap-1.5 text-[13px] text-white/70"><Flame className="flicker h-5 w-5 text-amber-400" />Day<span ref={dayRef} className="font-display text-xl font-semibold tabular-nums text-white">1</span><span className="hidden sm:inline">of 100</span></span>
            <span className="hidden h-5 w-px bg-white/20 sm:block" />
            <span className="flex items-center gap-1.5 text-[13px] text-white/70"><Zap className="h-4 w-4 text-amber-300" /><span ref={xpRef} className="font-display text-base font-semibold tabular-nums text-white">40</span> XP</span>
            <span className="hidden h-5 w-px bg-white/20 sm:block" />
            <span className="flex items-center gap-1.5 text-[13px] text-white/70"><Trophy className="h-4 w-4 text-amber-300" />Level <span key={level} className="pop-in font-display text-base font-semibold tabular-nums text-white">{level}</span></span>
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
              <span ref={barRef} className="block h-full origin-left bg-amber-400 transition-transform duration-200" style={{ transform: "scaleX(0.01)" }} />
            </span>
          </div>
        </div>

        {/* Skip for the impatient */}
        <a href="#start" className="absolute bottom-6 right-5 z-10 hidden rounded-full px-3 py-1.5 text-[13px] font-medium text-white/80 transition-colors hover:text-white sm:bottom-9 sm:right-8 lg:block" style={{ opacity: "clamp(0, 1 - var(--t) * 3, 1)" }}>
          Skip the climb
        </a>
      </div>
    </section>
  );
};

export default Journey;
