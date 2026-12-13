import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import LiveDashboardDemo from "./LiveDashboardDemo";

const Hero = () => (
  <section aria-label="Hero" className="relative overflow-hidden px-5 pb-20 pt-28 sm:px-8 sm:pt-32 lg:flex lg:min-h-[min(100vh,880px)] lg:items-center lg:pb-24 lg:pt-24">
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-16">
      <div className="animate-fade-in">
        <h1 className="max-w-[13ch] text-balance font-display text-[40px] font-medium leading-[1.04] tracking-[-0.03em] sm:text-[56px] lg:text-[64px]">
          Build routines that stick, one tick at a time
        </h1>
        <p className="mt-6 max-w-[34rem] text-lg leading-[1.6] text-muted-foreground sm:text-xl sm:leading-[1.55]">
          Superoutine is a habit tracker with a monthly tick grid, streaks you can protect, XP levels and an AI coach that knows your progress.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button asChild size="xl" className="group">
            <Link to="/signup">
              Start free trial
              <ArrowRight className="transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </Button>
          <Button asChild size="xl" variant="outline">
            <a href="#how-it-works">See how it works</a>
          </Button>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">Every feature free during the trial. No card needed.</p>
      </div>

      <div className="animate-fade-in [animation-delay:120ms] [animation-fill-mode:both]">
        <LiveDashboardDemo />
      </div>
    </div>
  </section>
);

export default Hero;
