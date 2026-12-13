import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const CTASection = () => (
  <section aria-label="Get started" className="border-t border-border px-5 py-24 sm:px-8 sm:py-28">
    <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
      <div className="max-w-2xl">
        <h2 className="font-display text-[34px] font-medium leading-[1.08] tracking-[-0.02em] sm:text-[48px]">Your first tick is a minute away</h2>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Pick a few habits, tick the ones you did today and let tomorrow start your streak.
        </p>
      </div>
      <div className="flex flex-col items-start gap-3 lg:items-end">
        <Button asChild size="xl" className="group">
          <Link to="/signup">
            Start free trial
            <ArrowRight className="transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </Button>
        <p className="text-sm text-muted-foreground">Every feature free during the trial. No card needed.</p>
      </div>
    </div>
  </section>
);

export default CTASection;
