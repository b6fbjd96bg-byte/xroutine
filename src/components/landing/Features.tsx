import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowRight, BarChart3, Bell, Brain, Calendar, Check, Coffee, Flame, PartyPopper, Quote, Share2, Shield, ShieldCheck, Timer, Trophy, Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CountUp, Reveal, SectionHead, spotlight, useInView } from "./motion";

const css = (vars: Record<string, string | number>) => vars as CSSProperties;

/* ---------- Small live visuals, one per feature ---------- */

const XPVisual = () => (
  <div className="relative flex h-full flex-col justify-end gap-3">
    <div className="flex items-end justify-between">
      <div>
        <p className="text-[13px] text-muted-foreground">Level 5</p>
        <p className="font-display text-[40px] font-semibold leading-none tracking-[-0.02em]"><CountUp to={1240} /> <span className="text-xl text-muted-foreground">XP</span></p>
      </div>
      <span className="in-pop flex h-12 w-12 items-center justify-center rounded-2xl bg-chart-yellow text-white shadow-[0_10px_24px_-10px_hsl(var(--chart-yellow))]" style={css({ "--d": "900ms" })}>
        <Zap className="h-6 w-6" />
      </span>
    </div>
    <div className="relative h-3 overflow-hidden rounded-full bg-foreground/[0.07]">
      <div className="grow-x absolute inset-0 rounded-full bg-gradient-to-r from-chart-yellow to-streak" style={css({ "--to": 0.48, "--d": "300ms" })} />
    </div>
    <p className="text-[13px] text-muted-foreground">260 XP to level 6</p>
    {["+10 XP", "+10 XP", "+50 XP"].map((t, i) => (
      <span key={i} className="float-loop absolute rounded-md bg-foreground px-1.5 py-0.5 text-[11px] font-semibold text-background" style={css({ left: `${44 + i * 14}%`, bottom: "46%", "--d": `${i * 900}ms` })}>
        {t}
      </span>
    ))}
  </div>
);

const StreakVisual = () => (
  <div className="flex h-full flex-col justify-end gap-4">
    <div className="flex items-center gap-3">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-streak/15 text-streak"><Flame className="flicker h-8 w-8" /></span>
      <p className="font-display text-[44px] font-semibold leading-none tracking-[-0.02em]"><CountUp to={13} duration={1600} /><span className="ml-2 text-lg font-medium text-muted-foreground">days</span></p>
    </div>
    <div className="flex gap-1.5">
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} className={cn("h-3 flex-1 rounded-full", i < 13 ? "lit-dot" : "bg-foreground/10")} style={css({ "--d": `${300 + i * 80}ms` })} />
      ))}
    </div>
  </div>
);

const HEAT = [3, 1, 4, 2, 4, 0, 2, 4, 3, 4, 1, 3, 4, 4, 2, 4, 3, 1, 4, 4, 3, 4, 4, 2, 3, 4, 4, 4, 1, 3, 4, 4, 4, 3, 4];
const HeatmapVisual = () => (
  <div className="grid h-full grid-cols-7 content-end gap-1.5">
    {HEAT.map((v, i) => (
      <span
        key={i}
        className="in-pop h-5 rounded-[5px]"
        style={css({ background: `hsl(var(--primary) / ${v === 0 ? 0.08 : 0.18 + v * 0.2})`, "--d": `${(Math.floor(i / 7) + (i % 7)) * 45}ms` })}
      />
    ))}
  </div>
);

const FocusVisual = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const [left, setLeft] = useState(25 * 60);
  useEffect(() => {
    if (!inView) return;
    const t = window.setInterval(() => setLeft((s) => (s <= 1 ? 25 * 60 : s - 1)), 1000);
    return () => clearInterval(t);
  }, [inView]);
  const C = 2 * Math.PI * 42;
  return (
    <div ref={ref} className="flex h-full items-center justify-center">
      <div className="relative h-32 w-32">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--foreground) / 0.08)" strokeWidth="8" />
          <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--chart-blue))" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} className="ring-run" style={css({ "--len": C })} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-semibold tabular-nums">{String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}</span>
          <span className="text-[11px] text-muted-foreground">Reading</span>
        </div>
      </div>
    </div>
  );
};

