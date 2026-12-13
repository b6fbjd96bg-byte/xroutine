import {
  createElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";

/*
  A small motion kit for the marketing pages, with no animation library:
  CSS does the animating, these helpers only decide when.
  Everything here touches window only inside effects, so prerendering stays safe.
*/

declare global {
  interface Window { __motionReady?: boolean }
}
if (typeof window !== "undefined") window.__motionReady = true;

const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => typeof window !== "undefined" && window.matchMedia?.("(pointer: fine)").matches;

/* ---------- Reveal on scroll ---------- */

let revealObserver: IntersectionObserver | null = null;
const getRevealObserver = () => {
  if (revealObserver || typeof IntersectionObserver === "undefined") return revealObserver;
  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.setAttribute("data-in", "");
        revealObserver?.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0 }
  );
  return revealObserver;
};

/** Marks the element with data-in the first time it scrolls into view. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = getRevealObserver();
    if (!io) { el.setAttribute("data-in", ""); return; }
    io.observe(el);
    return () => io.unobserve(el);
  }, []);
  return ref;
}

type RevealProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  variant?: "up" | "fade" | "left" | "right" | "scale" | "tilt";
  delay?: number;
  index?: number;
  children?: ReactNode;
  [key: `data-${string}`]: unknown;
};

export function Reveal({ as = "div", variant = "up", delay = 0, index, style, ...rest }: RevealProps) {
  const ref = useReveal<HTMLElement>();
  return createElement(as, {
    ref,
    "data-reveal": variant,
    style: { ...style, "--d": `${delay}ms`, "--i": index ?? 0 } as CSSProperties,
    ...rest,
  });
}

/** True while the element is on screen (for loops that should pause off screen). */
export function useInView<T extends HTMLElement>(ref: RefObject<T>, rootMargin = "0px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}

/* ---------- Split headline ---------- */

/**
  Splits a headline into words that rise out of a mask.
  Wrap a word in *stars* to color it with the accent.
  onLoad plays it on first paint (for the hero); otherwise it plays when scrolled into view.
*/
export function SplitText({
  text,
  as = "h2",
  className,
  delay = 0,
  onLoad = false,
  accentClassName = "text-primary",
  after,
  id,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  onLoad?: boolean;
  accentClassName?: string;
  after?: (word: string, index: number) => ReactNode;
  id?: string;
}) {
  const ref = useReveal<HTMLElement>();
  const words = text.split(" ");
  return createElement(
    as,
    {
      ref: onLoad ? undefined : ref,
      id,
      "data-split": onLoad ? undefined : "",
      className: cn(onLoad && "split-load", className),
      style: { "--d": `${delay}ms` } as CSSProperties,
    },
    words.map((raw, i) => {
      const accent = /^\*.+\*[,.]?$/.test(raw);
      const word = raw.replace(/\*/g, "");
      return (
        <span key={i}>
          <span className="split-word" style={{ "--w": i } as CSSProperties}>
            <span className={accent ? accentClassName : undefined}>{word}</span>
          </span>
          {after?.(word, i)}
          {i < words.length - 1 ? " " : null}
        </span>
      );
    })
  );
}

/* ---------- Scroll progress ---------- */

type ProgressMode = "through" | "sticky" | "enter";
type Tracked = { el: HTMLElement; mode: ProgressMode; last: number; cb?: (p: number) => void };
const tracked = new Set<Tracked>();
let frame = 0;
const measure = () => {
  frame = 0;
  const vh = window.innerHeight;
  tracked.forEach((t) => {
    const r = t.el.getBoundingClientRect();
    let p: number;
    if (t.mode === "sticky") p = -r.top / Math.max(1, r.height - vh);
    else if (t.mode === "enter") p = (vh - r.top) / vh;
    else p = (vh - r.top) / (vh + r.height);
    p = Math.min(1, Math.max(0, p));
    if (Math.abs(p - t.last) < 0.0005) return;
    t.last = p;
    t.el.style.setProperty("--p", p.toFixed(4));
    t.cb?.(p);
  });
};
const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };

/**
  Writes the element's scroll progress to the CSS variable --p (0 to 1).
  through: from entering at the bottom to leaving at the top.
  sticky: across a tall section whose child sticks to the viewport.
  enter: from entering at the bottom until its top reaches the top.
*/
export function useScrollProgress<T extends HTMLElement>(mode: ProgressMode = "through", onProgress?: (p: number) => void) {
  const ref = useRef<T>(null);
  const cb = useRef(onProgress);
  cb.current = onProgress;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const t: Tracked = { el, mode, last: -1, cb: (p) => cb.current?.(p) };
    if (tracked.size === 0) {
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
    }
    tracked.add(t);
    schedule();
    return () => {
      tracked.delete(t);
      if (tracked.size === 0) {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
      }
    };
  }, [mode]);
  return ref;
}

/* ---------- Smooth wheel scrolling ---------- */

