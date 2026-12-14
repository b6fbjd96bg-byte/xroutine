import { useEffect, useState } from "react";
import {
  BarChart3, Bell, BookOpen, CalendarCheck, Check, Dumbbell, Flame, ListChecks, MessageCircle, PenLine, Sprout, Sunrise, Timer, Trophy, Zap,
} from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { PLANS } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { Card, Chip, Line, Tick, css, shown, useSteps, type SceneProps } from "./kit";

const BOUNCE = "cubic-bezier(0.34, 1.56, 0.64, 1)";

/* ---------- Pricing: three plans deal out, the yearly one gets stamped ---------- */

const PRICE_CARDS = [
  { label: "Monthly", price: `$${PLANS.monthly.price}`, per: "per month", x: -80, y: 8, r: -8, at: 1 },
  { label: "Lifetime", price: `$${PLANS.lifetime.price}`, per: "once, forever", x: 80, y: 8, r: 8, at: 2 },
  { label: "Yearly", price: `$${PLANS.yearly.price}`, per: "per year, $3.25 a month", x: 0, y: -4, r: 0, at: 3, best: true },
];

export function PricingScene({ on }: SceneProps) {
  const step = useSteps(4, [420, 420, 420, 650], 3600, on);
  return (
    <>
      {[[10, 66, 0], [84, 62, 1.4], [20, 16, 2.4], [76, 14, 0.7], [50, 88, 3]].map(([x, y, d], i) => (
        <span key={i} className="sc-coin absolute grid h-7 w-7 place-items-center rounded-full border-2 border-white/70 bg-chart-yellow text-[11px] font-bold text-white" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }}>$</span>
      ))}
      {PRICE_CARDS.map((c) => {
        const vis = step >= c.at;
        return (
          <div
            key={c.label}
            className="absolute left-1/2 top-1/2 w-[38%] transition-[opacity,transform] duration-700"
            style={{
              transitionTimingFunction: BOUNCE,
              opacity: vis ? 1 : 0,
              transform: `translate(-50%, -50%) translate(${c.x}%, ${vis ? c.y : c.y + 30}%) rotate(${vis ? c.r : 0}deg)`,
            }}
          >
            <Card className={cn("relative p-3 sm:p-4", c.best && "border-primary/50 ring-1 ring-primary/25")}>
              {c.best && <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold text-primary-foreground">Best value</span>}
              <p className="text-[11px] text-muted-foreground sm:text-xs">{c.label}</p>
              <p className="mt-0.5 font-display text-[22px] font-semibold tabular-nums leading-tight sm:text-[30px]">{c.price}</p>
              <p className="truncate text-[10px] text-muted-foreground sm:text-[11px]">{c.per}</p>
              <div className="mt-2.5 space-y-1.5 sm:mt-3">
                {["82%", "64%", "74%"].map((w, i) => (
                  <div key={i} className="flex items-center gap-1.5"><Tick size="sm" /><Line w={w} /></div>
                ))}
              </div>
              <div className={cn("mt-3 h-6 rounded-lg", c.best ? "bg-primary" : "bg-secondary")} />
            </Card>
          </div>
        );
      })}
      <div
        className="absolute left-[60%] top-[12%] grid h-[17%] w-auto place-items-center rounded-full border-2 border-dashed border-streak bg-card/90 px-2 text-center font-display text-[11px] font-semibold leading-tight text-streak transition-[opacity,transform] duration-500 aspect-square sm:text-[13px]"
        style={{ transitionTimingFunction: BOUNCE, opacity: step >= 4 ? 1 : 0, transform: step >= 4 ? "rotate(-14deg) scale(1)" : "rotate(-30deg) scale(1.8)" }}
      >
        Save<br />35%
      </div>
    </>
  );
}

/* ---------- Features: everything orbiting the app ---------- */

const INNER = [
  { icon: CalendarCheck, label: "Habit grid", a: -90 },
  { icon: Flame, label: "Streaks", a: 0, tone: "text-streak" },
  { icon: Zap, label: "XP and levels", a: 90, tone: "text-chart-yellow" },
  { icon: MessageCircle, label: "AI Coach", a: 180 },
];
const OUTER = [
  { icon: Sunrise, label: "Routines", a: -54 },
  { icon: ListChecks, label: "To-do", a: 18 },
  { icon: BarChart3, label: "Analytics", a: 90, tone: "text-chart-blue" },
  { icon: Timer, label: "Focus timer", a: 162 },
  { icon: BookOpen, label: "Journal", a: 234, tone: "text-chart-purple" },
];

