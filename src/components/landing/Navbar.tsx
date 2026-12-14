import { useState, useEffect, useRef, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";
import { SmoothScroll } from "./motion";

const LINKS: [string, string][] = [
  ["/features", "Features"],
  ["/pricing", "Pricing"],
  ["/ai-coach", "AI Coach"],
  ["/claude", "Claude"],
  ["/blog", "Blog"],
  ["/faq", "FAQ"],
  ["/earn", "Earn"],
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.current?.style.setProperty("transform", `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`);
      setScrolled((p) => (p === y > 8 ? p : y > 8));
      if (Math.abs(y - lastY) > 6) {
        const down = y > lastY && y > 320;
        setHidden((p) => (p === down ? p : down));
        lastY = y;
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <>
      <SmoothScroll />
      <nav
        aria-label="Main"
        className={cn(
          "fixed inset-x-0 top-0 z-50 animate-[nav-in_0.9s_var(--ease)_backwards] transition-[transform,background-color,border-color,box-shadow] duration-500",
          scrolled || mobileOpen
            ? "border-b border-foreground/[0.07] bg-background/75 shadow-[0_8px_30px_-12px_hsl(33_30%_20%/0.18)] backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
          hidden && !mobileOpen && "-translate-y-full"
        )}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
          <Link to="/" aria-label="Superoutine home" className="group rounded-md">
            <span className="inline-block transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-[1.04]">
              <Logo />
            </span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {LINKS.map(([to, label]) => (
              <Link
                key={to}
                to={to}
                className="group relative rounded-full px-3 py-2 text-[15px] text-muted-foreground transition-colors hover:text-foreground"
              >
                {label}
                <span className="absolute inset-x-3 bottom-1 h-[2px] origin-left scale-x-0 rounded-full bg-primary transition-transform duration-300 ease-out group-hover:scale-x-100" />
              </Link>
            ))}
          </div>

          <div className="hidden items-center gap-5 sm:flex">
            <Link to="/login" className="text-[15px] font-medium text-foreground/80 transition-colors hover:text-foreground">
              Sign in
            </Link>
            <Button asChild size="sm" className="btn-shine group h-9 rounded-full px-4">
              <Link to="/signup">
                Start free trial
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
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

        {/* Reading progress */}
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden">
          <span ref={bar} className="block h-full origin-left bg-gradient-to-r from-primary via-chart-yellow to-streak" style={{ transform: "scaleX(0)" }} />
        </span>

        {mobileOpen && (
          <div className="border-t border-border px-5 pb-5 pt-2 sm:hidden">
            <div className="flex flex-col">
              {LINKS.map(([to, label], i) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className="rise-load py-3 text-[17px] text-foreground/85 hover:text-foreground"
                  style={{ "--d": `${i * 50}ms` } as CSSProperties}
                >
                  {label}
                </Link>
              ))}
            </div>
            <div className="rise-load mt-3 grid grid-cols-2 gap-3" style={{ "--d": "300ms" } as CSSProperties}>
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
    </>
  );
};

export default Navbar;
