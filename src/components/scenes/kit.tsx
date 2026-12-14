import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useInView } from "@/components/landing/motion";

/*
  Page scenes: one small animated illustration per page, about what that page is for.
  They are decorative (aria-hidden), render their finished state on the server and with
  reduced motion, and only animate while on screen.
*/

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
  A looping timeline: returns the current step from 0 to count.
  The server and reduced motion get the last step (everything shown).
  every: ms before each next step (a number, or one value per step); hold: ms on the last step.
*/
export function useSteps(count: number, every: number | number[], hold = 2400, active = true) {
  const [step, setStep] = useState(count);
  const wait = useRef(every);
  wait.current = every;
  useEffect(() => {
    if (!active || prefersReduced()) { setStep(count); return; }
    let s = 0;
    setStep(0);
    const next = () => {
      const w = wait.current;
      return s >= count ? hold : Array.isArray(w) ? w[Math.min(s, w.length - 1)] : w;
    };
    let id = window.setTimeout(function tick() {
      s = s >= count ? 0 : s + 1;
      setStep(s);
      id = window.setTimeout(tick, next());
    }, 500);
    return () => clearTimeout(id);
  }, [active, count, hold]);
  return step;
}

/** True after mount when motion is allowed (for SMIL and other loops the server can't pause). */
export function useMotionOK() {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(!prefersReduced()), []);
  return ok;
}

export type SceneProps = { on: boolean; label?: string };

/** The frame every scene sits in: paper card, dotted backdrop, paused while off screen. */
export function SceneFrame({ children, className, tone = "paper" }: { children: (on: boolean) => ReactNode; className?: string; tone?: "paper" | "night" | "sky" | "mint" }) {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, "0px");
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-paused={on ? undefined : ""}
      className={cn(
        "scene relative isolate aspect-[5/4] w-full select-none overflow-hidden rounded-[28px] border border-border",
        tone === "paper" && "bg-[hsl(40_33%_97%)] dark:bg-card",
        tone === "night" && "border-transparent bg-[#17153a]",
        tone === "sky" && "bg-[linear-gradient(180deg,#dcefff_0%,#fbf3e4_100%)] dark:bg-[linear-gradient(180deg,#1b2433_0%,#221f1a_100%)]",
        tone === "mint" && "bg-[hsl(150_35%_95%)] dark:bg-card",
        className
      )}
    >
      {tone !== "night" && <div className="dot-grid pointer-events-none absolute inset-0 opacity-70" />}
      {children(on)}
    </div>
  );
}

/** Show/hide with a short rise, for step-driven elements. */
export const shown = (on: boolean, hidden = "translate-y-2 opacity-0") =>
  cn("transition-[opacity,transform] duration-500 ease-out", on ? "translate-y-0 opacity-100" : hidden);

export const css = (v: Record<string, string | number>) => v as CSSProperties;

/** The product's signature tick cell. */
export const Tick = ({ on = true, className, size = "md" }: { on?: boolean; className?: string; size?: "sm" | "md" }) => (
  <span
    className={cn(
      "grid shrink-0 place-items-center rounded-[6px] border transition-colors duration-300",
      size === "sm" ? "h-4 w-4" : "h-5 w-5",
      on ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-card text-transparent",
      className
    )}
  >
    <Check className={cn(size === "sm" ? "h-2.5 w-2.5" : "h-3 w-3", on && "sc-tick")} strokeWidth={3.2} />
  </span>
);

export const Card = ({ className, children, style }: { className?: string; children?: ReactNode; style?: CSSProperties }) => (
  <div style={style} className={cn("rounded-2xl border border-border bg-card shadow-[0_14px_34px_-20px_hsl(33_30%_20%/0.4)]", className)}>{children}</div>
);

export const Chip = ({ className, children, style }: { className?: string; children?: ReactNode; style?: CSSProperties }) => (
  <span style={style} className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground shadow-[0_6px_16px_-12px_hsl(33_30%_20%/0.5)] sm:text-xs", className)}>{children}</span>
);

/** A grey text line placeholder for documents and notebooks. */
export const Line = ({ w, className, on = true, d = 0 }: { w: string; className?: string; on?: boolean; d?: number }) => (
  <span
    className={cn("block h-[6px] origin-left rounded-full bg-foreground/10 transition-transform duration-500 ease-out", on ? "scale-x-100" : "scale-x-0", className)}
    style={{ width: w, transitionDelay: `${d}ms` }}
  />
);
