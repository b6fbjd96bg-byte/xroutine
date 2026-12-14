import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, Bot, Check, Flame, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import LiveDashboardDemo from "./LiveDashboardDemo";
import { Magnetic, SplitText, useScrollProgress, useTilt } from "./motion";
import { dayKey, streakOf, useDream } from "./dreamStore";

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

/** The check stamp that lands after the word "tick". */
const TickStamp = () => (
  <span
    aria-hidden="true"
    className="pop-in relative mx-[0.08em] inline-flex h-[0.72em] w-[0.72em] top-[0.04em] items-center justify-center rounded-[0.16em] bg-primary align-baseline text-primary-foreground shadow-[0_6px_16px_-6px_hsl(var(--primary)/0.7)]"
    style={v({ "--d": "1250ms" })}
  >
    <Check className="h-[0.5em] w-[0.5em]" strokeWidth={3.5} />
    <span className="burst text-primary" style={v({ "--d": "1400ms" })} />
  </span>
);

const Chip = ({ className, speed, delay, children }: { className: string; speed: string; delay: number; children: ReactNode }) => (
  <div aria-hidden="true" className={`parallax absolute z-20 hidden sm:block ${className}`} style={v({ "--speed": speed })}>
    <div className="rise-load" style={v({ "--d": `${delay}ms` })}>
      <div
        className="bob flex items-center gap-2.5 rounded-2xl border border-foreground/10 bg-card/90 py-2 pl-2 pr-3.5 shadow-[0_12px_32px_-12px_hsl(33_30%_20%/0.35)] backdrop-blur-md"
        style={v({ "--d": `-${delay / 400}s`, "--dur": "7s", "--r": "1.5deg" })}
      >
        {children}
      </div>
    </div>
  </div>
);

