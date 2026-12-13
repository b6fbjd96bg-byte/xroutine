import { useState } from "react";
import { Crown } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { PLANS } from "@/lib/plans";
import UpgradePrompt from "./UpgradePrompt";
import { cn } from "@/lib/utils";

/** Upsell shown in the sidebar for anyone without paid Pro (trial or free). */
const SidebarUpgrade = ({ compact }: { compact?: boolean }) => {
  const { tier, isTrial, trialDaysLeft, loading } = useSubscription();
  const [open, setOpen] = useState(false);
  if (loading || tier === "premium") return null;

  const line = isTrial ? `Trial: ${trialDaysLeft} day${trialDaysLeft === 1 ? "" : "s"} left` : "Trial ended";

  return (
    <>
      {compact ? (
        <button
          onClick={() => setOpen(true)}
          title={`${line} · Go Pro from $${PLANS.yearly.price}/yr`}
          aria-label="Go Pro"
          className="mb-2 mx-auto w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/15 transition-colors"
        >
          <Crown className="w-5 h-5" />
        </button>
      ) : (
        <div className={cn("mb-3 rounded-xl border border-border bg-card p-4")}>
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Crown className="h-4 w-4 text-primary" /> {line}
          </div>
          <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">
            Unlimited habits, AI Coach and full stats from ${PLANS.yearly.price / 12 < 4 ? (PLANS.yearly.price / 12).toFixed(2) : PLANS.monthly.price} a month
          </p>
          <button
            onClick={() => setOpen(true)}
            className="mt-3 h-9 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground shadow-[inset_0_-2px_0_hsl(0_0%_0%/0.14)] transition-colors hover:bg-primary/90 active:scale-[0.98]"
          >
            Go Pro
          </button>
        </div>
      )}
      <UpgradePrompt open={open} onOpenChange={setOpen} />
    </>
  );
};

export default SidebarUpgrade;
