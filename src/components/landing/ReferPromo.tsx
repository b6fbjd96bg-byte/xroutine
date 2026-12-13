import { Link } from "react-router-dom";
import { Gift, HeartHandshake, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

const STEPS = [
  { icon: HeartHandshake, text: "Invite someone you care about" },
  { icon: Gift, text: "They go Pro, you earn 10% of every payment" },
  { icon: Wallet, text: "Cash out to your bank from $10" },
];

const ReferPromo = () => (
  <section aria-label="Refer and earn" className="px-5 pb-24 sm:px-8 sm:pb-28">
    <div className="mx-auto grid max-w-6xl gap-10 rounded-2xl border border-foreground/10 bg-card p-8 shadow-[var(--shadow-card)] sm:p-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
      <div>
        <p className="text-sm font-medium text-primary">Refer and earn</p>
        <h2 className="mt-3 font-display text-[30px] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[40px]">Better habits are better together</h2>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
          Bring your partner, best friend or gym buddy. Keep each other on track, and earn 10% of every Pro payment they make.
        </p>
        <Button asChild size="lg" className="mt-8">
          <Link to="/signup">Start together for free</Link>
        </Button>
      </div>
      <ul className="divide-y divide-border rounded-xl border border-border">
        {STEPS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-4 px-5 py-4 text-[15px]">
            <Icon className="h-[18px] w-[18px] shrink-0 text-muted-foreground" strokeWidth={1.75} />
            {text}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default ReferPromo;
