import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Flame, Loader2, Plug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TRY_PROMPTS } from "@/lib/claude";
import { Magnetic, Reveal, SplitText, useInView } from "./motion";

/*
  Superoutine inside Claude: a short example chat that plays while it's on screen.
  Claude reads the day, proposes a plan, saves it as tasks and ticks habits.
  Every line is in the HTML from the start, so the prerendered page and screen readers get the whole conversation.
*/

type Line =
  | { kind: "user"; text: string; wait: number }
  | { kind: "tool"; text: string; done: string; wait: number }
  | { kind: "say"; text: string; wait: number }
  | { kind: "slot"; time: string; text: string; tag?: string; wait: number }
  | { kind: "xp"; wait: number };

const SCRIPT: Line[] = [
  { kind: "user", text: "Plan my day. Gym at 7, and the report is due at 5.", wait: 700 },
  { kind: "tool", text: "Reading your day", done: "6 habits, 3 tasks, 13-day streak", wait: 1300 },
  { kind: "say", text: "Here's a plan that keeps your 13-day streak going:", wait: 900 },
  { kind: "slot", time: "07:00", text: "Gym, 45 minutes", tag: "habit", wait: 380 },
  { kind: "slot", time: "08:00", text: "Morning routine and meditation", tag: "routine", wait: 380 },
  { kind: "slot", time: "09:00", text: "Deep work: report draft", tag: "high", wait: 380 },
  { kind: "slot", time: "12:30", text: "Lunch and a 20-minute walk", wait: 380 },
  { kind: "slot", time: "14:00", text: "Finish and send the report", tag: "high", wait: 380 },
  { kind: "slot", time: "21:30", text: "Wind down, lights out by 23:00", tag: "routine", wait: 700 },
  { kind: "tool", text: "Saving your plan", done: "6 tasks added to today", wait: 1500 },
  { kind: "user", text: "Done with the gym and meditation.", wait: 900 },
  { kind: "tool", text: "Ticking habits", done: "Gym and Meditation ticked", wait: 1200 },
  { kind: "xp", wait: 600 },
];

