import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, Flame, Trophy, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { levelOf, useDream } from "./dreamStore";
import { useScrollProgress } from "./motion";

/*
  The climb: a scroll story about showing up until a dream comes true.
  The sky turns from night to day, a hiker walks the trail only while you scroll,
  milestones light up, and the flag goes up at the summit.
*/

const css = (vars: Record<string, string | number>) => vars as CSSProperties;

// Where along the trail (0 to 1) each day is reached
const DAYS: [number, number][] = [[0, 1], [0.25, 7], [0.5, 21], [0.78, 66], [1, 100]];
const dayAt = (t: number) => {
  for (let i = 1; i < DAYS.length; i++) {
    const [t0, d0] = DAYS[i - 1];
    const [t1, d1] = DAYS[i];
    if (t <= t1) return Math.round(d0 + ((t - t0) / (t1 - t0)) * (d1 - d0));
  }
  return 100;
};
const SUMMIT_AT = 0.9; // scroll progress when the hiker reaches the top

const STAGES = [
  { kicker: "Day 1", title: "Every dream starts with one tick", body: "Nobody climbs a mountain in a day. You take the first step, and you tick it." },
  { kicker: "Day 7", title: "The first week is the hardest", body: "This is where it's easiest to quit. A streak to protect and a daily nudge keep you walking." },
  { kicker: "Day 21", title: "Then it starts to feel lighter", body: "Your XP climbs, levels unlock and your grid fills with proof that you kept going." },
  { kicker: "Day 66", title: "Soon it runs on its own", body: "In a University College London study, new habits took about 66 days to become automatic." },
  { kicker: "The summit", title: "You did what you said you would", body: "That's how dreams get built. Not in one big leap, but one small tick at a time." },
];

// Trail waypoints up the mountain, smoothed into one path
const WAYPOINTS: [number, number][] = [
  [140, 650], [350, 616], [520, 562], [405, 522], [560, 454], [700, 402], [606, 362], [742, 304], [706, 272], [820, 194], [860, 124],
];
const smooth = (pts: [number, number][]) =>
  pts.reduce((acc, [x, y], i, a) => {
    if (i === 0) return `M${x},${y}`;
    const [x0, y0] = a[i - 2] ?? a[i - 1];
    const [x1, y1] = a[i - 1];
    const [x3, y3] = a[i + 1] ?? [x, y];
    const f = (n: number) => Math.round(n * 10) / 10;
    return `${acc} C${f(x1 + (x - x0) / 6)},${f(y1 + (y - y0) / 6)} ${f(x - (x3 - x1) / 6)},${f(y - (y3 - y1) / 6)} ${x},${y}`;
  }, "");
const TRAIL = smooth(WAYPOINTS);
const MARKS = DAYS.slice(0, 4);

const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 263) % 1200,
  y: (i * 131) % 360,
  r: i % 5 === 0 ? 1.8 : 1.1,
  d: (i % 7) * 400,
}));
const SPARKS = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2;
  const r = 40 + (i % 3) * 18;
  return { x: Math.round(Math.cos(a) * r), y: Math.round(Math.sin(a) * r), c: ["#f59e0b", "#ef6f4a", "#3bb87a", "#5aa7e0", "#a678d6"][i % 5], d: (i % 6) * 160 };
});

