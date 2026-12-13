import { useEffect, useMemo, useState } from "react";
import { Check, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

/*
  Hero preview: the habit grid as it looks in the app, two weeks into a month.
  Days 1 to 13 are filled in; today's column starts open and ticks itself once,
  so the page shows the one thing Superoutine does: a tick a day, a streak that grows.
*/
const HABITS = [
  { name: "Morning walk", color: "bg-chart-pink" },
  { name: "Read 20 pages", color: "bg-chart-blue" },
  { name: "Meditate", color: "bg-chart-purple" },
  { name: "Drink 2L water", color: "bg-chart-cyan" },
  { name: "No sugar", color: "bg-chart-yellow" },
  { name: "Journal", color: "bg-chart-green" },
];
const DAYS = 14;
const TODAY = DAYS - 1; // zero-based column index
// How often each habit was done on each earlier day: a realistic, slightly uneven start that gets steadier
const RATES = [0.5, 0.67, 0.5, 0.83, 0.67, 0.5, 0.83, 0.83, 0.67, 1, 0.83, 1, 0.83];
const doneBefore = (h: number, d: number) => ((h * 5 + d * 3) % 6) / 6 < RATES[d];

/** Smooth line through points (Catmull-Rom to cubic Bezier). */
const smoothPath = (pts: [number, number][]) =>
  pts.reduce((acc, [x, y], i, a) => {
    if (i === 0) return `M${x},${y}`;
    const [x0, y0] = a[i - 2] ?? a[i - 1];
    const [x1, y1] = a[i - 1];
    const [x3, y3] = a[i + 1] ?? [x, y];
    return `${acc} C${x1 + (x - x0) / 6},${y1 + (y - y0) / 6} ${x - (x3 - x1) / 6},${y - (y3 - y1) / 6} ${x},${y}`;
  }, "");

const LiveDashboardDemo = () => {
  const [ticked, setTicked] = useState(0); // how many habits are ticked today

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setTicked(HABITS.length); return; }
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      n += 1;
      setTicked(n);
      if (n < HABITS.length) timer = setTimeout(step, 420);
    };
    timer = setTimeout(step, 1100);
    return () => clearTimeout(timer);
  }, []);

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

  return (
    <div className="relative overflow-hidden rounded-2xl border border-foreground/10 bg-card text-left shadow-[0_1px_2px_hsl(33_30%_20%/0.06),0_24px_48px_-24px_hsl(33_30%_20%/0.25)]">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-border px-5 pb-4 pt-5">
        <div>
          <p className="font-display text-lg font-semibold leading-tight">Daily habits</p>
          <p className="mt-1 text-[13px] text-muted-foreground">Day 14 of the month</p>
        </div>
        <div className="flex items-center gap-5 text-right">
          <div>
            <p className="text-[12px] text-muted-foreground">Today</p>
            <p className="font-display text-lg font-semibold tabular-nums leading-tight">{ticked}/{HABITS.length}</p>
          </div>
          <div>
            <p className="text-[12px] text-muted-foreground">Streak</p>
            <p className="flex items-center justify-end gap-1 font-display text-lg font-semibold tabular-nums leading-tight">
              <Flame className="h-4 w-4 text-streak" strokeWidth={2} />
              {streak} days
            </p>
          </div>
        </div>
      </div>

      {/* Grid: two weeks on wider screens, the last week on phones */}
      <div className="px-4 pt-4 sm:px-5">
        <div>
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
                return (
                  <span
                    key={d}
                    className={cn(
                      "mx-auto flex aspect-square w-full max-w-[24px] items-center justify-center rounded-[6px] transition-[background-color,box-shadow,transform] duration-300 ease-out sm:max-w-[22px]",
                      d < DAYS - 7 && "hidden sm:flex",
                      on ? cn(h.color, "text-white") : "bg-secondary shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.06)]",
                      d === TODAY && !on && "shadow-[inset_0_0_0_1.5px_hsl(var(--foreground)/0.28)]",
                      d === TODAY && on && "scale-100 animate-scale-in"
                    )}
                  >
                    {on && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Completion line */}
      <div className="mt-3 border-t border-border px-5 pb-5 pt-4">
        <div className="mb-2 flex items-baseline justify-between text-[12px] text-muted-foreground">
          <span>Completion, last 14 days</span>
          {perfect ? (
            <span aria-live="polite" className="flex animate-fade-in items-center gap-1.5 font-medium text-foreground">
              <span className="tick-cell h-3.5 w-3.5"><Check className="h-2.5 w-2.5" strokeWidth={3} /></span>
              Perfect day, +50 XP
            </span>
          ) : (
            <span className="tabular-nums">{Math.round(perDay[TODAY] * 100)}% today</span>
          )}
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-16 w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="hsl(var(--foreground))" strokeOpacity="0.06" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={`${line} L${W},${H} L0,${H} Z`} fill="hsl(var(--primary))" fillOpacity="0.08" />
          <path d={line} fill="none" stroke="hsl(var(--primary))" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>

    </div>
  );
};

export default LiveDashboardDemo;
