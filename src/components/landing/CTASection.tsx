import { useEffect, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Magnetic, Reveal, SplitText } from "./motion";

const COLS = 28;
const ROWS = 10;
const W = COLS * 44 + (COLS - 1) * 8;
const H = ROWS * 44 + (ROWS - 1) * 8;
// One lit cell (44px with an 8px gap) drawn as a repeating pattern instead of hundreds of icons
const LIT =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='52'%3E%3Crect width='44' height='44' rx='12' fill='%233bb87a'/%3E%3Cpath d='M13 22.5l6 6L31 16.5' fill='none' stroke='%230f2419' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")";

/** A field of tick cells: a slow wave runs through it and cells light up under the cursor. Drawn in the browser only. */
const TickField = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:radial-gradient(ellipse_80%_70%_at_50%_50%,#000_20%,transparent_80%)]">
      <div className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 gap-2" style={{ gridTemplateColumns: `repeat(${COLS}, 44px)` }}>
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <span key={i} className="cell-wave h-11 w-11 rounded-xl bg-primary" style={{ "--x": i % COLS, "--y": Math.floor(i / COLS) } as CSSProperties} />
        ))}
      </div>
      {/* Lit cells under the cursor */}
      <div
        data-lit=""
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-500 group-hover/cta:opacity-100"
        style={{
          width: W,
          height: H,
          backgroundImage: LIT,
          backgroundSize: "52px 52px",
          maskImage: "radial-gradient(220px circle at var(--cx, 50%) var(--cy, 50%), #000 10%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(220px circle at var(--cx, 50%) var(--cy, 50%), #000 10%, transparent 70%)",
        }}
      />
    </div>
  );
};

const CTASection = () => {
  const track = (e: ReactPointerEvent<HTMLElement>) => {
    // The lit layer is centered in the section, so measure from its own box
    const lit = e.currentTarget.querySelector<HTMLElement>("[data-lit]");
    const box = (lit ?? e.currentTarget).getBoundingClientRect();
    e.currentTarget.style.setProperty("--cx", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--cy", `${e.clientY - box.top}px`);
  };
  return (
    <section
      aria-label="Get started"
      onPointerMove={track}
      className="dark grain group/cta relative isolate overflow-hidden bg-background px-5 py-28 text-foreground sm:px-8 sm:py-40"
    >
      <TickField />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="aurora-blob left-[calc(50%-260px)] top-[calc(50%-260px)] h-[520px] w-[520px] bg-primary/30" style={{ "--dur": "18s" } as CSSProperties} />
      </div>
      <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
        <Reveal as="p" variant="scale" className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-[0_0_60px_-10px_hsl(var(--primary))]">
          <Check className="h-7 w-7" strokeWidth={3} />
        </Reveal>
        <SplitText text="Your first *tick* is a minute away" className="font-display text-[40px] font-medium leading-[1.02] tracking-[-0.035em] sm:text-[64px] lg:text-[80px]" />
        <Reveal as="p" delay={300} className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
          Pick a few habits, tick the ones you did today and let tomorrow start your streak.
        </Reveal>
        <Reveal delay={450} className="mt-10 flex flex-col items-center gap-4">
          <Magnetic>
            <Button asChild size="xl" className="btn-shine btn-shine-auto group h-14 rounded-full px-9 text-[17px] shadow-[0_0_50px_-12px_hsl(var(--primary))]">
              <Link to="/signup">
                Start free trial
                <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Button>
          </Magnetic>
          <p className="text-sm text-muted-foreground">Every feature free during the trial. No card needed.</p>
        </Reveal>
      </div>
    </section>
  );
};

export default CTASection;
