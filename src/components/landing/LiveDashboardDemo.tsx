import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Check, Flame, Trophy, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useInView } from "./motion";

/*
  Hero preview: the habit grid as it looks in the app, two weeks into a month.
  Earlier days pop in as a wave on first paint. While the card is on screen,
  today's column ticks itself habit by habit (+10 XP each, as in the app),
  a perfect day unlocks the Perfect Day badge with confetti, then it resets and plays again.
*/
const HABITS = [
  { name: "Morning walk", color: "bg-chart-pink", hsl: "var(--chart-pink)" },
  { name: "Read 20 pages", color: "bg-chart-blue", hsl: "var(--chart-blue)" },
  { name: "Meditate", color: "bg-chart-purple", hsl: "var(--chart-purple)" },
  { name: "Drink 2L water", color: "bg-chart-cyan", hsl: "var(--chart-cyan)" },
  { name: "No sugar", color: "bg-chart-yellow", hsl: "var(--chart-yellow)" },
  { name: "Journal", color: "bg-chart-green", hsl: "var(--chart-green)" },
];
const DAYS = 14;
const TODAY = DAYS - 1;
const XP_PER_TICK = 10;
const XP_BEFORE = 1180;
// How often each habit was done on each earlier day: a slightly uneven start that gets steadier
const RATES = [0.5, 0.67, 0.5, 0.83, 0.67, 0.5, 0.83, 0.83, 0.67, 1, 0.83, 1, 0.83];
const doneBefore = (h: number, d: number) => ((h * 5 + d * 3) % 6) / 6 < RATES[d];

// Confetti pieces: fixed so the server and the browser render the same thing
const CONFETTI = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2 + (i % 3) * 0.3;
  const r = 70 + ((i * 37) % 60);
  return { x: Math.round(Math.cos(a) * r), y: Math.round(Math.sin(a) * r - 30), rot: (i * 97) % 540, color: HABITS[i % HABITS.length].hsl, d: (i % 5) * 30 };
});

/** Smooth line through points (Catmull-Rom to cubic Bezier). */
const smoothPath = (pts: [number, number][]) =>
  pts.reduce((acc, [x, y], i, a) => {
    if (i === 0) return `M${x},${y}`;
    const [x0, y0] = a[i - 2] ?? a[i - 1];
    const [x1, y1] = a[i - 1];
    const [x3, y3] = a[i + 1] ?? [x, y];
    return `${acc} C${x1 + (x - x0) / 6},${y1 + (y - y0) / 6} ${x - (x3 - x1) / 6},${y - (y3 - y1) / 6} ${x},${y}`;
  }, "");

const css = (vars: Record<string, string | number>) => vars as CSSProperties;