const Orbit = ({ items, r, dur, reverse }: { items: typeof INNER; r: number; dur: number; reverse?: boolean }) => (
  <div className="sc-spin absolute inset-0" style={css({ "--dur": `${dur}s`, animationDirection: reverse ? "reverse" : "normal" })}>
    {items.map(({ icon: Icon, label, a, tone }) => {
      const rad = (a * Math.PI) / 180;
      return (
        <div key={label} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + r * Math.cos(rad)}%`, top: `${50 + r * Math.sin(rad)}%` }}>
          <div className="sc-spin" style={css({ "--dur": `${dur}s`, animationDirection: reverse ? "normal" : "reverse" })}>
            <Chip className="py-1.5"><Icon className={cn("h-3.5 w-3.5 text-primary", tone)} />{label}</Chip>
          </div>
        </div>
      );
    })}
  </div>
);

export function FeaturesScene() {
  return (
    <div className="absolute left-1/2 top-1/2 aspect-square h-[94%] -translate-x-1/2 -translate-y-1/2">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <circle cx="50" cy="50" r="30" fill="none" className="stroke-foreground/15" strokeWidth="0.4" strokeDasharray="1 2" />
        <circle cx="50" cy="50" r="45" fill="none" className="stroke-foreground/10" strokeWidth="0.4" strokeDasharray="1 2" />
      </svg>
      <div className="absolute left-1/2 top-1/2 grid h-[22%] w-[22%] -translate-x-1/2 -translate-y-1/2 place-items-center">
        <span className="sc-ripple absolute inset-0 rounded-[28%] border border-primary/40" />
        <span className="sc-ripple absolute inset-0 rounded-[28%] border border-primary/40" style={{ animationDelay: "1.5s" }} />
        <Card className="relative grid h-full w-full place-items-center rounded-[28%]"><LogoMark className="h-[52%] w-[52%]" /></Card>
      </div>
      <Orbit items={INNER} r={30} dur={46} />
      <Orbit items={OUTER} r={45} dur={70} reverse />
    </div>
  );
}

/* ---------- AI Coach: a short, specific conversation ---------- */

export function CoachScene({ on }: SceneProps) {
  const step = useSteps(5, [700, 1000, 1500, 1100, 900], 3000, on);
  return (
    <div className="absolute inset-0 grid place-items-center p-[6%]">
      <Card className="relative flex h-full w-full max-w-[380px] flex-col overflow-hidden">
        <div className="flex items-center gap-2 border-b border-border px-3.5 py-2.5">
          <span className="relative grid h-7 w-7 place-items-center rounded-full bg-primary/10 text-primary">
            <MessageCircle className="h-4 w-4" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-primary" />
          </span>
          <div className="leading-tight"><p className="text-[13px] font-semibold">AI Coach</p><p className="text-[10px] text-muted-foreground">Knows your habits and tasks</p></div>
          <span className="ml-auto flex items-center gap-1 text-[11px] text-muted-foreground"><Flame className="h-3.5 w-3.5 text-streak" />12 days</span>
        </div>
        <div className="flex flex-1 flex-col justify-end gap-2 overflow-hidden px-3 pb-3 text-[12px] leading-snug sm:text-[13px]">
          {step >= 1 && <div className="sc-in ml-auto max-w-[82%] rounded-2xl rounded-br-md bg-primary px-3 py-2 text-primary-foreground">Why do I keep skipping my evening run?</div>}
          {step === 2 && (
            <div className="sc-in flex w-14 items-center justify-center gap-1 rounded-2xl rounded-bl-md bg-secondary px-3 py-3">
              {[0, 1, 2].map((i) => <span key={i} className="sc-dot h-1.5 w-1.5 rounded-full bg-foreground/40" style={{ animationDelay: `${i * 150}ms` }} />)}
            </div>
          )}
          {step >= 3 && <div className="sc-in max-w-[88%] rounded-2xl rounded-bl-md bg-secondary px-3 py-2">You ran on 4 of your last 5 mornings and 0 evenings. Want to move the run to 7:00 am?</div>}
          {step >= 4 && (
            <div className="sc-in flex gap-1.5">
              <span className={cn("rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors duration-300", step >= 5 ? "border-transparent bg-primary text-primary-foreground" : "border-primary/40 text-primary")}>Move it to 7:00</span>
              <span className="rounded-full border border-border px-2.5 py-1 text-[11px] text-muted-foreground">Not now</span>
            </div>
          )}
        </div>
        <div className={cn(shown(step >= 5, "-translate-y-3 opacity-0"), "absolute inset-x-3 top-[52px] flex items-center gap-2 rounded-xl bg-foreground px-3 py-2 text-[11px] text-background")}>
          <Check className="h-3.5 w-3.5" strokeWidth={3} />Run moved to 7:00 am
        </div>
      </Card>
    </div>
  );
}

/* ---------- Claude: plug in, read the day, save a plan ---------- */

const PLAN = [
  { time: "07:00", text: "Gym, 45 minutes", tag: "habit" },
  { time: "09:00", text: "Deep work: report draft", tag: "high" },
  { time: "18:30", text: "Evening walk with Sam", tag: "habit" },
  { time: "21:30", text: "Read 20 pages", tag: "habit" },
];

export function ClaudeScene({ on }: SceneProps) {
  const step = useSteps(7, [900, 900, 600, 600, 600, 600, 800], 3200, on);
  const linked = step >= 1;
  return (
    <>
      <div className="absolute inset-x-[7%] top-[8%] flex items-center">
        <div className="flex flex-col items-center gap-1.5">
          <Card className="grid h-14 w-14 place-items-center rounded-2xl sm:h-16 sm:w-16"><LogoMark className="h-8 w-8" /></Card>
          <span className="text-[11px] font-medium text-muted-foreground">Superoutine</span>
        </div>
        <div className="relative mx-2 -mt-5 h-8 flex-1">
          <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-foreground/15" />
          <span className={cn("absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-primary transition-[width] duration-700", linked ? "w-full" : "w-1/2")} />
          {/* socket and plug meet in the middle */}
          <span className="absolute left-1/2 top-1/2 h-5 w-3 -translate-x-full -translate-y-1/2 rounded-l-md bg-foreground/80" />
          <span className="absolute left-1/2 top-1/2 flex -translate-y-1/2 items-center transition-transform duration-500" style={{ transform: `translate(${linked ? 0 : 26}px, -50%)`, transitionTimingFunction: BOUNCE }}>
            <span className="flex flex-col gap-1"><span className="h-[3px] w-2 rounded bg-foreground/70" /><span className="h-[3px] w-2 rounded bg-foreground/70" /></span>
            <span className="h-5 w-4 rounded-r-md bg-foreground/80" />
          </span>
          {linked && <span key={step === 1 ? "a" : "b"} className="burst left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full text-primary" style={{ inset: "auto" }} />}
          {linked && [0, 1, 2].map((i) => (
            <span key={i} className="travel absolute inset-x-0 top-1/2 -translate-y-1/2" style={{ animationDelay: `${i * 0.8}s` }}>
              <span className="block h-2 w-2 -translate-y-1/2 rounded-full bg-primary" />
            </span>
          ))}
          <span className={cn(shown(step >= 2), "absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-1.5 py-0.5 font-mono text-[10px] text-background")}>get_today</span>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <Card className="grid h-14 w-14 place-items-center rounded-2xl sm:h-16 sm:w-16"><span className="grid h-8 w-8 place-items-center rounded-full bg-foreground font-display text-base font-semibold text-background">C</span></Card>
          <span className="text-[11px] font-medium text-muted-foreground">Claude</span>
        </div>
      </div>
      <Card className="absolute inset-x-[7%] bottom-[7%] top-[40%] flex flex-col p-3 sm:p-4">
        <p className="flex items-center gap-1.5 text-[12px] font-semibold"><Sunrise className="h-3.5 w-3.5 text-primary" />Your plan for today</p>
        <div className="mt-2 flex flex-1 flex-col justify-start gap-1.5">
          {PLAN.map((p, i) => (
            <div key={p.time} className={cn(shown(step >= 3 + i, "translate-x-3 opacity-0"), "flex items-center gap-2 rounded-lg bg-secondary/70 px-2.5 py-1.5 text-[12px]")}>
              <span className="font-mono text-[11px] text-muted-foreground">{p.time}</span>
              <span className="truncate">{p.text}</span>
              <span className={cn("ml-auto rounded-full px-1.5 text-[10px]", p.tag === "high" ? "bg-streak/15 text-streak" : "bg-primary/10 text-primary")}>{p.tag}</span>
            </div>
          ))}
        </div>
        <Chip className={cn(shown(step >= 7), "absolute -top-3 right-3 border-primary/30 text-primary")}><Check className="h-3 w-3" strokeWidth={3} />4 tasks added to today</Chip>
      </Card>
    </>
  );
}

/* ---------- About: a seed becomes a tree, one tick at a time ---------- */

const LEAVES: [number, number, number][] = [[238, 1, 1], [238, -1, 1], [204, 1, 2], [196, -1, 2], [166, 1, 3], [158, -1, 3]];
const FRUITS: [number, number][] = [[170, 82], [228, 74], [198, 52], [150, 104], [246, 106]];
const DAYS_GROW = ["Day 1", "Day 7", "Day 21", "Day 66", "Day 100"];

export function AboutScene({ on }: SceneProps) {
  const step = useSteps(4, 950, 3200, on);
  const stem = [170, 128, 76, 0, 0][step];
  return (
    <>
      <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full">
        <g className="transition-transform [transition-duration:1400ms] ease-out" style={{ transform: `translateY(${step >= 4 ? 0 : 130}px)` }}>
          <circle cx="330" cy="70" r="46" className="fill-chart-yellow/15" />
          <circle cx="330" cy="70" r="24" className="fill-chart-yellow" />
        </g>
        <path d="M0,270 Q200,238 400,270 L400,320 L0,320 Z" className="fill-primary/15" />
        <path d="M0,284 Q200,256 400,284 L400,320 L0,320 Z" className="fill-primary/20" />
        <ellipse cx="200" cy="262" rx="9" ry="6" className="fill-[#8a5a3c]" />
        <path d="M200,262 C200,230 196,200 200,170 C204,140 200,120 200,96" fill="none" className="stroke-primary transition-[stroke-dashoffset] duration-700 ease-out" strokeWidth="6" strokeLinecap="round" strokeDasharray="170" style={{ strokeDashoffset: stem }} />
        {LEAVES.map(([y, side, at], i) => (
          <g key={i} transform={`translate(${side > 0 ? 201 : 199} ${y}) scale(${side} 1)`}>
            <path d="M0,0 C10,-16 32,-18 44,-6 C32,8 12,8 0,0 Z" className="fill-chart-green transition-transform duration-500" style={{ transformBox: "fill-box", transformOrigin: "0 50%", transform: `scale(${step >= at ? 1 : 0})`, transitionTimingFunction: BOUNCE, transitionDelay: `${(i % 2) * 120}ms` }} />
          </g>
        ))}
        <g className="transition-transform duration-700" style={{ transformBox: "fill-box", transformOrigin: "50% 100%", transform: `scale(${step >= 4 ? 1 : 0})`, transitionTimingFunction: BOUNCE }}>
          <circle cx="200" cy="86" r="58" className="fill-chart-green" />
          <circle cx="160" cy="104" r="36" className="fill-primary" opacity="0.85" />
          <circle cx="242" cy="100" r="38" className="fill-primary" opacity="0.8" />
          {FRUITS.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r="9" className="fill-card" />
              <path d="M-4,0 L-1,3 L4,-3" fill="none" className="stroke-primary" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ))}
        </g>
      </svg>
      <Chip className="absolute left-[6%] top-[7%]"><Sprout className="h-3.5 w-3.5 text-primary" /><span key={step} className="pop-in tabular-nums">{DAYS_GROW[step]}</span></Chip>
    </>
  );
}

/* ---------- FAQ: question marks turn into answers ---------- */

const QS = [
  { q: "Is there a free trial?", a: "Yes. 21 days with every feature." },
  { q: "Can I cancel anytime?", a: "Yes, right from Settings." },
  { q: "Does it work on my phone?", a: "Yes, in any browser. Nothing to install." },
];

export function FaqScene({ on }: SceneProps) {
  const step = useSteps(3, 1300, 3200, on);
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-2.5 px-[8%]">
      {QS.map((x, i) => {
        const done = step > i;
        return (
          <Card key={x.q} className="flex items-start gap-3 p-3" style={{ marginLeft: `${i * 5}%`, marginRight: `${(2 - i) * 5}%` }}>
            <span className="relative h-7 w-7 shrink-0 [perspective:300px]">
              <span className="absolute inset-0 transition-transform duration-700 [transform-style:preserve-3d]" style={{ transform: `rotateY(${done ? 180 : 0}deg)` }}>
                <span className="absolute inset-0 grid place-items-center rounded-full bg-chart-purple/15 font-display text-sm font-semibold text-chart-purple [backface-visibility:hidden]">?</span>
                <span className="absolute inset-0 grid place-items-center rounded-full bg-primary text-primary-foreground [backface-visibility:hidden] [transform:rotateY(180deg)]"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold leading-snug">{x.q}</p>
              <div className={cn("grid transition-[grid-template-rows,opacity] duration-500", done ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                <p className="overflow-hidden text-[12px] leading-snug text-muted-foreground">{x.a}</p>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/* ---------- Blog: a notebook that writes itself ---------- */

const NOTE_LINES = ["90%", "76%", "86%", "58%", "82%", "70%", "88%", "46%"];
const TODO = ["Read one page", "Shoes on, out the door", "One sentence journal", "Never miss twice"];
const RULED = "repeating-linear-gradient(to bottom, transparent 0 21px, hsl(var(--foreground) / 0.06) 21px 22px)";

export function BlogScene({ on }: SceneProps) {
  const step = useSteps(13, [200, 200, 200, 200, 200, 200, 200, 420, 500, 500, 500, 500, 600], 2600, on);
  const pen = Math.min(step, 7);
  return (
    <div className="absolute inset-[13%_7%] [perspective:1200px]">
      <div className="absolute inset-0 grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_40px_-22px_hsl(33_30%_20%/0.45)] [transform:rotateX(8deg)]">
        <span className="absolute inset-y-0 left-1/2 z-10 w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-foreground/[0.07] to-transparent" />
        <div className="relative px-4 pb-4 pt-5 sm:px-5" style={{ backgroundImage: RULED, backgroundPositionY: "12px" }}>
          <span className="absolute inset-y-0 left-3 w-px bg-chart-pink/40 sm:left-4" />
          <span className="block h-2.5 w-2/3 rounded-full bg-primary/60" />
          <div className="mt-[13px] space-y-[16px]">
            {NOTE_LINES.map((w, i) => <Line key={i} w={w} on={step > i} />)}
          </div>
          <PenLine
            className={cn("sc-wiggle absolute h-5 w-5 text-foreground/70 transition-[top,left,opacity] duration-200", step >= 8 ? "opacity-0" : "opacity-100")}
            style={{ top: `${52 + pen * 22}px`, left: NOTE_LINES[Math.max(0, pen - 1)] }}
          />
        </div>
        <div className="relative space-y-2.5 px-4 pb-4 pt-5 sm:px-5" style={{ backgroundImage: RULED, backgroundPositionY: "12px" }}>
          <p className="font-display text-[13px] font-semibold">Today</p>
          {TODO.map((t, i) => (
            <div key={t} className="flex items-center gap-2 text-[11px] sm:text-[12px]">
              <Tick size="sm" on={step >= 8 + i} />
              <span className={cn("truncate transition-colors", step >= 8 + i && "text-muted-foreground line-through decoration-foreground/30")}>{t}</span>
            </div>
          ))}
          <div className="flex items-center gap-1 pt-2">
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className={cn("h-3.5 flex-1 rounded-[4px] transition-colors duration-300", i < 5 || (i === 5 && step >= 12) ? "bg-primary" : "bg-secondary")} />
            ))}
          </div>
          <p className="flex items-center gap-1 text-[11px] text-muted-foreground"><Flame className="h-3 w-3 text-streak" />{step >= 12 ? 6 : 5} days in a row</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Habit loop: cue, tiny habit, tick, reward, again ---------- */

const LOOP = [
  { icon: Bell, label: "Cue", x: 50, y: 15 },
  { icon: Sprout, label: "Tiny habit", x: 80, y: 50 },
  { icon: Check, label: "Tick it", x: 50, y: 85 },
  { icon: Zap, label: "+10 XP", x: 20, y: 50 },
];

export function HabitLoopScene({ on }: SceneProps) {
  const [day, setDay] = useState(23);
  useEffect(() => {
    if (!on) return;
    const id = window.setInterval(() => setDay((d) => (d >= 66 ? 23 : d + 1)), 6000);
    return () => clearInterval(id);
  }, [on]);
  return (
    <>
      <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full">
        <circle cx="200" cy="160" r="112" fill="none" className="stroke-foreground/10" strokeWidth="10" />
        <circle cx="200" cy="160" r="112" fill="none" className="sc-loop-arc stroke-primary" strokeWidth="10" strokeLinecap="round" strokeDasharray="704" transform="rotate(-90 200 160)" />
        <g className="sc-spin" style={css({ "--dur": "6s", transformOrigin: "200px 160px" })}>
          <circle cx="200" cy="48" r="9" className="fill-primary stroke-card" strokeWidth="3" />
        </g>
      </svg>
      {LOOP.map(({ icon: Icon, label, x, y }, i) => (
        <div key={label} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
          <span className="sc-node inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-card px-3 py-1.5 text-[12px] font-medium shadow-[0_8px_20px_-14px_hsl(33_30%_20%/0.6)]" style={{ animationDelay: `${i * 1.5}s` }}>
            <Icon className="h-3.5 w-3.5" />{label}
          </span>
        </div>
      ))}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
        <p key={day} className="pop-in font-display text-[30px] font-semibold tabular-nums leading-none sm:text-[38px]">Day {day}</p>
        <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">Never miss twice</p>
      </div>
    </>
  );
}

/* ---------- Habit stacking: new habits land on one you already do ---------- */

const STACK = [
  { t: "Pour your coffee", s: "You already do this", c: "" },
  { t: "Write one sentence", s: "2 minutes", c: "bg-chart-purple" },
  { t: "10 push-ups", s: "1 minute", c: "bg-chart-pink" },
  { t: "Plan the day", s: "3 minutes", c: "bg-chart-blue" },
];

export function StackingScene({ on }: SceneProps) {
  const step = useSteps(4, [800, 800, 800, 700], 3000, on);
  return (
    <>
      <div className="absolute inset-x-[16%] bottom-[8%] flex flex-col-reverse gap-[1.6cqh]">
        {STACK.map((b, i) => {
          const vis = i === 0 || step >= i;
          return (
            <div key={b.t} className="relative">
              {i > 0 && <span className={cn("absolute inset-0 rounded-2xl border border-dashed border-foreground/20 transition-opacity duration-300", vis ? "opacity-0" : "opacity-100")} />}
              <div className="transition-[opacity,transform] [transition-duration:650ms]" style={{ transitionTimingFunction: BOUNCE, opacity: vis ? 1 : 0, transform: vis ? "none" : "translateY(-160%)" }}>
              <Card className={cn("flex items-center gap-3 px-3 py-[2.4cqh]", i === 0 && "border-dashed bg-secondary/60 shadow-none")}>
                <span className={cn("h-7 w-1.5 rounded-full", b.c || "bg-foreground/20")} />
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-[13px] font-semibold">{b.t}</p>
                  <p className="text-[11px] text-muted-foreground">{b.s}</p>
                </div>
                {i > 0 && <Tick className="ml-auto" on={step >= 4} />}
              </Card>
              </div>
            </div>
          );
        })}
      </div>
      <p className={cn(shown(step < 4, "-translate-y-1 opacity-0"), "absolute inset-x-[8%] top-[8%] text-center text-[12px] leading-snug text-muted-foreground sm:text-[13px]")}>
        After I <span className="font-semibold text-foreground">pour my coffee</span>, I will <span className="font-semibold text-chart-purple">write one sentence</span>
      </p>
      <Chip className={cn(shown(step >= 4), "absolute left-1/2 top-[7%] -translate-x-1/2 border-primary/30 text-primary")}><Zap className="h-3.5 w-3.5" />+30 XP, stack done</Chip>
    </>
  );
}

/* ---------- Best trackers: a checklist that earns a trophy ---------- */

const CRITERIA = ["Quick daily check-in", "Streaks and rewards", "Works on every device", "Help when you slip", "Honest pricing"];
const CONFETTI = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  return { x: `${Math.round(Math.cos(a) * 70)}px`, y: `${Math.round(Math.sin(a) * 60)}px`, rot: `${(i % 2 ? 1 : -1) * (200 + i * 20)}deg`, c: ["bg-chart-yellow", "bg-chart-pink", "bg-primary", "bg-chart-blue", "bg-chart-purple"][i % 5], d: (i % 4) * 60 };
});

export function TrophyScene({ on }: SceneProps) {
  const step = useSteps(6, [520, 520, 520, 520, 520, 600], 3000, on);
  const done = Math.min(step, 5);
  const won = step >= 6;
  return (
    <>
      <Card className="absolute left-[7%] top-1/2 w-[56%] -translate-y-1/2 p-4">
        <p className="flex items-center gap-1.5 text-[13px] font-semibold"><ListChecks className="h-4 w-4 text-primary" />What to look for</p>
        <div className="mt-3 space-y-2.5">
          {CRITERIA.map((c, i) => (
            <div key={c} className="flex items-center gap-2 text-[12px]"><Tick size="sm" on={step > i} /><span className={cn("truncate transition-colors duration-300", step > i ? "text-foreground" : "text-muted-foreground")}>{c}</span></div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2.5 border-t border-border pt-3">
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/10">
            <span className="block h-full origin-left rounded-full bg-primary transition-transform duration-500 ease-out" style={{ transform: `scaleX(${done / 5})` }} />
          </span>
          <span className="text-[11px] font-medium tabular-nums text-muted-foreground">{done} of 5</span>
        </div>
      </Card>
      <div className="absolute right-[7%] top-1/2 grid h-[34%] aspect-square -translate-y-[66%] place-items-center">
        <div
          className={cn("grid h-full w-full place-items-center rounded-full transition-[transform,background-color] duration-500", won ? "bg-chart-yellow/15" : "bg-foreground/5")}
          style={{ transitionTimingFunction: BOUNCE, transform: `scale(${won ? 1 : 0.84})` }}
        >
          <Trophy className={cn("h-1/2 w-1/2 transition-colors duration-500", won ? "text-chart-yellow" : "text-foreground/20")} strokeWidth={1.6} />
        </div>
        {won && CONFETTI.map((b, i) => <span key={i} className={cn("confetti-bit", b.c)} style={css({ "--x": b.x, "--y": b.y, "--rot": b.rot, "--d": `${b.d}ms` })} />)}
      </div>
      <Chip className={cn(shown(won), "absolute right-[6%] top-[68%] w-[29%] justify-center")}>Your best fit</Chip>
    </>
  );
}

/* ---------- Compare: weighing two apps, fairly ---------- */

const WEIGHS = ["Price", "Platforms", "AI coach", "Gamification", "Routines"];

export function CompareScene({ on, label = "Other app" }: SceneProps) {
  const step = useSteps(5, 650, 3000, on);
  return (
    <>
      <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full">
        <path d="M200,92 L200,238" className="stroke-foreground/70" strokeWidth="6" strokeLinecap="round" />
        <path d="M168,244 L232,244" className="stroke-foreground/70" strokeWidth="8" strokeLinecap="round" />
        <g className="sc-rock" style={{ transformOrigin: "200px 92px" }}>
          <path d="M74,92 L326,92" className="stroke-foreground/80" strokeWidth="6" strokeLinecap="round" />
          {[{ x: 82, name: "Superoutine", c: "fill-primary" }, { x: 318, name: label, c: "fill-chart-blue" }].map((p) => (
            <g key={p.name} className="sc-rock-rev" style={{ transformOrigin: `${p.x}px 92px` }}>
              <path d={`M${p.x},92 L${p.x - 40},170 M${p.x},92 L${p.x + 40},170`} className="stroke-foreground/30" strokeWidth="2" />
              <path d={`M${p.x - 52},170 Q${p.x},204 ${p.x + 52},170 Z`} className={p.c} />
              <text x={p.x} y="226" textAnchor="middle" fontSize="15" fontWeight="600" className="fill-foreground" style={{ fontFamily: "Figtree, sans-serif" }}>{p.name}</text>
            </g>
          ))}
          <circle cx="200" cy="92" r="9" className="fill-card stroke-foreground/80" strokeWidth="4" />
        </g>
      </svg>
      <div className="absolute inset-x-[6%] bottom-[7%] flex flex-wrap justify-center gap-1.5">
        {WEIGHS.map((w, i) => <Chip key={w} className={shown(step > i, "scale-75 opacity-0")}>{w}</Chip>)}
      </div>
    </>
  );
}

/* ---------- ADHD: scattered dots settle into ticks ---------- */

const DOTS = Array.from({ length: 12 }, (_, i) => ({
  col: i % 6, row: Math.floor(i / 6),
  dx: [-26, 18, -8, 30, -20, 12, 24, -30, 8, -14, 28, -4][i], dy: [-18, 22, -26, 10, 26, -22, -12, 18, 24, -20, 14, 28][i],
  c: ["bg-chart-pink", "bg-chart-purple", "bg-chart-blue", "bg-chart-yellow", "bg-chart-green", "bg-chart-cyan"][i % 6],
}));

export function AdhdScene({ on }: SceneProps) {
  const step = useSteps(2, [1600, 1500], 3200, on);
  const calm = step >= 1;
  return (
    <>
      {DOTS.map((d, i) => (
        <div
          key={i}
          className="absolute h-[11%] w-[8.8%] -translate-x-1/2 -translate-y-1/2 transition-transform [transition-duration:900ms]"
          style={{ left: `${23 + d.col * 10.8}%`, top: `${30 + d.row * 15}%`, transform: calm ? "translate(-50%, -50%)" : `translate(calc(-50% + ${d.dx}cqw), calc(-50% + ${d.dy}cqh))`, transitionTimingFunction: BOUNCE, transitionDelay: `${i * 45}ms` }}
        >
          <span className={cn("grid h-full w-full place-items-center rounded-[28%] transition-colors duration-500", calm ? "bg-primary text-primary-foreground" : cn(d.c, "sc-jitter text-transparent"))} style={{ animationDelay: `${i * -0.3}s` }}>
            <Check className="h-1/2 w-1/2" strokeWidth={3} />
          </span>
        </div>
      ))}
      <Card className={cn(shown(step >= 2), "absolute inset-x-[18%] bottom-[9%] flex items-center gap-3 p-3")}>
        <svg viewBox="0 0 36 36" className="h-10 w-10 -rotate-90">
          <circle cx="18" cy="18" r="15" fill="none" className="stroke-secondary" strokeWidth="4" />
          <circle cx="18" cy="18" r="15" fill="none" className="sc-ring stroke-primary" strokeWidth="4" strokeLinecap="round" strokeDasharray="94.2" />
        </svg>
        <div className="leading-tight"><p className="text-[13px] font-semibold">One thing at a time</p><p className="text-[11px] text-muted-foreground">Focus timer, 25 minutes</p></div>
      </Card>
    </>
  );
}

/* ---------- Morning: sunrise in the window, the routine ticks off ---------- */

const MORNING = ["Drink a glass of water", "Make the bed", "5 minutes of stretching", "Plan your top 3 tasks"];

export function MorningScene({ on }: SceneProps) {
  const step = useSteps(4, 900, 3000, on);
  return (
    <>
      <div className="absolute bottom-[12%] left-[6%] top-[10%] w-[40%] overflow-hidden rounded-2xl border-[6px] border-card bg-[linear-gradient(180deg,#f7c6a3_0%,#fbe3c4_60%,#fff3df_100%)] shadow-[0_14px_34px_-20px_hsl(33_30%_20%/0.5)]">
        <div className="absolute left-1/2 h-[30%] aspect-square -translate-x-1/2 rounded-full bg-[#ffc861] shadow-[0_0_40px_10px_#ffd98a] transition-[top] [transition-duration:1200ms] ease-out" style={{ top: `${[70, 56, 40, 26, 18][step]}%` }} />
        <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[38%] w-full">
          <path d="M0,30 Q25,12 50,26 T100,22 L100,60 L0,60 Z" fill="#8fbf8a" />
          <path d="M0,42 Q30,28 60,40 T100,38 L100,60 L0,60 Z" fill="#5f9c70" />
        </svg>
        <span className="absolute inset-y-0 left-1/2 w-[5px] -translate-x-1/2 bg-card" />
        <span className="absolute inset-x-0 top-1/2 h-[5px] -translate-y-1/2 bg-card" />
      </div>
      {/* Mug with steam on the sill */}
      <div className="absolute bottom-[8%] left-[33%] w-[11%]">
        <svg viewBox="0 0 40 50" className="w-full overflow-visible">
          {[10, 18, 26].map((x, i) => <path key={x} d={`M${x},14 q-4,-6 0,-12 q4,-6 0,-12`} fill="none" className="sc-steam stroke-foreground/30" strokeWidth="2" strokeLinecap="round" style={{ animationDelay: `${i * 0.5}s` }} />)}
          <rect x="4" y="18" width="26" height="28" rx="6" className="fill-streak" />
          <path d="M30,24 q9,0 9,8 q0,8 -9,8" fill="none" className="stroke-streak" strokeWidth="4" />
        </svg>
      </div>
      <Card className="absolute right-[6%] top-1/2 w-[46%] -translate-y-1/2 p-3.5">
        <p className="flex items-center gap-1.5 text-[12px] font-semibold"><Sunrise className="h-3.5 w-3.5 text-streak" />Energised Morning</p>
        <p className="text-[10px] text-muted-foreground">6:30 am, 4 steps</p>
        <div className="mt-2.5 space-y-2">
          {MORNING.map((m, i) => (
            <div key={m} className="flex items-center gap-2 text-[11px] sm:text-[12px]"><Tick size="sm" on={step > i} /><span className={cn("truncate transition-colors", step > i && "text-muted-foreground")}>{m}</span></div>
          ))}
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-[width] duration-700" style={{ width: `${step * 25}%` }} /></div>
      </Card>
    </>
  );
}

/* ---------- Students: pages turn while the focus timer runs ---------- */

export function StudentsScene() {
  return (
    <>
      <div className="absolute left-[8%] top-[16%] h-[52%] w-[58%] [perspective:900px]">
        <div className="absolute inset-0 rounded-xl bg-foreground/10 [transform:translateY(6px)]" />
        <div className="absolute inset-y-0 left-0 w-1/2 rounded-l-xl border border-border bg-card p-3"><div className="space-y-2"><Line w="80%" /><Line w="64%" /><Line w="72%" /><Line w="50%" /><Line w="68%" /></div></div>
        <div className="absolute inset-y-0 right-0 w-1/2 rounded-r-xl border border-border bg-card p-3"><div className="space-y-2"><Line w="70%" /><Line w="84%" /><Line w="58%" /><Line w="76%" /></div></div>
        <div className="sc-flip absolute inset-y-0 right-0 w-1/2 origin-left rounded-r-xl border border-border bg-[hsl(40_33%_98%)] p-3 [transform-style:preserve-3d] dark:bg-secondary">
          <div className="space-y-2 [backface-visibility:hidden]"><Line w="76%" /><Line w="60%" /><Line w="82%" /></div>
        </div>
        <span className="absolute inset-y-0 left-1/2 w-px bg-border" />
      </div>
      <Card className="absolute right-[7%] top-[12%] flex w-[26%] flex-col items-center p-3">
        <div className="relative aspect-square w-full">
          <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
            <circle cx="18" cy="18" r="15" fill="none" className="stroke-secondary" strokeWidth="3.4" />
            <circle cx="18" cy="18" r="15" fill="none" className="sc-ring stroke-primary" strokeWidth="3.4" strokeLinecap="round" strokeDasharray="94.2" />
          </svg>
          <span className="absolute inset-0 grid place-items-center font-display text-[15px] font-semibold tabular-nums sm:text-lg">25:00</span>
        </div>
        <p className="mt-1 text-[10px] text-muted-foreground sm:text-[11px]">Focus block</p>
      </Card>
      <div className="absolute bottom-[9%] left-[8%] right-[7%] flex flex-wrap gap-1.5">
        <Chip><Flame className="flicker h-3.5 w-3.5 text-streak" />Study streak 12 days</Chip>
        <Chip><Tick size="sm" />Review notes</Chip>
        <Chip><BookOpen className="h-3.5 w-3.5 text-chart-purple" />Read 20 pages</Chip>
      </div>
    </>
  );
}

/* ---------- Fitness: a heartbeat, a dumbbell and a week of workouts ---------- */

const WEEK = [62, 80, 0, 74, 90, 56, 84];

export function FitnessScene({ on }: SceneProps) {
  const step = useSteps(7, 260, 3200, on);
  return (
    <>
      <svg viewBox="0 0 400 120" className="absolute inset-x-0 top-[6%] h-[34%] w-full" preserveAspectRatio="none">
        <path d="M0,70 L110,70 L126,40 L140,98 L154,22 L170,84 L184,70 L400,70" fill="none" className="stroke-chart-pink/25" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <path d="M0,70 L110,70 L126,40 L140,98 L154,22 L170,84 L184,70 L400,70" fill="none" className="sc-ecg stroke-chart-pink" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength="100" strokeDasharray="22 100" />
      </svg>
      <Card className="absolute bottom-[8%] left-[7%] top-[40%] w-[52%] p-3">
        <p className="text-[12px] font-semibold">Workouts this week</p>
        <div className="mt-2 flex h-[62%] items-end gap-1.5">
          {WEEK.map((h, i) => (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <div className={cn("w-full origin-bottom rounded-md transition-transform duration-500", h ? "bg-primary" : "bg-secondary")} style={{ height: `${h || 12}%`, transform: `scaleY(${step > i ? 1 : 0})`, transitionTimingFunction: BOUNCE }} />
              <span className="text-[9px] text-muted-foreground">{"MTWTFSS"[i]}</span>
            </div>
          ))}
        </div>
      </Card>
      <div className="absolute right-[10%] top-[38%] grid h-[26%] aspect-square place-items-center rounded-full bg-chart-blue/10">
        <Dumbbell className="sc-lift h-1/2 w-1/2 text-chart-blue" />
      </div>
      <div className="absolute bottom-[10%] right-[7%] w-[34%]">
        <Card className="relative flex items-center gap-2 p-2.5">
          <Tick on={step >= 7} />
          <span className="text-[12px] font-medium">Run 5 km</span>
          {step >= 7 && <span className="xp-float text-[11px] font-semibold text-primary">+10 XP</span>}
        </Card>
      </div>
    </>
  );
}
