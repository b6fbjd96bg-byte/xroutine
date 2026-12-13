import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { useScrollProgress } from "./motion";

const HABITS = [
  "Morning walk", "Read 20 pages", "Meditate", "Drink 2L water", "Journal", "Gym", "No sugar",
  "Sleep by 11", "Stretch", "Learn Spanish", "No phone after 10pm", "Practice guitar",
];
const FEATURES = ["Streaks", "XP levels", "AI coach", "Heatmap calendar", "Focus timer", "Badges", "Reminders", "Weekly habits", "Life Happens pass"];

const Row = ({ items, reverse, dur, tick }: { items: string[]; reverse?: boolean; dur: string; tick?: boolean }) => (
  <div className="marquee" data-reverse={reverse ? "" : undefined} style={{ "--dur": dur, "--gap": "2.25rem" } as CSSProperties}>
    {[0, 1].map((k) => (
      <ul key={k} className="marquee-track items-center">
        {items.map((t) => (
          <li key={t} className="flex shrink-0 items-center gap-3 whitespace-nowrap">
            {tick ? (
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20"><Check className="h-4 w-4" strokeWidth={3} /></span>
            ) : (
              <span className="h-2 w-2 rounded-full bg-streak" />
            )}
            {t}
          </li>
        ))}
      </ul>
    ))}
  </div>
);

/** Two crossing ribbons of habits and features that drift with the scroll. */
const HabitMarquee = () => {
  const ref = useScrollProgress<HTMLDivElement>("through");
  return (
    <div ref={ref} aria-hidden="true" className="relative overflow-hidden py-16 sm:py-24">
      <div className="relative">
        <div className="-mx-10 rotate-[2.5deg] bg-foreground py-4 font-display text-[22px] font-medium text-background sm:py-5 sm:text-[28px]">
          <div style={{ transform: "translate3d(calc((var(--p, 0.5) - 0.5) * 260px), 0, 0)" }}>
            <Row items={FEATURES} reverse dur="55s" />
          </div>
        </div>
        <div className="absolute inset-x-0 top-1/2 -mx-10 -translate-y-1/2 -rotate-[3deg] bg-primary py-4 font-display text-[22px] font-medium text-primary-foreground shadow-[0_20px_50px_-20px_hsl(var(--primary)/0.7)] sm:py-5 sm:text-[28px]">
          <div style={{ transform: "translate3d(calc((var(--p, 0.5) - 0.5) * -320px), 0, 0)" }}>
            <Row items={HABITS} dur="48s" tick />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HabitMarquee;
