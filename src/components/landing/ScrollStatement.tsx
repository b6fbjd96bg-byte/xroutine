import type { CSSProperties } from "react";
import { useScrollProgress } from "./motion";

/*
  A pinned statement whose words fill in as you scroll.
  Words wrapped in *stars* take an accent color.
*/
const TEXT =
  "Add a habit. Tick it when it's done. Your *streak* grows, your *XP* adds up and your *AI coach* spots the day that keeps slipping. Small ticks, every day, until the routine runs on its own.";
const ACCENT: Record<string, string> = { streak: "text-streak", XP: "text-chart-yellow", AI: "text-chart-purple", coach: "text-chart-purple" };

const ScrollStatement = () => {
  const ref = useScrollProgress<HTMLElement>("sticky");
  const words = TEXT.split(" ");
  // "*AI coach*" spans two words: track whether we are inside stars
  let inside = false;
  return (
    <section ref={ref} aria-label="What Superoutine does" className="relative h-[200vh] sm:h-[220vh]" style={{ "--n": words.length } as CSSProperties}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden px-5 sm:px-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="aurora-blob left-1/4 top-1/4 h-[420px] w-[420px] bg-chart-yellow/20" style={{ "--dur": "24s" } as CSSProperties} />
        </div>
        <p
          className="mx-auto max-w-5xl font-display text-[32px] font-medium leading-[1.15] tracking-[-0.02em] sm:text-[48px] lg:text-[60px]"
          style={{ transform: "scale(calc(0.94 + var(--p, 0) * 0.06))" }}
        >
          {words.map((raw, i) => {
            const opens = raw.startsWith("*");
            const closes = raw.replace(/[.,]$/, "").endsWith("*");
            if (opens) inside = true;
            const accented = inside;
            if (closes) inside = false;
            const word = raw.replace(/\*/g, "");
            const key = word.replace(/[^A-Za-z]/g, "");
            return (
              <span key={i}>
                <span className={`fill-word ${accented ? ACCENT[key] ?? "text-primary" : ""}`} style={{ "--w": i } as CSSProperties}>
                  {word}
                </span>
                {i < words.length - 1 ? " " : null}
              </span>
            );
          })}
        </p>
      </div>
    </section>
  );
};

export default ScrollStatement;
