import Seo from "@/seo/Seo";
import { Link } from "react-router-dom";
import { ArrowRight, Percent, Repeat, Users, Wallet, type LucideIcon } from "lucide-react";
import { MarketingShell } from "@/components/marketing/ContentPage";
import { PageHero, TickList } from "@/components/marketing/PageHero";
import { CountUp, Reveal, SectionHead } from "@/components/landing/motion";
import { Button } from "@/components/ui/button";
import { PLANS, PRO_FEATURES, type PlanKey } from "@/lib/plans";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";

const LEVELS = [
  { lvl: "Level 1", who: "Friends you invite", pct: 10 },
  { lvl: "Level 2", who: "Friends they invite", pct: 2 },
  { lvl: "Level 3", who: "One more level down", pct: 0.5 },
];

const Earn = () => {
  const { user } = useAuth();
  useEffect(() => { document.title = "Refer & Earn — Superoutine"; }, []);
  const cta = user ? "/dashboard/refer" : "/signup";

  return (
    <MarketingShell>
      <Seo title="Refer & Earn – Superoutine Referral Program" description="Earn 10% of every payment your invited friends make on Superoutine, plus 2% and 0.5% from the next two levels. Payouts start from just $10 after 30 days." path="/earn" crumbs={[{ name: "Refer & Earn", path: "/earn" }]} />
      <PageHero
        crumbs={[{ name: "Refer & Earn", path: "/earn" }]}
        title="Build habits. Earn while friends do too"
        intro="Share your link. When your friends go Pro, you earn from every payment they make, renewals included. When they invite their friends, you keep earning on three levels."
        actions={
          <Button asChild size="lg" className="btn-shine group rounded-full px-6">
            <Link to={cta}>{user ? "Get my invite link" : "Start free trial"}<ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" /></Link>
          </Button>
        }
        scene="earn"
      />

      <div className="mx-auto mt-16 max-w-6xl space-y-16 sm:mt-24">
        <section>
          <SectionHead title="Three earning levels" center />
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {LEVELS.map((l, i) => (
              <Reveal key={l.lvl} index={i} className="group relative overflow-hidden rounded-[24px] border border-border bg-card p-6 text-center">
                <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" />
                <div className="text-xs font-semibold text-muted-foreground">{l.lvl}</div>
                <div className="mt-1 font-display text-5xl font-medium text-primary"><CountUp to={l.pct} decimals={l.pct % 1 ? 1 : 0} suffix="%" /></div>
                <div className="mt-1 text-sm">{l.who}</div>
                <div className="mt-3 text-xs text-muted-foreground">${(PLANS.monthly.price * l.pct / 100).toFixed(2)} per monthly payment · ${(PLANS.yearly.price * l.pct / 100).toFixed(2)} per yearly</div>
              </Reveal>
            ))}
          </div>
        </section>

        <Reveal as="section" className="rounded-[28px] border border-border bg-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-medium">Example</h2>
          <p className="mt-2 text-sm text-muted-foreground">You invite 10 friends on yearly Pro. Each invites 5 friends, and each of those invites 2 more.</p>
          <div className="mt-5 grid gap-3 text-sm sm:grid-cols-4">
            {([["10 friends × 10%", 10 * 3.9], ["50 people × 2%", 50 * 0.78], ["100 people × 0.5%", 100 * 0.195], ["Total per year", 39 + 39 + 19.5]] as [string, number][]).map(([k, v], i) => (
              <div key={k} className={i === 3 ? "rounded-2xl bg-primary p-4 text-primary-foreground" : "rounded-2xl bg-secondary/60 p-4"}>
                <div className={i === 3 ? "text-xs text-primary-foreground/80" : "text-xs text-muted-foreground"}>{k}</div>
                <div className="font-display text-2xl font-medium"><CountUp to={v} decimals={2} prefix="$" /></div>
              </div>
            ))}
          </div>
        </Reveal>

        <section className="grid gap-4 sm:grid-cols-4">
          {([
            [Users, "Share your link", "From the Refer & Earn tab in your dashboard."],
            [Percent, "Earn on 3 levels", "10%, 2% and 0.5% of every payment."],
            [Repeat, "Renewals count", "Auto-renew payments earn you money every time."],
            [Wallet, "Cash out", "Earnings unlock after 30 days. Minimum $10 to your bank."],
          ] as [LucideIcon, string, string][]).map(([Icon, t, d], i) => (
            <Reveal key={t} index={i} className="group rounded-[24px] border border-border bg-card p-5">
              <span className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"><Icon className="h-5 w-5" /></span>
              <div className="text-sm font-semibold">{t}</div>
              <div className="mt-1 text-xs text-muted-foreground">{d}</div>
            </Reveal>
          ))}
        </section>

        <section>
          <SectionHead title="Pro pricing" center />
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {(Object.keys(PLANS) as PlanKey[]).map((k, i) => (
              <Reveal key={k} index={i} className="rounded-[24px] border border-border bg-card p-6">
                <div className="text-sm text-muted-foreground">{PLANS[k].label}</div>
                <div className="font-display text-3xl font-medium">${PLANS[k].price}<span className="text-sm text-muted-foreground">{PLANS[k].per}</span></div>
                <div className="mt-1 text-xs text-muted-foreground">{k === "lifetime" ? PLANS[k].note : `${PLANS[k].note} · auto-renews, cancel anytime`}</div>
              </Reveal>
            ))}
          </div>
          <Reveal><TickList className="mt-8 grid gap-2 sm:grid-cols-3 sm:space-y-0" items={PRO_FEATURES} /></Reveal>
          <div className="mt-10 text-center">
            <Button asChild size="lg" className="btn-shine group rounded-full px-6">
              <Link to={cta}>{user ? "Open Refer & Earn" : "Join free"}<ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" /></Link>
            </Button>
          </div>
        </section>
      </div>
    </MarketingShell>
  );
};

export default Earn;