const BARS = [0.55, 0.92, 0.7, 0.62, 0.4, 0.78, 0.66];
const AnalyticsVisual = () => (
  <div className="flex h-full flex-col justify-end">
    <div className="flex h-28 items-end gap-2">
      {BARS.map((h, i) => (
        <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
          <div className={cn("grow-y w-full rounded-md", i === 1 ? "bg-chart-purple" : "bg-foreground/[0.12]")} style={css({ height: `${h * 100}%`, "--d": `${200 + i * 90}ms` })} />
          <span className="text-[10px] text-muted-foreground">{"MTWTFSS"[i]}</span>
        </div>
      ))}
    </div>
    <p className="in-pop mt-3 text-[13px] font-medium" style={css({ "--d": "1100ms" })}>Tuesday is your best day</p>
  </div>
);

const PassVisual = () => (
  <div className="flex h-full items-end justify-center gap-3">
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className={cn("in-pop bob flex h-16 w-14 items-center justify-center rounded-2xl", i === 2 ? "border border-dashed border-foreground/20 text-foreground/30" : "bg-primary/[0.12] text-primary")}
        style={css({ "--d": `${i * 150}ms`, "--dur": "5s" })}
      >
        {i === 2 ? <Check className="h-6 w-6" /> : <ShieldCheck className="h-7 w-7" />}
      </span>
    ))}
  </div>
);

const StackVisual = () => (
  <div className="flex h-full items-center gap-2">
    <span className="in-pop flex shrink-0 items-center gap-2 rounded-xl border border-foreground/10 bg-background px-3 py-2 text-[13px] font-medium"><Coffee className="h-4 w-4 text-streak" />Coffee</span>
    <span className="relative h-px flex-1 bg-foreground/15">
      <span className="travel absolute inset-0"><span className="absolute -top-[3px] left-0 h-[7px] w-[7px] rounded-full bg-primary" /></span>
    </span>
    <span className="in-pop flex shrink-0 items-center gap-2 rounded-xl bg-primary px-3 py-2 text-[13px] font-medium text-primary-foreground" style={css({ "--d": "400ms" })}><Check className="h-4 w-4" />Flashcards</span>
  </div>
);

const CONF = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  return { x: Math.round(Math.cos(a) * 80), y: Math.round(Math.sin(a) * 60), c: ["--chart-pink", "--chart-yellow", "--chart-blue", "--chart-green", "--chart-purple"][i % 5], d: (i % 4) * 120 };
});
const BadgeVisual = () => (
  <div className="relative flex h-full items-center justify-center">
    <span className="confetti-loop pointer-events-none absolute left-1/2 top-1/2">
      {CONF.map((c, i) => (
        <span key={i} className="confetti-bit" style={css({ "--x": `${c.x}px`, "--y": `${c.y}px`, "--d": `${c.d}ms`, background: `hsl(var(${c.c}))` })} />
      ))}
    </span>
    <span className="btn-shine btn-shine-auto relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-chart-yellow to-streak text-white shadow-[0_14px_30px_-12px_hsl(var(--streak))]">
      <Trophy className="h-9 w-9" />
    </span>
  </div>
);

/* ---------- Tiles ---------- */

type Tile = { icon: typeof Zap; title: string; description: string; span: string; tint: string; visual?: ReactNode };