const ChatDemo = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, "0px 0px -15% 0px");
  const [step, setStep] = useState(SCRIPT.length); // everything shown until it plays
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setStep(0);
    const timers: number[] = [];
    let t = 500;
    SCRIPT.forEach((line, i) => {
      timers.push(window.setTimeout(() => setStep(i + 1), t));
      t += line.wait;
    });
    timers.push(window.setTimeout(() => setCycle((c) => c + 1), t + 4200));
    return () => timers.forEach(clearTimeout);
  }, [inView, cycle]);

  const shown = (i: number) => i < step;
  const running = (i: number) => i === step - 1 && step < SCRIPT.length;
  const typing = step > 0 && step < SCRIPT.length && SCRIPT[step].kind !== "user" && SCRIPT[step - 1].kind !== "tool";

  return (
    <div ref={ref} className="dark relative overflow-hidden rounded-[28px] border border-white/10 bg-[#1d1c19] p-4 text-[#f3f1ea] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.7)] sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 font-display text-[13px] font-semibold text-white">C</span>
          <span className="font-display text-[15px] font-medium">Claude</span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[12px] text-white/75">
          <span className="relative h-1.5 w-1.5 rounded-full bg-[#3bb87a] text-[#3bb87a]"><span className="ping-dot" /></span>
          Superoutine connected
        </span>
      </div>

      <ol aria-label="Example conversation" className="space-y-2 text-[14px] leading-relaxed sm:text-[15px]">
        {SCRIPT.map((line, i) => {
          const base = cn("transition-[opacity,transform] duration-500 ease-out", shown(i) ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0");
          if (line.kind === "user") {
            return (
              <li key={i} className={cn(base, "flex justify-end", i > 0 && "pt-2")}>
                <span className="max-w-[85%] rounded-2xl rounded-br-md bg-white/10 px-3.5 py-2 text-white">{line.text}</span>
              </li>
            );
          }
          if (line.kind === "tool") {
            const busy = running(i);
            return (
              <li key={i} className={base}>
                <span className="inline-flex max-w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[13px] text-white/70">
                  <Plug className="h-3.5 w-3.5 shrink-0 text-[#3bb87a]" />
                  <span className="font-medium text-white/90">Superoutine</span>
                  <span className="truncate">{busy ? line.text : line.done}</span>
                  {busy ? <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" /> : <Check className="h-3.5 w-3.5 shrink-0 text-[#3bb87a]" />}
                </span>
              </li>
            );
          }
          if (line.kind === "say") return <li key={i} className={cn(base, "pt-1 text-white/90")}>{line.text}</li>;
          if (line.kind === "slot") {
            return (
              <li key={i} className={cn(base, "flex items-center gap-3 rounded-xl bg-white/[0.04] px-3 py-1.5", SCRIPT[i - 1]?.kind === "slot" && "!mt-1")}>
                <span className="w-11 shrink-0 font-display text-[13px] font-semibold tabular-nums text-[#f5b14a]">{line.time}</span>
                <span className="min-w-0 flex-1 truncate text-white/90">{line.text}</span>
                {line.tag && <span className="shrink-0 text-[12px] text-white/45">{line.tag}</span>}
              </li>
            );
          }
          return (
            <li key={i} className={cn(base, "flex flex-wrap items-center gap-2 pt-1 text-white/90")}>
              Nice work.
              <span className={cn("inline-flex items-center gap-1 rounded-full bg-[#f5b14a]/15 px-2.5 py-0.5 text-[13px] font-semibold text-[#f5b14a]", shown(i) && "pop-in")} style={{ "--d": "0ms" } as CSSProperties}>
                +20 XP
              </span>
              <span className="inline-flex items-center gap-1 text-[13px] text-white/70">
                <Flame className="flicker h-4 w-4 text-[#ef6f4a]" />
                14-day streak
              </span>
            </li>
          );
        })}
      </ol>

      <div aria-hidden="true" className={cn("mt-3 flex h-5 items-center gap-1 pl-1 transition-opacity duration-300", typing ? "opacity-100" : "opacity-0")}>
        {[0, 1, 2].map((d) => (
          <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/50" style={{ animationDelay: `${d * 140}ms` }} />
        ))}
      </div>
    </div>
  );
};

const ClaudeSection = () => (
  <section id="claude" aria-label="Superoutine in Claude" className="px-5 py-24 sm:px-8 sm:py-32">
    <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
      <Reveal variant="left">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-card/70 px-3 py-1 text-[13px] font-medium text-foreground/80">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          New, and free for everyone
        </p>
        <SplitText text="Let *Claude* plan your day" className="font-display text-[34px] font-medium leading-[1.05] tracking-[-0.025em] sm:text-[48px] lg:text-[56px]" />
        <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
          Connect Superoutine to Claude in about a minute. Claude sees your habits, streaks and tasks, builds a realistic plan for your day and night, and ticks things off when you tell it what you did.
        </p>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Things to ask Claude">
          {TRY_PROMPTS.map((p, i) => (
            <Reveal as="li" variant="fade" index={i + 1} key={p.title} className="rounded-full border border-foreground/10 bg-card px-3.5 py-1.5 text-[13px] text-foreground/80">
              “{p.title}”
            </Reveal>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <Magnetic>
            <Button asChild size="lg" className="btn-shine group rounded-full px-6">
              <Link to="/claude">
                Connect Claude
                <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Button>
          </Magnetic>
          <Button asChild size="lg" variant="outline" className="rounded-full px-6">
            <Link to="/signup">Start free trial</Link>
          </Button>
        </div>
      </Reveal>
      <Reveal variant="right">
        <ChatDemo />
      </Reveal>
    </div>
  </section>
);

export default ClaudeSection;
