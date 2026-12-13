import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Gift, HeartHandshake, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountUp, Magnetic, Reveal, SplitText } from "./motion";

const STEPS = [
  { icon: HeartHandshake, text: "Invite someone you care about" },
  { icon: Gift, text: "They go Pro, you earn 10% of every payment" },
  { icon: Wallet, text: "Cash out to your bank from $10" },
];

const ReferPromo = () => (
  <section aria-label="Refer and earn" className="px-5 pb-24 sm:px-8 sm:pb-32">
    <div className="relative mx-auto grid max-w-6xl gap-10 overflow-hidden rounded-[32px] border border-foreground/10 bg-card p-8 shadow-[var(--shadow-card)] sm:p-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-[360px] w-[360px]">
        <div className="aurora-blob inset-0 h-full w-full bg-chart-yellow/30" style={{ "--dur": "16s" } as CSSProperties} />
      </div>
      <Reveal variant="left" className="relative">
        <p className="text-sm font-medium text-primary">Refer and earn</p>
        <SplitText text="Better habits are better together" className="mt-3 font-display text-[32px] font-medium leading-[1.05] tracking-[-0.025em] sm:text-[44px]" />
        <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
          Bring your partner, best friend or gym buddy. Keep each other on track, and earn 10% of every Pro payment they make.
        </p>
        <Magnetic className="mt-8">
          <Button asChild size="lg" className="btn-shine group rounded-full px-6">
            <Link to="/signup">
              Start together for free
              <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Button>
        </Magnetic>
      </Reveal>
      <div className="relative">
        <Reveal variant="right" className="mb-4 flex items-center gap-4 rounded-2xl bg-primary p-5 text-primary-foreground shadow-[0_20px_40px_-20px_hsl(var(--primary)/0.8)]">
          <span className="font-display text-[52px] font-semibold leading-none tracking-[-0.03em]"><CountUp to={10} suffix="%" duration={1200} /></span>
          <span className="text-[15px] leading-snug opacity-90">of every Pro payment made by friends you invite</span>
        </Reveal>
        <ul className="space-y-3">
          {STEPS.map(({ icon: Icon, text }, i) => (
            <Reveal as="li" variant="right" index={i + 1} key={text} className="flex items-center gap-4 rounded-2xl border border-foreground/10 bg-background/60 px-5 py-4 text-[15px]">
              <span className="bob flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary" style={{ "--d": `-${i}s`, "--dur": "5s" } as CSSProperties}>
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </span>
              {text}
            </Reveal>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default ReferPromo;
