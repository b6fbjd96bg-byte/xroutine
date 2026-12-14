import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ArrowRight, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarketingShell } from "@/components/marketing/ContentPage";
import { PageHero } from "@/components/marketing/PageHero";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <MarketingShell>
      <PageHero
        className="min-h-[60vh]"
        title="This trail doesn't go anywhere"
        intro="The page you were looking for isn't here. It may have moved, or the link has a typo. Your habits are safe, so let's get you back on the path."
        meta={<span className="rounded-full bg-streak/10 px-2.5 py-1 font-mono text-[12px] text-streak">404 · {location.pathname}</span>}
        actions={
          <>
            <Button asChild size="lg" className="group rounded-full px-6">
              <Link to="/"><Home />Back to home</Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="group rounded-full px-5">
              <Link to="/dashboard">Open my habits<ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" /></Link>
            </Button>
          </>
        }
        scene="lost"
      />
    </MarketingShell>
  );
};

export default NotFound;