const Hero = () => {
  const section = useScrollProgress<HTMLElement>("through");
  const tilt = useTilt<HTMLDivElement>(6);
  const { state } = useDream();
  const streak = streakOf(state);
  const tickedToday = (state?.days[dayKey()]?.length ?? 0) > 0;

  const glow = (e: ReactPointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--sx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--sy", `${e.clientY - r.top}px`);
  };

  return (
    <section
      ref={section}
      onPointerMove={glow}
      aria-label="Hero"
      className="grain group/hero relative isolate overflow-hidden px-5 pb-24 pt-28 sm:px-8 sm:pt-36 lg:flex lg:min-h-[100svh] lg:items-center lg:pb-28 lg:pt-28"
    >
      {/* Light: dotted paper, drifting aurora and a glow that follows the cursor */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="dot-grid absolute inset-0" />
        <div className="aurora-blob -left-40 -top-40 h-[560px] w-[560px] bg-primary/25" style={v({ "--dur": "19s" })} />
        <div className="aurora-blob -right-32 top-0 h-[480px] w-[480px] bg-chart-yellow/30" style={v({ "--dur": "23s", "--d": "-7s" })} />
        <div className="aurora-blob -bottom-52 left-1/3 h-[520px] w-[520px] bg-chart-pink/20" style={v({ "--dur": "21s", "--d": "-13s" })} />
        <div
          className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover/hero:opacity-100"
          style={{ background: "radial-gradient(520px circle at var(--sx, 50%) var(--sy, 40%), hsl(var(--primary) / 0.12), transparent 65%)" }}
        />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-background" />
      </div>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
        <div className="relative z-10">
          {state ? (
            // Returning visitor: greet them with their practice streak
            <a
              href="#start"
              className="rise-load group inline-flex max-w-full items-center gap-2 rounded-full border border-streak/30 bg-card/80 py-1 pl-1 pr-3 text-[13px] font-medium shadow-sm backdrop-blur transition-colors hover:border-streak/60"
              style={v({ "--d": "80ms" })}
            >
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-streak px-2 py-0.5 text-[12px] font-semibold text-white">
                <Flame className="flicker h-3 w-3" />
                {streak} {streak === 1 ? "day" : "days"}
              </span>
              <span className="truncate">{tickedToday ? "Welcome back. Today is ticked" : "Welcome back. Tick today to keep your streak"}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" />
            </a>
          ) : (
            <a
              href="#claude"
              className="rise-load group inline-flex max-w-full items-center gap-2 rounded-full border border-foreground/10 bg-card/80 py-1 pl-1 pr-3 text-[13px] font-medium shadow-sm backdrop-blur transition-colors hover:border-primary/40"
              style={v({ "--d": "80ms" })}
            >
              <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[12px] font-semibold text-primary-foreground">New</span>
              <span className="truncate">Plan your day with Claude, free for everyone</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" />
            </a>
          )}

          <SplitText
            onLoad
            as="h1"
            delay={180}
            text="Build routines that stick, one *tick* at a time"
            className="mt-6 max-w-[13ch] font-display text-[44px] font-medium leading-[1.02] tracking-[-0.035em] sm:text-[64px] lg:text-[74px]"
            after={(w) => (w === "tick" ? <TickStamp /> : null)}
          />

          <p className="rise-load mt-7 max-w-[34rem] text-lg leading-[1.6] text-muted-foreground sm:text-xl sm:leading-[1.55]" style={v({ "--d": "700ms" })}>
            Superoutine is a habit tracker with a monthly tick grid, streaks you can protect, XP levels and an AI coach that knows your progress.
          </p>

          <div className="rise-load mt-9 flex flex-col gap-3 sm:flex-row sm:items-center" style={v({ "--d": "850ms" })}>
            <Magnetic className="w-full sm:w-auto">
              <Button asChild size="xl" className="btn-shine btn-shine-auto group w-full rounded-full px-7 text-[16px] shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.8)]">
                <Link to="/signup">
                  Start free trial
                  <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>
            </Magnetic>
            <Magnetic className="w-full sm:w-auto">
              <Button asChild size="xl" variant="outline" className="group w-full rounded-full px-7 text-[16px] backdrop-blur">
                <a href="#how-it-works">
                  See how it works
                  <ArrowDown className="transition-transform duration-300 group-hover:translate-y-0.5" />
                </a>
              </Button>
            </Magnetic>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {["Daily and weekly habits", "Streak protection", "AI coach"].map((t, i) => (
              <li key={t} className="rise-load flex items-center gap-2" style={v({ "--d": `${1000 + i * 90}ms` })}>
                <span className="tick-cell h-4 w-4"><Check className="h-2.5 w-2.5" strokeWidth={3} /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* The product, tilting toward the cursor, with floating moments around it */}
        <div className="relative">
          <div className="parallax" style={v({ "--speed": "-70px" })}>
            <div className="card-load" style={v({ "--d": "350ms" })}>
              <div ref={tilt.ref} onPointerMove={tilt.onPointerMove} onPointerLeave={tilt.onPointerLeave} className="tilt relative rounded-2xl">
                <LiveDashboardDemo />
                <span className="tilt-glare" />
              </div>
            </div>
          </div>

          <Chip className="-top-16 left-2" speed="-150px" delay={1500}>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-chart-yellow/15 text-chart-yellow"><Zap className="h-4 w-4" /></span>
            <span className="leading-tight"><span className="block text-sm font-semibold">+10 XP</span><span className="text-[12px] text-muted-foreground">for every tick</span></span>
          </Chip>
          <Chip className="-left-12 bottom-0" speed="-40px" delay={1700}>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-streak/15 text-streak"><Flame className="flicker h-4 w-4" /></span>
            <span className="leading-tight"><span className="block text-sm font-semibold">13-day streak</span><span className="text-[12px] text-muted-foreground">Keep the flame going</span></span>
          </Chip>
          <Chip className="-right-8 -top-12 max-w-[250px]" speed="-190px" delay={1900}>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-chart-purple/15 text-chart-purple"><Bot className="h-4 w-4" /></span>
            <span className="text-[13px] leading-snug">Reading slips on Fridays. Try 10 pages after lunch?</span>
          </Chip>
          <Chip className="-bottom-16 right-10" speed="-110px" delay={2100}>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/15 text-primary"><ShieldCheck className="h-4 w-4" /></span>
            <span className="leading-tight"><span className="block text-sm font-semibold">Life Happens pass</span><span className="text-[12px] text-muted-foreground">Streak safe on a rough day</span></span>
          </Chip>
        </div>
      </div>

      {/* Scroll cue */}
      <div aria-hidden="true" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 lg:block">
        <div className="rise-load flex flex-col items-center gap-2 text-[11px] font-medium text-muted-foreground" style={v({ "--d": "2400ms" })}>
          Scroll
          <span className="relative h-10 w-px overflow-hidden bg-foreground/10">
            <span className="scroll-line absolute inset-0 bg-foreground/60" />
          </span>
        </div>
      </div>
    </section>
  );
};

export default Hero;
