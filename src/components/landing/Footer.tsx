import { Link } from "react-router-dom";
import { Logo } from "@/components/brand/Logo";

const cols: { title: string; links: [string, string][] }[] = [
  { title: "Product", links: [["/features", "Features"], ["/pricing", "Pricing"], ["/ai-coach", "AI Coach"], ["/faq", "FAQ"], ["/signup", "Start free trial"]] },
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

const Footer = () => (
  <footer className="border-t border-border bg-secondary/40 px-5 pb-10 pt-16 sm:px-8">
    <div className="mx-auto max-w-6xl">
      <div className="mb-14 grid grid-cols-2 gap-10 md:grid-cols-6">
        <div className="col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Superoutine is an AI habit tracker and routine planner with XP, streaks and an AI coach. From $4.99 a month after a free trial.
          </p>
          <button type="button" onClick={share} className="mt-4 text-sm font-medium text-primary underline-offset-4 hover:underline">
            Share Superoutine
          </button>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="mb-4 font-sans text-sm font-semibold">{c.title}</h2>
            <ul className="space-y-2.5">
              {c.links.map(([to, label]) => (
                <li key={to}><Link to={to} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-border pt-8">
        <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Superoutine. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
