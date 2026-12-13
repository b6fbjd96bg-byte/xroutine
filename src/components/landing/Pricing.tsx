import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PLANS, PlanKey, LIFETIME_CAP, PRO_FEATURES, TRIAL_DAYS } from "@/lib/plans";
import { getLifetimeSpotsLeft } from "@/lib/razorpay";
import { useAuth } from "@/contexts/AuthContext";
import UpgradePrompt from "@/components/premium/UpgradePrompt";
import { TickBullet } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

const ORDER: PlanKey[] = ["monthly", "yearly", "lifetime"];
const PERKS = PRO_FEATURES;

const Pricing = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [spots, setSpots] = useState<number | null>(null);
  useEffect(() => { getLifetimeSpotsLeft().then(setSpots).catch(() => {}); }, []);

  return (
    <section id="pricing" aria-label="Pricing" className="border-t border-border px-5 py-24 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <h2 className="font-display text-[32px] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[44px]">How much does Superoutine cost?</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Try everything free for {TRIAL_DAYS} days. After that, keep going with Pro from ${PLANS.monthly.price} a month.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ORDER.map((k) => {
            const p = PLANS[k];
            const best = k === "yearly";
            return (
              <div
                key={k}
                className={cn(
                  "flex flex-col rounded-2xl border bg-card p-6 sm:p-7",
                  best ? "border-primary/60 shadow-[0_0_0_1px_hsl(var(--primary)/0.6),var(--shadow-card)]" : "border-foreground/10 shadow-[var(--shadow-card)]"
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-semibold">{p.label}</h3>
                  {best && <span className="rounded-md bg-primary/10 px-2 py-1 text-[12px] font-medium text-primary">Best value</span>}
                </div>
                <p className="mt-4 flex items-baseline gap-1">
                  <span className="font-display text-[40px] font-semibold leading-none tabular-nums tracking-[-0.02em]">${p.price}</span>
                  <span className="text-[15px] text-muted-foreground">{p.per.trim()}</span>
                </p>
                <p className="mt-3 min-h-[2.5rem] text-sm text-muted-foreground">
                  {k === "lifetime" && spots !== null ? `${spots} of ${LIFETIME_CAP} spots left` : p.note}
                </p>
                <ul className="mt-5 flex-1 space-y-3 border-t border-border pt-5 text-[15px]">
                  {PERKS.map((x) => (
                    <li key={x} className="flex gap-3"><TickBullet />{x}</li>
                  ))}
                </ul>
                {user ? (
                  <Button className="mt-7 w-full" size="lg" variant={best ? "default" : "outline"} onClick={() => setOpen(true)}>Get {p.label}</Button>
                ) : (
                  <Button asChild className="mt-7 w-full" size="lg" variant={best ? "default" : "outline"}>
                    <Link to="/signup">Start free trial</Link>
                  </Button>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-sm text-muted-foreground">Secure payment by Razorpay in USD. Monthly and yearly plans can be cancelled anytime in Settings.</p>
      </div>
      <UpgradePrompt open={open} onOpenChange={setOpen} />
    </section>
  );
};

export default Pricing;
