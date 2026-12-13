import { useState, type CSSProperties, type ReactNode } from "react";
import { Check, Flame, Lightbulb, Trophy, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal, SectionHead, useScrollProgress } from "./motion";

const css = (vars: Record<string, string | number>) => vars as CSSProperties;

const steps = [
  { title: "Create your account", description: "Sign up in a minute. The onboarding picks your first habits from the goals you choose" },
  { title: "Tick daily and weekly habits", description: "One tap per habit. You earn XP, your streak grows and achievements unlock along the way" },
  { title: "See what works", description: "Analytics show your patterns, your best days and where a habit keeps slipping" },
  { title: "Level up your routine", description: "As your level rises, so does your consistency, until the routine runs on its own" },
];

const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("w-full max-w-[440px] rounded-3xl border border-white/10 bg-card/90 p-6 shadow-[0_40px_80px_-30px_hsl(0_0%_0%/0.7)] backdrop-blur", className)}>{children}</div>
);

const GOALS = ["Sleep better", "Get fit", "Read more", "Focus", "Less screen time", "Drink water"];
const PICKED = [0, 2, 3, 5];
const GoalsStage = () => (
  <Card>
    <p className="font-display text-xl font-semibold">What do you want to work on?</p>
    <div className="mt-5 flex flex-wrap gap-2">
      {GOALS.map((g, i) => (
        <span
          key={g}
          className={cn("rounded-full border border-white/15 px-3.5 py-1.5 text-sm", PICKED.includes(i) && "chip-on")}
          style={css({ "--d": `${300 + PICKED.indexOf(i) * 280}ms` })}
        >
          {g}
        </span>
      ))}
    </div>
    <div className="mt-6 border-t border-white/10 pt-5">
      <p className="text-[13px] text-muted-foreground">Your first habits</p>
      {["Sleep by 11", "Read 20 pages", "Drink 2L water"].map((h, i) => (
        <p key={h} className="in-pop mt-2.5 flex items-center gap-2.5 text-[15px]" style={css({ "--d": `${1500 + i * 180}ms` })}>
          <span className="h-2 w-2 rounded-full bg-primary" />{h}
        </p>
      ))}
    </div>
  </Card>
);

const TICKS = [
  { name: "Morning walk", color: "bg-chart-pink" },
  { name: "Read 20 pages", color: "bg-chart-blue" },
  { name: "Meditate", color: "bg-chart-purple" },
  { name: "Journal", color: "bg-chart-green" },
];
const TickStage = () => (
  <Card>
    <div className="flex items-center justify-between">
      <p className="font-display text-xl font-semibold">Today</p>
      <p className="flex items-center gap-1.5 font-display text-lg font-semibold"><Flame className="flicker h-5 w-5 text-streak" />13 days</p>
    </div>
    <div className="mt-5 space-y-2.5">
      {TICKS.map((h, i) => (
        <div key={h.name} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <span className="text-[15px]">{h.name}</span>
          <span className="relative">
            <span className={cn("in-pop flex h-7 w-7 items-center justify-center rounded-lg text-white", h.color)} style={css({ "--d": `${400 + i * 450}ms` })}>
              <Check className="h-4 w-4" strokeWidth={3} />
            </span>
            <span className="in-pop absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-1.5 py-0.5 text-[10px] font-semibold text-background" style={css({ "--d": `${450 + i * 450}ms` })}>+10 XP</span>
          </span>
        </div>
      ))}
    </div>
  </Card>
);

const InsightStage = () => (
  <Card>
    <p className="font-display text-xl font-semibold">Completion this month</p>
    <svg viewBox="0 0 320 120" className="mt-4 h-32 w-full overflow-visible" aria-hidden="true">
      {[30, 60, 90].map((y) => <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="hsl(var(--foreground))" strokeOpacity="0.08" />)}
      <path
        d="M0,92 C30,80 50,96 80,74 C110,52 130,70 160,58 C190,46 210,62 240,40 C270,22 290,34 320,18"
        fill="none"
        stroke="hsl(var(--primary))"
        strokeWidth="3"
        strokeLinecap="round"
        className="draw-path"
        style={css({ "--len": 420, "--d": "200ms" })}
      />
    </svg>
    <div className="in-pop mt-4 flex gap-3 rounded-2xl bg-chart-purple/15 p-4" style={css({ "--d": "1300ms" })}>
      <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-chart-purple" />
      <p className="text-[14px] leading-relaxed">Tuesday is your best day. Reading slips on Fridays, so try it after lunch.</p>
    </div>
  </Card>
);

