import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SplitText } from "@/components/landing/motion";
import { Scene, type SceneName } from "@/components/scenes";
import { cn } from "@/lib/utils";
import type { Crumb } from "@/seo/Seo";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export const Breadcrumbs = ({ crumbs, className }: { crumbs: Crumb[]; className?: string }) => (
  <nav aria-label="Breadcrumb" className={cn("mb-6 text-xs text-muted-foreground", className)}>
    <ol className="flex flex-wrap items-center gap-1">
      <li><Link to="/" className="transition-colors hover:text-foreground">Home</Link></li>
      {crumbs.map((c, i) => (
        <li key={c.path} className="flex items-center gap-1">
          <ChevronRight className="h-3 w-3" />
          {i === crumbs.length - 1 ? <span aria-current="page" className="text-foreground">{c.name}</span> : <Link to={c.path} className="transition-colors hover:text-foreground">{c.name}</Link>}
        </li>
      ))}
    </ol>
  </nav>
);

/** Page header: headline, intro and actions on the left, the page's own animated scene on the right. */
export function PageHero({
  crumbs, title, intro, meta, actions, scene, sceneLabel, className,
}: {
  crumbs?: Crumb[];
  title: string;
  intro?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  scene?: SceneName;
  sceneLabel?: string;
  className?: string;
}) {
  return (
    <header className={cn("relative mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16", className)}>
      <div>
        {crumbs && <Breadcrumbs crumbs={crumbs} />}
        <SplitText as="h1" onLoad text={title} className="font-display text-[38px] font-medium leading-[1.04] tracking-[-0.025em] sm:text-[52px] lg:text-[56px]" />
        {meta && <div className="rise-load mt-4 text-sm text-muted-foreground" style={d(160)}>{meta}</div>}
        {intro && <p className="rise-load mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground" style={d(240)}>{intro}</p>}
        {actions && <div className="rise-load mt-7 flex flex-wrap items-center gap-3" style={d(360)}>{actions}</div>}
      </div>
      {scene && (
        <div className="card-load mx-auto w-full max-w-[560px]" style={d(200)}>
          <Scene name={scene} label={sceneLabel} />
        </div>
      )}
    </header>
  );
}

/** The usual pair of hero actions. */
export const HeroActions = ({ second }: { second?: { to: string; label: string } }) => (
  <>
    <Button asChild size="lg" className="btn-shine group rounded-full px-6">
      <Link to="/signup">Start free trial<ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" /></Link>
    </Button>
    {second && (
      <Button asChild size="lg" variant="ghost" className="rounded-full px-5">
        {second.to.startsWith("#") ? <a href={second.to}>{second.label}</a> : <Link to={second.to}>{second.label}</Link>}
      </Button>
    )}
  </>
);

/** A thin bar under the navbar that fills as you read. */
export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(frame); };
  }, []);
  return <div ref={bar} aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-primary" style={{ transform: "scaleX(0)" }} />;
}

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** Sticky contents list that follows the section you're reading. */
export function Toc({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (es) => {
        const hit = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" }
    );
    items.forEach((i) => { const el = document.getElementById(i.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [items]);
  return (
    <nav aria-label="On this page" className="sticky top-28 hidden self-start lg:block">
      <p className="mb-3 text-[13px] font-medium text-muted-foreground">On this page</p>
      <ol className="space-y-1 border-l border-border">
        {items.map((i, n) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              className={cn(
                "-ml-px flex gap-2.5 border-l-2 py-1.5 pl-3 text-[13px] leading-snug transition-colors",
                active === i.id ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground/70">{String(n + 1).padStart(2, "0")}</span>
              {i.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** A ticked list: each tick pops in as the list scrolls into view. */
export const TickList = ({ items, className }: { items: ReactNode[]; className?: string }) => (
  <ul className={cn("space-y-2.5", className)}>
    {items.map((b, i) => (
      <li key={i} className="flex gap-3 leading-relaxed text-muted-foreground">
        <span className="in-pop tick-cell mt-[3px]" style={d(i * 90 + 150)} aria-hidden="true">
          <svg viewBox="0 0 12 12" className="h-3 w-3"><path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <span>{b}</span>
      </li>
    ))}
  </ul>
);