/**
  Eases mouse-wheel scrolling and in-page anchor jumps, the way the reference studio sites feel.
  Touch, keyboard, reduced motion and scrollable panels keep native scrolling.
*/
export function SmoothScroll() {
  useEffect(() => {
    if (prefersReduced() || !finePointer()) return;
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    let target = window.scrollY;
    let current = target;
    let running = false;
    let raf = 0;
    let last = 0;
    const max = () => root.scrollHeight - window.innerHeight;

    const loop = (now: number) => {
      const dt = Math.min(64, now - (last || now - 16));
      last = now;
      current += (target - current) * (1 - Math.pow(0.88, dt / 16.67));
      if (Math.abs(target - current) < 0.4) { current = target; running = false; }
      window.scrollTo(0, current);
      if (running) raf = requestAnimationFrame(loop);
      else last = 0;
    };
    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(loop); } };

    const scrollsInside = (node: EventTarget | null, dy: number) => {
      let el = node instanceof Element ? node : null;
      while (el && el !== document.body && el !== root) {
        if (el instanceof HTMLElement) {
          if (el.hasAttribute("data-native-scroll")) return true;
          const oy = getComputedStyle(el).overflowY;
          if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) {
            if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
          }
        }
        el = el.parentElement;
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (document.body.hasAttribute("data-scroll-locked") || getComputedStyle(document.body).overflow === "hidden") return;
      if (scrollsInside(e.target, e.deltaY)) return;
      e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      if (!running) current = target = window.scrollY;
      target = Math.max(0, Math.min(max(), target + dy));
      start();
    };
    const onScroll = () => { if (!running) current = target = window.scrollY; };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]');
      const id = a?.getAttribute("href")?.slice(1);
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      e.preventDefault();
      const offset = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      current = window.scrollY;
      target = Math.max(0, Math.min(max(), el.getBoundingClientRect().top + window.scrollY - offset));
      history.pushState(null, "", `#${id}`);
      start();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
      root.style.scrollBehavior = prev;
    };
  }, []);
  return null;
}

/* ---------- Pointer effects ---------- */

/** A soft ring that trails the mouse and grows over things you can click. Desktop only. */
export function CursorFollower() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced() || !finePointer()) return;
    let x = 0, y = 0, s = 1, tx = 0, ty = 0, ts = 1;
    let raf = 0;
    let shown = false;
    const loop = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      s += (ts - s) * 0.18;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${s})`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(ts - s) > 0.1 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) { shown = true; x = tx; y = ty; el.style.opacity = "1"; }
      ts = (e.target as Element | null)?.closest?.("a, button, input, label, [data-cursor]") ? 1.9 : 1;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const hide = () => { shown = false; el.style.opacity = "0"; };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] hidden h-8 w-8 rounded-full border-2 border-white opacity-0 mix-blend-difference transition-opacity duration-300 md:block"
    />
  );
}

/** Pulls its child a few pixels toward the pointer. */
export function Magnetic({ children, strength = 0.3, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const move = (e: ReactPointerEvent<HTMLSpanElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || prefersReduced()) return;
    const r = el.getBoundingClientRect();
    const x = Math.max(-12, Math.min(12, (e.clientX - (r.left + r.width / 2)) * strength));
    const y = Math.max(-10, Math.min(10, (e.clientY - (r.top + r.height / 2)) * strength));
    el.style.setProperty("--tx", `${x}px`);
    el.style.setProperty("--ty", `${y}px`);
    el.setAttribute("data-active", "");
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--tx", "0px");
    el.style.setProperty("--ty", "0px");
    el.removeAttribute("data-active");
  };
  return (
    <span ref={ref} className={cn("magnetic", className)} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </span>
  );
}

/** Handlers that tilt an element in 3D toward the pointer and move its glare. */
export function useTilt<T extends HTMLElement>(max = 7) {
  const ref = useRef<T>(null);
  const onPointerMove = (e: ReactPointerEvent<T>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || prefersReduced()) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${(px - 0.5) * max * 2}deg`);
    el.style.setProperty("--rx", `${(0.5 - py) * max * 2}deg`);
    el.style.setProperty("--gx", `${px * 100}%`);
    el.style.setProperty("--gy", `${py * 100}%`);
    el.setAttribute("data-active", "");
  };
  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.removeAttribute("data-active");
  };
  return { ref, onPointerMove, onPointerLeave };
}

/** Moves a .spot card's light to the pointer. */
export const spotlight = (e: ReactPointerEvent<HTMLElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
};

/* ---------- Numbers ---------- */

/** Counts up to `to` the first time it scrolls into view. Renders the final value on the server. */
export function CountUp({
  to,
  decimals = 0,
  duration = 1500,
  prefix = "",
  suffix = "",
  className,
}: {
  to: number;
  decimals?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (v: number) =>
    prefix + v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced() || typeof IntersectionObserver === "undefined") return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return; // already on screen: keep the real value
    el.textContent = fmt(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const k = Math.min(1, (t - t0) / duration);
          el.textContent = fmt(to * (1 - Math.pow(1 - k, 3)));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); el.textContent = fmt(to); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, decimals, duration, prefix, suffix]);
  return <span ref={ref} className={cn("tabular-nums", className)}>{fmt(to)}</span>;
}

/** Section heading block used across the landing page. */
export function SectionHead({
  eyebrow,
  title,
  body,
  className,
  center = false,
}: {
  eyebrow?: string;
  title: string;
  body?: ReactNode;
  className?: string;
  center?: boolean;
}) {
  return (
    <div className={cn("max-w-2xl", center && "mx-auto text-center", className)}>
      {eyebrow && (
        <Reveal as="p" variant="fade" className={cn("mb-4 inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-card/70 px-3 py-1 text-[13px] font-medium text-foreground/80 backdrop-blur", center && "mx-auto")}>
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          {eyebrow}
        </Reveal>
      )}
      <SplitText text={title} className="font-display text-[34px] font-medium leading-[1.05] tracking-[-0.025em] sm:text-[48px] lg:text-[56px]" />
      {body && (
        <Reveal as="p" delay={250} className="mt-5 text-lg leading-relaxed text-muted-foreground">
          {body}
        </Reveal>
      )}
    </div>
  );
}
