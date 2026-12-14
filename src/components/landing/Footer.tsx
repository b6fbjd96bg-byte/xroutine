import { Link } from "react-router-dom";
import { Logo } from "@/components/brand/Logo";
import type { CSSProperties } from "react";
import { Reveal, useReveal } from "./motion";

const cols: { title: string; links: [string, string][] }[] = [
  { title: "Product", links: [["/features", "Features"], ["/pricing", "Pricing"], ["/ai-coach", "AI Coach"], ["/claude", "Use with Claude"], ["/faq", "FAQ"], ["/signup", "Start free trial"]] },
  { title: "Use cases", links: [["/use-cases/adhd-routine-app", "ADHD routines"], ["/use-cases/morning-routine-app", "Morning routine"], ["/use-cases/habit-tracker-for-students", "For students"], ["/use-cases/fitness-habit-tracker", "Fitness habits"]] },
  { title: "Compare", links: [["/compare/superoutine-vs-habitica", "vs Habitica"], ["/compare/superoutine-vs-streaks", "vs Streaks"], ["/compare/superoutine-vs-habitify", "vs Habitify"], ["/compare/superoutine-vs-fabulous", "vs Fabulous"], ["/blog", "Blog"]] },
  { title: "Company", links: [["/about", "About"], ["/contact", "Contact"], ["/earn", "Refer & Earn"], ["/privacy", "Privacy Policy"], ["/terms", "Terms"], ["/refunds", "Cancellation & Refunds"], ["/shipping", "Shipping Policy"]] },
];

const share = async () => {
  const text = "I'm building my routine with Superoutine, a habit tracker with streaks, XP and an AI coach";
  const url = "https://superoutine.in/";
  try {
    if (navigator.share) await navigator.share({ title: "Superoutine", text, url });
    else await navigator.clipboard.writeText(`${text} ${url}`);
  } catch { /* dismissed */ }
};

/** The closing wordmark: letters rise in one after another. */
const Wordmark = () => {
  const ref = useReveal<HTMLParagraphElement>();
  return (
    <p
      ref={ref}
      data-split=""
      aria-hidden="true"
      className="mt-16 select-none whitespace-nowrap text-center font-display text-[clamp(56px,17vw,250px)] font-semibold leading-[0.9] tracking-[-0.05em] text-primary [&_.split-word]:-mb-[0.28em] [&_.split-word]:pb-[0.28em]"
    >
      {"Superoutine".split("").map((ch, i) => (
        <span key={i} className="split-word" style={{ "--w": i } as CSSProperties}>
          <span>{ch}</span>
        </span>
      ))}
    </p>
  );
};

const Footer = () => (
  <footer className="overflow-hidden border-t border-border bg-secondary/40 px-5 pb-12 pt-16 sm:px-8">
    <div className="mx-auto max-w-6xl">
      <div className="mb-14 grid grid-cols-2 gap-10 md:grid-cols-6">
        <Reveal className="col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Superoutine is an AI habit tracker and routine planner with XP, streaks and an AI coach. From $4.99 a month after a free trial.
          </p>
          <button type="button" onClick={share} className="mt-4 text-sm font-medium text-primary underline-offset-4 hover:underline">
            Share Superoutine
          </button>
        </Reveal>
        {cols.map((c, i) => (
          <Reveal as="nav" index={i + 1} key={c.title} aria-label={c.title}>
            <h2 className="mb-4 font-sans text-sm font-semibold">{c.title}</h2>
            <ul className="space-y-2.5">
              {c.links.map(([to, label]) => (
                <li key={to}><Link to={to} className="inline-block text-sm text-muted-foreground transition-[color,transform] duration-300 hover:translate-x-1 hover:text-foreground">{label}</Link></li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
      <div className="border-t border-border pt-8">
        <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Superoutine. All rights reserved.</p>
      </div>
      <Wordmark />
    </div>
  </footer>
);

export default Footer;
