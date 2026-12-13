import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Clock, Flame, Lock, Pencil, Star, Trophy, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  CUSTOM_HABITS, DREAMS, XP_PER_TICK, XP_PER_WIN, dayKey, levelOf, shiftDay, streakOf, tinyWinFor, useDream, writeDream, xpOf, type DreamState,
} from "./dreamStore";
import { Magnetic, Reveal, SectionHead } from "./motion";

const css = (vars: Record<string, string | number>) => vars as CSSProperties;

const CONFETTI = Array.from({ length: 26 }, (_, i) => {
  const a = (i / 26) * Math.PI * 2 + (i % 2) * 0.2;
  const r = 90 + ((i * 41) % 90);
  return { x: Math.round(Math.cos(a) * r), y: Math.round(Math.sin(a) * r * 0.7 - 40), rot: (i * 83) % 600, c: ["--chart-pink", "--chart-yellow", "--chart-blue", "--chart-green", "--chart-purple", "--streak"][i % 6], d: (i % 6) * 35 };
});

/** Time left until midnight, ticking every second. */
const useUntilMidnight = () => {
  const [left, setLeft] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      const s = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
      setLeft(`${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`);
    };
    tick();
    const t = window.setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return left;
};

const DreamBuilder = () => {
  const { state, ready } = useDream();
  const [custom, setCustom] = useState("");
  const [editing, setEditing] = useState(false);
  const [lastTick, setLastTick] = useState<{ i: number; n: number } | null>(null);
  const [celebrate, setCelebrate] = useState(0);
  const until = useUntilMidnight();

  const today = dayKey();
  const ticked = state?.days[today] ?? [];
  const streak = streakOf(state);
  const xp = xpOf(state);
  const lv = levelOf(xp);
  const win = ready ? tinyWinFor() : "";
  const winDone = !!state?.wins[today];
  const choosing = !state || editing;

  // Dates only after mount, so the prerendered page and the browser agree
  const week = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = shiftDay(now, i - 5); // five days back, today, tomorrow
      return { key: ready ? dayKey(d) : `d${i}`, label: ready ? d.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2) : "", today: i === 5, future: i === 6 };
    });
  }, [ready]);

  const save = (next: DreamState) => writeDream(next);

  const pick = (dream: string, habits: string[]) => {
    const base: DreamState = state ?? { dream, habits, days: {}, wins: {} };
    const changed = base.dream !== dream;
    save({ ...base, dream, habits, days: changed ? { ...base.days, [today]: [] } : base.days });
    setEditing(false);
    setCustom("");
  };

  const submitCustom = (e: FormEvent) => {
    e.preventDefault();
    const d = custom.trim().replace(/\s+/g, " ").slice(0, 40);
    if (d) pick(d, CUSTOM_HABITS);
  };

  const toggle = (i: number) => {
    if (!state) return;
    const has = ticked.includes(i);
    const next = has ? ticked.filter((x) => x !== i) : [...ticked, i];
    save({ ...state, days: { ...state.days, [today]: next } });
    if (!has) {
      setLastTick({ i, n: Date.now() });
      if (next.length === state.habits.length) setCelebrate(Date.now());
    }
  };

  const doWin = () => {
    if (!state || winDone) return;
    save({ ...state, wins: { ...state.wins, [today]: true } });
    setCelebrate(Date.now());
  };

  return (
    <section id="start" aria-label="Start your streak" className="relative scroll-mt-16 px-5 py-24 sm:px-8 sm:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="aurora-blob left-[10%] top-20 h-[420px] w-[420px] bg-primary/15" style={css({ "--dur": "22s" })} />
        <div className="aurora-blob right-[5%] bottom-10 h-[380px] w-[380px] bg-chart-yellow/20" style={css({ "--dur": "26s", "--d": "-8s" })} />
      </div>
      <div className="mx-auto max-w-6xl">
        <SectionHead
          eyebrow="Try it now"
          title="Start your streak right here"
          body="Pick a dream, tick today's habits and come back tomorrow to keep it going. No account needed to try."
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
          {/* Left: dream and today's habits */}
          <Reveal className="relative rounded-[28px] border border-foreground/10 bg-card p-6 shadow-[0_30px_60px_-36px_hsl(33_30%_20%/0.45)] sm:p-8">
            {choosing ? (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Step 1</p>
                <h3 className="mt-1 font-display text-2xl font-semibold">What's your dream?</h3>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {DREAMS.map((d, i) => (
                    <button
                      key={d.dream}
                      type="button"
                      onClick={() => pick(d.dream, d.habits)}
                      className={cn(
                        "rise-load rounded-full border px-4 py-2 text-[15px] transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-primary/5 active:scale-95",
                        state?.dream === d.dream ? "border-primary bg-primary text-primary-foreground hover:bg-primary" : "border-foreground/15 bg-background"
                      )}
                      style={css({ "--d": `${i * 50}ms` })}
                    >
                      {d.dream}
                    </button>
                  ))}
                </div>
                <form onSubmit={submitCustom} className="mt-5 flex gap-2">
                  <label htmlFor="own-dream" className="sr-only">Or write your own dream</label>
                  <input
                    id="own-dream"
                    value={custom}
                    onChange={(e) => setCustom(e.target.value)}
                    maxLength={40}
                    placeholder="Or write your own"
                    className="h-11 min-w-0 flex-1 rounded-full border border-foreground/15 bg-background px-4 text-[15px] outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
                  />
                  <Button type="submit" className="h-11 rounded-full px-5" disabled={!custom.trim()}>Set</Button>
                </form>
                {ready && !state && <p className="mt-6 text-sm text-muted-foreground">Your streak is saved in this browser only.</p>}
              </div>
            ) : (
              state && (
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-muted-foreground">Your dream</p>
                      <h3 className="mt-1 truncate font-display text-2xl font-semibold">{state.dream}</h3>
                    </div>
                    <button type="button" onClick={() => setEditing(true)} className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
                      <Pencil className="h-3.5 w-3.5" />Change
                    </button>
                  </div>

                  <p className="mt-7 text-sm font-medium text-muted-foreground">Today, tick what you did</p>
                  <ul className="mt-3 space-y-2.5">
                    {state.habits.map((h, i) => {
                      const on = ticked.includes(i);
                      return (
                        <li key={h}>
                          <button
                            type="button"
                            aria-pressed={on}
                            onClick={() => toggle(i)}
                            className={cn(
                              "group flex w-full items-center justify-between gap-4 rounded-2xl border px-4 py-3.5 text-left text-[15px] transition-[background-color,border-color,transform] duration-200 active:scale-[0.99]",
                              on ? "border-primary/30 bg-primary/[0.07]" : "border-foreground/10 bg-background hover:border-foreground/25"
                            )}
                          >
                            <span className={cn("transition-colors", on && "text-foreground/60 line-through decoration-primary/50")}>{h}</span>
                            <span className="relative">
                              <span
                                className={cn(
                                  "flex h-8 w-8 items-center justify-center rounded-lg transition-[background-color,box-shadow] duration-200",
                                  on ? "bg-primary text-primary-foreground" : "bg-secondary shadow-[inset_0_0_0_1.5px_hsl(var(--foreground)/0.18)] group-hover:shadow-[inset_0_0_0_1.5px_hsl(var(--primary))]"
                                )}
                              >
                                {on && <Check key={lastTick?.i === i ? lastTick.n : "on"} className="pop-in h-4 w-4" strokeWidth={3} />}
                              </span>
                              {on && lastTick?.i === i && (
                                <>
                                  <span key={`b${lastTick.n}`} className="burst rounded-lg text-primary" />
                                  <span key={`x${lastTick.n}`} className="xp-float rounded-md bg-foreground px-1.5 py-0.5 text-[11px] font-semibold text-background">+{XP_PER_TICK} XP</span>
                                </>
                              )}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-5 text-sm text-muted-foreground">
                    {ticked.length === state.habits.length
                      ? "Perfect day. Come back tomorrow to make the streak longer."
                      : ticked.length > 0
                        ? `${state.habits.length - ticked.length} to go for a perfect day`
                        : "Tick one habit to start your streak today"}
                  </p>
                </div>
              )
            )}
            {celebrate > 0 && (
              <span key={celebrate} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2">
                {CONFETTI.map((c, i) => (
                  <span key={i} className="confetti-bit" style={css({ "--x": `${c.x}px`, "--y": `${c.y}px`, "--rot": `${c.rot}deg`, "--d": `${c.d}ms`, background: `hsl(var(${c.c}))` })} />
                ))}
              </span>
            )}
          </Reveal>

          {/* Right: streak, tomorrow and today's tiny win */}
          <Reveal delay={120} className="dark grain relative overflow-hidden rounded-[28px] bg-background p-6 text-foreground shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] sm:p-8">
            <div aria-hidden="true" className="aurora-blob -right-20 -top-20 h-72 w-72 bg-primary/30" style={css({ "--dur": "18s" })} />
            <div className="relative">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Your streak</p>
                  <p className="mt-1 flex items-center gap-2 font-display text-[56px] font-semibold leading-none tracking-[-0.03em]">
                    <Flame className={cn("h-11 w-11", streak > 0 ? "flicker text-streak" : "text-foreground/25")} />
                    <span key={streak} className="pop-in tabular-nums">{streak}</span>
                    <span className="text-xl font-medium text-muted-foreground">{streak === 1 ? "day" : "days"}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="flex items-center justify-end gap-1 text-sm text-muted-foreground"><Zap className="h-3.5 w-3.5 text-chart-yellow" />XP</p>
                  <p key={xp} className="pop-in font-display text-2xl font-semibold tabular-nums">{xp.toLocaleString("en-US")}</p>
                  <p className="text-[13px] text-muted-foreground">Level {lv.level}</p>
                </div>
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full origin-left rounded-full bg-gradient-to-r from-chart-yellow to-streak transition-transform duration-700" style={{ transform: `scaleX(${lv.into / lv.need})` }} />
              </div>
              <p className="mt-2 text-[13px] text-muted-foreground">{lv.need - lv.into} XP to level {lv.level + 1}</p>

              {/* The week, with tomorrow waiting */}
              <div className="mt-7 grid grid-cols-7 gap-2">
                {week.map((d) => {
                  const done = (state?.days[d.key]?.length ?? 0) > 0;
                  return (
                    <div key={d.key} className="flex flex-col items-center gap-1.5">
                      <span className={cn("text-[11px]", d.today ? "font-semibold text-foreground" : "text-muted-foreground")}>{d.today ? "Today" : d.label}</span>
                      <span
                        className={cn(
                          "flex aspect-square w-full max-w-[44px] items-center justify-center rounded-xl transition-colors duration-300",
                          d.future
                            ? "border border-dashed border-white/25 text-white/50"
                            : done
                              ? "bg-primary text-primary-foreground"
                              : d.today
                                ? "bg-white/[0.06] shadow-[inset_0_0_0_1.5px_hsl(var(--primary)/0.7)]"
                                : "bg-white/[0.06]"
                        )}
                      >
                        {d.future ? <Lock className="h-4 w-4" /> : done ? <Check className="pop-in h-4 w-4" strokeWidth={3} /> : null}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 flex items-center gap-2 text-[14px] text-muted-foreground">
                <Clock className="h-4 w-4 shrink-0" />
                Tomorrow unlocks in <span className="font-medium tabular-nums text-foreground">{until || "--:--:--"}</span>
              </p>

              {/* A different tiny win every day */}
              <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="flex items-center gap-1.5 text-[13px] font-medium text-chart-yellow"><Star className="h-3.5 w-3.5" />Today's tiny win, new every day</p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="min-h-[1.4em] text-[15px] leading-snug">{win}</p>
                  <button
                    type="button"
                    onClick={doWin}
                    disabled={!state || winDone}
                    className={cn(
                      "shrink-0 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-[background-color,transform] duration-200 active:scale-95 disabled:cursor-default",
                      winDone ? "bg-primary text-primary-foreground" : state ? "bg-white text-[#141414] hover:bg-white/90" : "bg-white/10 text-white/50"
                    )}
                  >
                    {winDone ? <span className="flex items-center gap-1"><Check className="h-3.5 w-3.5" strokeWidth={3} />Done</span> : `+${XP_PER_WIN} XP`}
                  </button>
                </div>
                {!state && <p className="mt-2 text-[12px] text-muted-foreground">Pick a dream first</p>}
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Magnetic>
                  <Button asChild className="btn-shine btn-shine-auto group rounded-full px-6">
                    <Link to="/signup"><Trophy className="h-4 w-4" />Turn this into your real routine<ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" /></Link>
                  </Button>
                </Magnetic>
                <p className="text-[12px] leading-snug text-muted-foreground">This practice streak stays in this browser. In the app your habits are saved to your account.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default DreamBuilder;
