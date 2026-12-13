import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

const LINKS: [string, string][] = [
  ["/features", "Features"],
  ["/pricing", "Pricing"],
  ["/ai-coach", "AI Coach"],
  ["/blog", "Blog"],
  ["/faq", "FAQ"],
  ["/earn", "Earn"],
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => { const v = window.scrollY > 8; setScrolled((p) => (p === v ? p : v)); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      aria-label="Main"
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b bg-background/90 backdrop-blur-md transition-colors duration-200",
        scrolled || mobileOpen ? "border-border" : "border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link to="/" aria-label="Superoutine home" className="rounded-md">
          <Logo />
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {LINKS.map(([to, label]) => (
            <Link key={to} to={to} className="text-[15px] text-muted-foreground transition-colors hover:text-foreground">
              {label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-5 sm:flex">
          <Link to="/login" className="text-[15px] font-medium text-foreground/80 transition-colors hover:text-foreground">
            Sign in
          </Link>
          <Button asChild size="sm" className="h-9 px-4">
            <Link to="/signup">Start free trial</Link>
          </Button>
        </div>

        <button
          type="button"
          className="-mr-2 rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground sm:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="animate-fade-in border-t border-border px-5 pb-5 pt-2 sm:hidden">
          <div className="flex flex-col">
            {LINKS.map(([to, label]) => (
              <Link key={to} to={to} onClick={() => setMobileOpen(false)} className="py-3 text-[15px] text-foreground/80 hover:text-foreground">
                {label}
              </Link>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button asChild variant="outline">
              <Link to="/login" onClick={() => setMobileOpen(false)}>Sign in</Link>
            </Button>
            <Button asChild>
              <Link to="/signup" onClick={() => setMobileOpen(false)}>Start free trial</Link>
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