const LiveDashboardDemo = () => {
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root);
  const [ticked, setTicked] = useState(0);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setTicked(HABITS.length); return; }
    if (!inView) return;
    const timers: number[] = [];
    const start = cycle === 0 ? 2300 : 900;
    HABITS.forEach((_, i) => timers.push(window.setTimeout(() => setTicked(i + 1), start + i * 560)));
    timers.push(window.setTimeout(() => { setTicked(0); setCycle((c) => c + 1); }, start + HABITS.length * 560 + 3800));
    return () => timers.forEach(clearTimeout);
  }, [inView, cycle]);

  // Leaving the screen part way through: start the day over next time
  useEffect(() => { if (!inView) setTicked((t) => (t === HABITS.length ? t : 0)); }, [inView]);

  const isDone = (h: number, d: number) => (d === TODAY ? h < ticked : doneBefore(h, d));
  const perDay = useMemo(
    () => Array.from({ length: DAYS }, (_, d) => HABITS.filter((_, h) => isDone(h, d)).length / HABITS.length),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ticked]
  );
  const W = 320, H = 72;
  const pts: [number, number][] = perDay.map((v, i) => [(i / (DAYS - 1)) * W, H - 6 - v * (H - 16)]);
  const line = smoothPath(pts);
  const perfect = ticked === HABITS.length;
  const streak = 12 + (ticked > 0 ? 1 : 0);
  const xp = XP_BEFORE + ticked * XP_PER_TICK;

  return (
    <div ref={root} style={css({ "--d": "0ms" })} className="relative overflow-hidden rounded-2xl border border-foreground/10 bg-card text-left shadow-[0_1px_2px_hsl(33_30%_20%/0.06),0_40px_80px_-32px_hsl(33_30%_20%/0.35)]">
      {/* Header */}
      <div className="relative flex items-start justify-between gap-4 border-b border-border px-5 pb-4 pt-5">
        <div>
          <p className="font-display text-lg font-semibold leading-tight">Daily habits</p>
          <p className="mt-1 text-[13px] text-muted-foreground">Day 14 of the month</p>
        </div>
        <div className="flex items-center gap-5 text-right">
          <div className="relative">
            <p className="text-[12px] text-muted-foreground">Today</p>
            <p key={ticked} className="pop-in font-display text-lg font-semibold tabular-nums leading-tight">{ticked}/{HABITS.length}</p>
            {perfect && (
              <span aria-hidden="true" key={`c${cycle}`} className="pointer-events-none absolute left-1/2 top-1/2">
                {CONFETTI.map((c, i) => (
                  <span
                    key={i}
                    className="confetti-bit"
                    style={css({ "--x": `${c.x}px`, "--y": `${c.y}px`, "--rot": `${c.rot}deg`, "--d": `${c.d}ms`, background: `hsl(${c.color})` })}
                  />
                ))}
              </span>
            )}
          </div>
          <div>
            <p className="text-[12px] text-muted-foreground">Streak</p>
            <p className="flex items-center justify-end gap-1 font-display text-lg font-semibold tabular-nums leading-tight">
              <Flame className="flicker h-4 w-4 text-streak" strokeWidth={2} />
              <span key={streak} className="pop-in">{streak}</span> days
            </p>
          </div>
          <div className="hidden sm:block">
            <p className="text-[12px] text-muted-foreground">XP</p>
            <p className="flex items-center justify-end gap-1 font-display text-lg font-semibold tabular-nums leading-tight">
              <Zap className="h-4 w-4 text-chart-yellow" strokeWidth={2} />
              <span key={xp} className="pop-in">{xp.toLocaleString("en-US")}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Grid: two weeks on wider screens, the last week on phones */}
      <div className="px-4 pt-4 sm:px-5">
        <div className="grid grid-cols-[104px_repeat(7,1fr)] items-end gap-1 pb-2 text-center text-[11px] tabular-nums text-muted-foreground sm:grid-cols-[112px_repeat(14,1fr)]">
          <span />
          {Array.from({ length: DAYS }, (_, d) => (
            <span key={d} className={cn("mx-auto flex h-5 w-5 items-center justify-center rounded-full", d < DAYS - 7 && "hidden sm:flex", d === TODAY && "bg-foreground font-medium text-background")}>
              {d + 1}
            </span>
          ))}
        </div>
        {HABITS.map((h, hi) => (
          <div key={h.name} className="grid grid-cols-[104px_repeat(7,1fr)] items-center gap-1 py-[3px] sm:grid-cols-[112px_repeat(14,1fr)]">
            <span className="flex min-w-0 items-center gap-2 text-[13px] text-foreground">
              <span className={cn("h-2 w-2 shrink-0 rounded-full", h.color)} />
              <span className="truncate">{h.name}</span>
            </span>
            {Array.from({ length: DAYS }, (_, d) => {
              const on = isDone(hi, d);
              const today = d === TODAY;
              return (
                <span
                  key={d}
                  className={cn(
                    "relative mx-auto flex aspect-square w-full max-w-[24px] items-center justify-center rounded-[6px] transition-[background-color,box-shadow] duration-300 ease-out sm:max-w-[22px]",
                    d < DAYS - 7 && "hidden sm:flex",
                    on ? cn(h.color, "text-white") : "bg-secondary shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.06)]",
                    today && !on && "shadow-[inset_0_0_0_1.5px_hsl(var(--foreground)/0.28)]",
                    !today && "pop-in"
                  )}
                  style={today ? undefined : css({ "--d": `${600 + d * 45 + hi * 35}ms` })}
                >
                  {on && <Check key={today ? `t${cycle}` : undefined} className={cn("h-3 w-3", today && "pop-in")} strokeWidth={3} />}
                  {today && on && (
                    <>
                      <span key={`b${cycle}`} className="burst" style={{ color: `hsl(${h.hsl})` }} />
                      <span key={`x${cycle}`} className="xp-float rounded-md bg-foreground px-1.5 py-0.5 text-[10px] font-semibold text-background">+{XP_PER_TICK} XP</span>
                    </>
                  )}
                </span>
              );
            })}
          </div>
        ))}
      </div>

      {/* Completion line */}
      <div className="mt-3 border-t border-border px-5 pb-5 pt-4">
        <div className="mb-2 flex h-5 items-center justify-between text-[12px] text-muted-foreground">
          <span>Completion, last 14 days</span>
          {perfect ? (
            <span key={`p${cycle}`} aria-live="polite" className="pop-in flex items-center gap-1.5 rounded-full bg-chart-yellow/15 px-2 py-0.5 font-medium text-foreground">
              <Trophy className="h-3.5 w-3.5 text-chart-yellow" />
              Perfect Day badge unlocked
            </span>
          ) : (
            <span className="tabular-nums">{Math.round(perDay[TODAY] * 100)}% today</span>
          )}
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-16 w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="hsl(var(--foreground))" strokeOpacity="0.06" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          ))}
          <defs>
            <linearGradient id="demo-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="hsl(var(--primary))" stopOpacity="0.22" />
              <stop offset="1" stopColor="hsl(var(--primary))" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line} L${W},${H} L0,${H} Z`} fill="url(#demo-fill)" />
          <path
            d={line}
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="2.25"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="draw-path draw-now"
            style={css({ "--len": 1400, "--d": "900ms" })}
          />
          <circle cx={pts[TODAY][0]} cy={pts[TODAY][1]} r="3.5" fill="hsl(var(--card))" stroke="hsl(var(--primary))" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </div>
  );
};

export default LiveDashboardDemo;