const TILES: Tile[] = [
  { icon: Zap, title: "XP and levels", description: "Earn XP for every tick and level up as you stay consistent", span: "md:col-span-4", tint: "from-chart-yellow/[0.12]", visual: <XPVisual /> },
  { icon: Flame, title: "Streak tracking", description: "Watch the flame grow with every day you show up", span: "md:col-span-2", tint: "from-streak/[0.12]", visual: <StreakVisual /> },
  { icon: Calendar, title: "Heatmap calendar", description: "Your whole month at a glance, shaded by how much you got done", span: "md:col-span-2", tint: "from-primary/[0.10]", visual: <HeatmapVisual /> },
  { icon: Timer, title: "Focus timer", description: "A Pomodoro-style countdown for deep-work habits like reading or study", span: "md:col-span-2", tint: "from-chart-blue/[0.10]", visual: <FocusVisual /> },
  { icon: BarChart3, title: "Smart analytics", description: "Trends, best days and AI insights into your patterns", span: "md:col-span-2", tint: "from-chart-purple/[0.10]", visual: <AnalyticsVisual /> },
  { icon: Shield, title: "Life Happens pass", description: "Skip a rough day without losing your streak, up to three times a month", span: "md:col-span-2", tint: "from-primary/[0.10]", visual: <PassVisual /> },
  { icon: Brain, title: "Habit stacking", description: "Link a new habit to one you already do, like flashcards after coffee", span: "md:col-span-2", tint: "from-chart-cyan/[0.10]", visual: <StackVisual /> },
  { icon: PartyPopper, title: "Celebrations and badges", description: "Confetti for a perfect day and badges for the milestones that matter", span: "md:col-span-2", tint: "from-chart-pink/[0.10]", visual: <BadgeVisual /> },
];

const SMALL: { icon: typeof Zap; title: string; description: string; extra: ReactNode }[] = [
  {
    icon: Quote,
    title: "Daily motivation",
    description: "A fresh quote each day to start on",
    extra: <p className="caret mt-3 font-display text-[15px] text-foreground/80">Small steps, every day</p>,
  },
  {
    icon: Bell,
    title: "Smart reminders",
    description: "Personal nudges that fit around your routine",
    extra: (
      <div className="toast-loop mt-3 flex items-center gap-2 rounded-xl border border-foreground/10 bg-background px-3 py-2 text-[13px]">
        <span className="h-2 w-2 rounded-full bg-primary" />Time for Read 20 pages
      </div>
    ),
  },
  {
    icon: Share2,
    title: "Share milestones",
    description: "Share a streak or milestone with the friends keeping you honest",
    extra: (
      <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-streak/10 px-3 py-2 text-[13px] font-medium text-streak">
        <Flame className="h-4 w-4" />13-day streak<ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
      </div>
    ),
  },
];

const Features = () => (
  <section id="features" aria-label="Features" className="relative px-5 py-24 sm:px-8 sm:py-32">
    <div className="mx-auto max-w-6xl">
      <SectionHead
        eyebrow="Features"
        title="Small rewards for showing up every day"
        body="Every feature is built on habit psychology, from XP that keeps you motivated to analytics that show you your patterns."
      />

      <div className="mt-14 grid gap-4 md:grid-cols-6">
        {TILES.map(({ icon: Icon, title, description, span, tint, visual }, i) => (
          <Reveal key={title} index={i % 3} className={cn("flex", span)}>
            <div
              onPointerMove={spotlight}
              className={cn(
                "spot group flex w-full flex-col overflow-hidden rounded-3xl border border-foreground/10 bg-card bg-gradient-to-b to-transparent p-6 shadow-[var(--shadow-card)] transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_hsl(33_30%_20%/0.35)]",
                tint
              )}
            >
            <div className={cn("relative mb-6", i < 2 ? "h-40" : "h-32")}>{visual}</div>
            <div className="mt-auto flex items-start gap-3">
              <span className="wiggle-hover mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-foreground/[0.06] text-foreground/75">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </span>
              <div>
                <h3 className="text-[17px] font-semibold leading-snug">{title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{description}</p>
              </div>
            </div>
            </div>
          </Reveal>
        ))}

        {SMALL.map(({ icon: Icon, title, description, extra }, i) => (
          <Reveal key={title} index={i} className="flex md:col-span-2">
            <div
              onPointerMove={spotlight}
              className="spot group w-full rounded-3xl border border-foreground/10 bg-card p-6 shadow-[var(--shadow-card)] transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_hsl(33_30%_20%/0.35)]"
            >
            <div className="flex items-start gap-3">
              <span className={cn("mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-foreground/[0.06] text-foreground/75", title === "Smart reminders" && "wiggle-loop")}>
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <h3 className="text-[17px] font-semibold leading-snug">{title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{description}</p>
                {extra}
              </div>
            </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default Features;