const Journey = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const hikerRef = useRef<SVGGElement>(null);
  const dayRef = useRef<HTMLSpanElement>(null);
  const xpRef = useRef<HTMLSpanElement>(null);
  const len = useRef(0);
  const lastP = useRef(-1);
  const walkTimer = useRef(0);
  const [stage, setStage] = useState(0);
  const [reached, setReached] = useState(1);
  const [summit, setSummit] = useState(false);
  const [level, setLevel] = useState(1);
  const [marks, setMarks] = useState<{ x: number; y: number }[]>([]);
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
    setMarks(MARKS.map(([t]) => { const p = path.getPointAtLength(t * L); return { x: p.x, y: p.y }; }));
    return () => clearTimeout(walkTimer.current);
  }, []);

  const ref = useScrollProgress<HTMLElement>("sticky", (p) => {
    const path = trailRef.current;
    const L = len.current;
    const t = Math.min(1, p / SUMMIT_AT);
    if (path && L) {
      const at = path.getPointAtLength(t * L);
      const ahead = path.getPointAtLength(Math.min(L, t * L + 3));
      const behind = path.getPointAtLength(Math.max(0, t * L - 3));
      const dir = ahead.x - behind.x >= 0 ? 1 : -1;
      hikerRef.current?.setAttribute("transform", `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) scale(${dir * 1.35} 1.35)`);
      path.style.strokeDashoffset = `${L * (1 - t)}`;

      // Narrow screens: the camera follows the hiker across the landscape
      const svg = svgRef.current;
      if (svg) {
        const r = svg.getBoundingClientRect();
        const vw = Math.min(1200, (700 * r.width) / Math.max(1, r.height));
        const x = vw >= 1200 ? 0 : Math.max(0, Math.min(1200 - vw, at.x - vw * 0.42));
        // Tall screens: also pan up the mountain, keeping the hiker between the caption and the counter
        const y = vw >= 900 ? 0 : Math.max(-380, Math.min(300, at.y - 700 * 0.66));
        svg.setAttribute("viewBox", `${x.toFixed(1)} ${y.toFixed(1)} ${vw.toFixed(1)} 700`);
      }
    }
    // The hiker walks only while the page moves
    const hiker = hikerRef.current;
    if (hiker && lastP.current >= 0 && Math.abs(p - lastP.current) > 0.0002 && t < 1) {
      hiker.classList.add("walking");
      clearTimeout(walkTimer.current);
      walkTimer.current = window.setTimeout(() => hiker.classList.remove("walking"), 180);
    }
    lastP.current = p;

    const day = dayAt(t);
    if (dayRef.current) dayRef.current.textContent = String(day);
    const xp = day * 40;
    if (xpRef.current) xpRef.current.textContent = xp.toLocaleString("en-US");
    const lv = levelOf(xp).level;
    setLevel((v) => (v === lv ? v : lv));
    const s = t < 0.2 ? 0 : t < 0.45 ? 1 : t < 0.72 ? 2 : t < 0.98 ? 3 : 4;
    setStage((v) => (v === s ? v : s));
    const r = MARKS.filter(([m]) => t >= m).length;
    setReached((v) => (v === r ? v : r));
    const top = t >= 0.99;
    setSummit((v) => (v === top ? v : top));
  });

  const light = stage >= 3;

  return (
    <section ref={ref} id="journey" aria-label="The climb" className="relative h-[480vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Sky: night, sunrise, day */}
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(to bottom, #12112a 0%, #262049 45%, #5b3f6e 75%, #c98676 100%)" }} />
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(to bottom, #44508f 0%, #b9739a 42%, #f39a72 72%, #ffd49a 100%)", opacity: "clamp(0, calc(var(--p, 0) * 3.4 - 0.45), 1)" }} />
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(to bottom, #86c3e6 0%, #c9e6f2 42%, #fdf0d6 78%, #fff6e6 100%)", opacity: "clamp(0, calc(var(--p, 0) * 2.6 - 1.1), 1)" }} />

        <svg ref={svgRef} viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="j-sun-glow">
              <stop offset="0" stopColor="#ffe3a3" stopOpacity="0.9" />
              <stop offset="1" stopColor="#ffb86b" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="j-main" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#5f9c70" />
              <stop offset="1" stopColor="#386f4b" />
            </linearGradient>
          </defs>

          {/* Stars fade out as the sun comes up */}
          <g style={{ opacity: "clamp(0, calc(1 - var(--p, 0) * 3.2), 1)" }}>
            {STARS.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" className="twinkle" style={css({ "--d": `${s.d}ms` })} />
            ))}
          </g>

          {/* Sun rises behind the mountains */}
          <g style={{ transform: "translateY(calc((1 - var(--p, 0)) * 430px))" }}>
            <circle cx="1010" cy="170" r="170" fill="url(#j-sun-glow)" />
            <circle cx="1010" cy="170" r="54" fill="#ffd27a" />
          </g>

          {/* Clouds and birds in the daylight */}
          <g style={{ opacity: "clamp(0, calc(var(--p, 0) * 2.4 - 0.6), 0.9)" }}>
            <g className="drift" style={css({ "--dur": "90s" })}>
              <ellipse cx="200" cy="140" rx="70" ry="18" fill="#fff" />
              <ellipse cx="240" cy="128" rx="44" ry="20" fill="#fff" />
            </g>
            <g className="drift" style={css({ "--dur": "120s", animationDelay: "-60s" })}>
              <ellipse cx="560" cy="90" rx="90" ry="20" fill="#fff" />
              <ellipse cx="610" cy="76" rx="50" ry="22" fill="#fff" />
            </g>
          </g>
          <g className="drift" style={css({ "--dur": "40s", opacity: "clamp(0, calc(var(--p, 0) * 3 - 1.6), 1)" })}>
            {[[300, 210], [328, 222], [352, 204]].map(([x, y], i) => (
              <path key={i} d={`M${x - 8},${y - 4} Q${x - 4},${y} ${x},${y} Q${x + 4},${y} ${x + 8},${y - 4}`} fill="none" stroke="#3a3f52" strokeWidth="2" strokeLinecap="round" />
            ))}
          </g>

          {/* Far ridge, main mountain and foreground, each with a night tint that fades */}
          <path d="M0,520 L120,440 L240,476 L380,372 L520,438 L640,340 L780,408 L900,318 L1040,390 L1200,330 L1200,1000 L0,1000 Z" fill="#c3d2de" />
          <path d="M0,520 L120,440 L240,476 L380,372 L520,438 L640,340 L780,408 L900,318 L1040,390 L1200,330 L1200,1000 L0,1000 Z" fill="#1d1a3d" style={{ opacity: "calc((1 - var(--p, 0)) * 0.8)" }} />

          <path d="M0,640 C200,600 300,560 420,480 C520,410 600,330 700,250 C760,200 810,150 860,118 C900,150 960,200 1030,260 C1100,320 1160,380 1200,420 L1200,1000 L0,1000 Z" fill="url(#j-main)" />
          <path d="M860,118 L892,146 L876,143 L864,154 L850,142 L834,147 Z" fill="#f4f7f5" />
          <path d="M0,640 C200,600 300,560 420,480 C520,410 600,330 700,250 C760,200 810,150 860,118 C900,150 960,200 1030,260 C1100,320 1160,380 1200,420 L1200,1000 L0,1000 Z" fill="#17142f" style={{ opacity: "calc((1 - var(--p, 0)) * 0.7)" }} />

          {/* The path ahead, dotted, and the path walked, bright */}
          <path d={TRAIL} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 10" />
          <path ref={trailRef} d={TRAIL} fill="none" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" style={{ opacity: 0 }} />

          {/* Milestones */}
          {marks.map((m, i) => {
            const on = reached > i;
            return (
              <g key={i} transform={`translate(${m.x} ${m.y})`}>
                <circle r={on ? 9 : 7} fill={on ? "#f59e0b" : "#fff"} stroke="#fff" strokeWidth="3" className="transition-[r,fill] duration-500" />
                {on && <circle r="9" fill="none" stroke="#f59e0b" strokeWidth="2" className="spark-ring" />}
                <text
                  x={i === 3 ? 18 : 0}
                  y={i === 3 ? 5 : 32}
                  textAnchor={i === 3 ? "start" : "middle"}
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
                <circle key={i} r="3.5" fill={s.c} className="spark" style={css({ "--x": `${s.x}px`, "--y": `${s.y}px`, "--d": `${s.d}ms` })} />
              ))}
            </g>
          )}

          {/* The hiker */}
          <g ref={hikerRef} className="hiker" transform="translate(140 650) scale(1.35 1.35)">
            <ellipse cx="0" cy="0.5" rx="9" ry="2.4" fill="#000" opacity="0.22" />
            <rect className="leg leg-b" x="-3.2" y="-14" width="4" height="14" rx="2" fill="#2d2b3a" />
            <rect className="leg leg-a" x="-0.6" y="-14" width="4" height="14" rx="2" fill="#3c3a4c" />
            <g className="hiker-body">
              <rect x="-11" y="-28" width="7" height="13" rx="3" fill="#ef6f4a" />
              <rect x="-6.5" y="-29" width="12" height="17" rx="5" fill="#1c7d50" />
              <rect className="arm" x="0.5" y="-27" width="3.6" height="11" rx="1.8" fill="#16663f" />
              <line x1="4" y1="-17" x2="9" y2="0" stroke="#5c5a66" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="0" cy="-34.5" r="5.8" fill="#f1c7a1" />
              <path d="M-6,-35.5 a6,6 0 0 1 12,0 z" fill="#2d2b3a" />
              <circle cx="0" cy="-42" r="1.8" fill="#ef6f4a" />
            </g>
          </g>
        </svg>

        {/* Bottom fade into the page */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-background" style={{ opacity: "clamp(0, calc(var(--p, 0) * 3 - 1.6), 1)" }} />

        {/* Story captions */}
        <div className="pointer-events-none relative z-10 mx-auto h-full max-w-6xl px-5 pt-24 sm:px-8 sm:pt-28">
          <div className="relative max-w-md">
            {STAGES.map((s, i) => (
              <div
                key={i}
                aria-hidden={stage !== i}
                className={cn(
                  "stage-item absolute inset-x-0 top-0 rounded-3xl p-6 backdrop-blur-md transition-colors duration-700 sm:p-7",
                  stage === i && "is-active pointer-events-auto",
                  light ? "bg-white/70 text-[#1b1a17] shadow-[0_20px_50px_-24px_hsl(33_30%_20%/0.4)]" : "bg-[#12112a]/45 text-white"
                )}
              >
                <p className={cn("text-sm font-semibold", light ? "text-primary" : "text-amber-300")}>{s.kicker}</p>
                <h2 className="mt-2 font-display text-[30px] font-medium leading-[1.05] tracking-[-0.025em] sm:text-[40px]">
                  {i === 4 && state?.dream ? <>You reached <span className="text-primary">{state.dream.toLowerCase()}</span></> : s.title}
                </h2>
                <p className={cn("mt-3 text-[15px] leading-relaxed sm:text-base", light ? "text-[#1b1a17]/70" : "text-white/75")}>{s.body}</p>
                {i === 4 && (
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
            ))}
          </div>
        </div>

        {/* Game-style counter */}
        <div className="absolute inset-x-0 bottom-5 z-10 flex justify-center px-3 sm:bottom-8">
          <div className="flex items-center gap-4 whitespace-nowrap rounded-full border border-white/20 bg-[#12112a]/55 px-5 py-2.5 text-white shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)] backdrop-blur-md sm:gap-6 sm:px-6">
            <span className="flex items-center gap-1.5 text-[13px] text-white/70"><Flame className="flicker h-5 w-5 text-amber-400" /><span ref={dayRef} className="font-display text-xl font-semibold tabular-nums text-white">1</span>day streak</span>
            <span className="hidden h-5 w-px bg-white/20 sm:block" />
            <span className="flex items-center gap-1.5 text-[13px] text-white/70"><Zap className="h-4 w-4 text-amber-300" /><span ref={xpRef} className="font-display text-base font-semibold tabular-nums text-white">40</span> XP</span>
            <span className="hidden h-5 w-px bg-white/20 sm:block" />
            <span className="flex items-center gap-1.5 text-[13px] text-white/70"><Trophy className="h-4 w-4 text-amber-300" />Level <span key={level} className="pop-in font-display text-base font-semibold tabular-nums text-white">{level}</span></span>
          </div>
        </div>

        {/* Skip for the impatient */}
        <a href="#start" className="absolute bottom-6 right-5 z-10 hidden rounded-full px-3 py-1.5 text-[13px] font-medium text-white/80 transition-colors hover:text-white sm:bottom-9 sm:right-8 lg:block" style={{ opacity: "clamp(0, calc(1 - var(--p, 0) * 1.4), 1)" }}>
          Skip the climb
        </a>
      </div>
    </section>
  );
};

export default Journey;
