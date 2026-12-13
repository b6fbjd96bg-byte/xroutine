import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PLANS, PlanKey, LIFETIME_CAP, PRO_FEATURES, TRIAL_DAYS } from "@/lib/plans";
import { getLifetimeSpotsLeft } from "@/lib/razorpay";
import { useAuth } from "@/contexts/AuthContext";
import UpgradePrompt from "@/components/premium/UpgradePrompt";
import { TickBullet } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";
import { CountUp, Reveal, SectionHead, spotlight } from "./motion";

const ORDER: PlanKey[] = ["monthly", "yearly", "lifetime"];
const PERKS = PRO_FEATURES;

const Pricing = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [spots, setSpots] = useState<number | null>(null);
  useEffect(() => { getLifetimeSpotsLeft().then(setSpots).catch(() => {}); }, []);

  return (
    <section id="pricing" aria-label="Pricing" className="relative px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          eyebrow="Pricing"
          title="How much does Superoutine cost?"
          body={`Try everything free for ${TRIAL_DAYS} days. After that, keep going with Pro from $${PLANS.monthly.price} a month.`}
        />

        <div className="mt-14 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ORDER.map((k, idx) => {
            const p = PLANS[k];
            const best = k === "yearly";
            const decimals = String(p.price).includes(".") ? 2 : 0;
            return (
              <Reveal key={k} index={idx} className="flex">
              <div
                onPointerMove={spotlight}
                className={cn(
                  "group relative flex w-full flex-col rounded-3xl bg-card p-6 transition-[transform,box-shadow] duration-500 hover:-translate-y-2 sm:p-7",
                  !best && "spot",
                  best
                    ? "border-spin shadow-[0_30px_60px_-30px_hsl(var(--primary)/0.6)] lg:-my-3 lg:py-10"
                    : "border border-foreground/10 shadow-[var(--shadow-card)] hover:shadow-[0_24px_48px_-24px_hsl(33_30%_20%/0.35)]"
                )}
              >
                {best && <span aria-hidden="true" className="absolute inset-0 -z-[1] rounded-3xl bg-card" />}
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-semibold">{p.label}</h3>
                  {best && <span className="rounded-full bg-primary px-2.5 py-1 text-[12px] font-semibold text-primary-foreground">Best value</span>}
                </div>
                <p className="mt-4 flex items-baseline gap-1">
                  <CountUp to={Number(p.price)} decimals={decimals} prefix="$" duration={1200} className="font-display text-[44px] font-semibold leading-none tracking-[-0.02em]" />
                  <span className="text-[15px] text-muted-foreground">{p.per.trim()}</span>
                </p>
                <p className="mt-3 min-h-[2.5rem] text-sm text-muted-foreground">
                  {k === "lifetime" && spots !== null ? `${spots} of ${LIFETIME_CAP} spots left` : p.note}
                </p>
                <ul className="mt-5 flex-1 space-y-3 border-t border-border pt-5 text-[15px]">
                  {PERKS.map((x, i) => (
                    <Reveal as="li" variant="left" key={x} delay={300 + idx * 90 + i * 70} className="flex gap-3"><TickBullet />{x}</Reveal>
                  ))}
                </ul>
                {user ? (
                  <Button className={cn("mt-7 w-full rounded-full", best && "btn-shine btn-shine-auto")} size="lg" variant={best ? "default" : "outline"} onClick={() => setOpen(true)}>Get {p.label}</Button>
                ) : (
                  <Button asChild className={cn("mt-7 w-full rounded-full", best && "btn-shine btn-shine-auto")} size="lg" variant={best ? "default" : "outline"}>
                    <Link to="/signup">Start free trial</Link>
                  </Button>
                )}
              </div>
              </Reveal>
            );
          })}
        </div>
        <Reveal as="p" variant="fade" delay={400} className="mt-8 text-sm text-muted-foreground">Secure payment by Razorpay in USD. Monthly and yearly plans can be cancelled anytime in Settings.</Reveal>
      </div>
      <UpgradePrompt open={open} onOpenChange={setOpen} />
    </section>
  );
};

export default Pricing;