const LevelStage = () => {
  const C = 2 * Math.PI * 52;
  return (
    <Card className="flex flex-col items-center text-center">
      <div className="relative h-40 w-40">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--foreground) / 0.1)" strokeWidth="10" />
          <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--chart-yellow))" strokeWidth="10" strokeLinecap="round" className="draw-path" style={css({ "--len": C, "--to": C * 0.18, "--d": "200ms" })} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[13px] text-muted-foreground">Level</span>
          <span className="in-pop font-display text-5xl font-semibold" style={css({ "--d": "1200ms" })}>8</span>
        </div>
      </div>
      <div className="mt-5 flex gap-2">
        {[Trophy, Flame, Zap].map((I, i) => (
          <span key={i} className="in-pop flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.06] text-chart-yellow" style={css({ "--d": `${1400 + i * 160}ms` })}><I className="h-5 w-5" /></span>
        ))}
      </div>
      <p className="mt-4 text-[14px] text-muted-foreground">3 new badges this month</p>
    </Card>
  );
};

const STAGES = [GoalsStage, TickStage, InsightStage, LevelStage];

const HowItWorks = () => {
  const [active, setActive] = useState(0);
  const ref = useScrollProgress<HTMLDivElement>("sticky", (p) => {
    const i = Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999));
    setActive((a) => (a === i ? a : i));
  });

  return (
    <section id="how-it-works" aria-label="How it works" className="dark grain relative bg-background text-foreground">
      <div ref={ref} className="relative lg:h-[380vh]">
        <div className="relative overflow-hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="aurora-blob -left-32 top-0 h-[520px] w-[520px] bg-primary/30" style={css({ "--dur": "20s" })} />
            <div className="aurora-blob -right-40 bottom-0 h-[460px] w-[460px] bg-chart-purple/25" style={css({ "--dur": "24s", "--d": "-9s" })} />
          </div>

          <div className="relative mx-auto grid w-full max-w-6xl gap-14 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:items-center lg:py-0">
            <div>
              <SectionHead eyebrow="How it works" title="From first habit to a routine that runs itself" />
              <ol className="relative mt-10 space-y-2">
                {/* Progress rail */}
                <span aria-hidden="true" className="absolute bottom-4 left-[19px] top-4 hidden w-px bg-white/10 lg:block">
                  <span className="block h-full origin-top bg-primary" style={{ transform: "scaleY(var(--p, 0))" }} />
                </span>
                {steps.map((s, i) => (
                  <Reveal as="li" key={s.title} index={i} className="relative">
                    <div className={cn("flex gap-5 rounded-2xl p-2 transition-opacity duration-500", active === i ? "lg:opacity-100" : "lg:opacity-40")}>
                    <span
                      className={cn(
                        "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-display text-sm font-semibold tabular-nums transition-colors duration-500",
                        active >= i ? "border-primary bg-primary text-primary-foreground" : "border-white/15 bg-background"
                      )}
                    >
                      {active > i ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                    </span>
                    <div className="pt-1.5">
                      <h3 className="text-lg font-semibold leading-snug">{s.title}</h3>
                      <p className="mt-1.5 max-w-md text-[15px] leading-relaxed text-muted-foreground">{s.description}</p>
                    </div>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </div>

            {/* Stage: the step in action */}
            <div className="relative hidden h-[480px] lg:block">
              {STAGES.map((Stage, i) => (
                <div key={i} aria-hidden={active !== i} className={cn("stage-item absolute inset-0 flex items-center justify-center", active === i && "is-active")}>
                  <Stage />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
