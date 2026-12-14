import { Bell, BookOpen, Gift, MessageCircle, Plug, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

/*
  Animated page icons for the app's page titles. Each one acts out its page once when the page
  opens and again while you hover it. Motion lives in index.css (.pi-*) and stops with reduced motion.
*/

export type PageIconName = "habits" | "analytics" | "calendar" | "todo" | "routines" | "learn" | "notifications" | "coach" | "settings" | "refer" | "claude";

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const GLYPHS: Record<PageIconName, JSX.Element> = {
  habits: (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]">
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" {...S} />
      <path className="pi-draw" d="M8 12.4l2.8 2.8L16.4 9.4" {...S} strokeWidth={2.2} pathLength={1} />
    </svg>
  ),
  analytics: (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]">
      <path d="M3.5 20.5h17" {...S} />
      {[[5, 11, 0], [10.5, 6, 1], [16, 13, 2]].map(([x, y, i]) => (
        <rect key={x} className="pi-grow" x={x} y={y} width="3.5" height={20.5 - y - 2} rx="1.2" fill="currentColor" style={{ animationDelay: `${i * 110}ms` }} />
      ))}
    </svg>
  ),
  calendar: (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]">
      <rect x="3.5" y="5" width="17" height="15.5" rx="3.5" {...S} />
      <path d="M3.5 10h17M8 3v4M16 3v4" {...S} />
      <circle className="pi-pop" cx="15.5" cy="15" r="2.4" fill="currentColor" />
    </svg>
  ),
  todo: (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]">
      {[6.5, 12, 17.5].map((y, i) => (
        <g key={y}>
          <path className="pi-draw" d={`M3.8 ${y}l1.6 1.6 2.6-2.8`} {...S} strokeWidth={2} pathLength={1} style={{ animationDelay: `${i * 160}ms` }} />
          <path d={`M11 ${y + 0.2}h9.5`} {...S} />
        </g>
      ))}
    </svg>
  ),
  routines: (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] overflow-hidden">
      <path d="M2.5 18.5h19" {...S} />
      <g className="pi-rise">
        <path d="M7 18.5a5 5 0 0 1 10 0" {...S} />
        <path d="M12 8.5v-2M5.6 11.6l-1.4-1.4M18.4 11.6l1.4-1.4" {...S} />
      </g>
    </svg>
  ),
  learn: <BookOpen className="pi-open h-[22px] w-[22px]" strokeWidth={1.8} />,
  notifications: <Bell className="pi-ring h-[22px] w-[22px]" strokeWidth={1.8} />,
  coach: (
    <span className="relative grid place-items-center">
      <MessageCircle className="h-[22px] w-[22px]" strokeWidth={1.8} />
      <span className="absolute inset-0 flex items-center justify-center gap-[2px] pb-[1px]">
        {[0, 1, 2].map((i) => <span key={i} className="pi-dot h-[3px] w-[3px] rounded-full bg-current" style={{ animationDelay: `${i * 120}ms` }} />)}
      </span>
    </span>
  ),
  settings: <Settings className="pi-turn h-[22px] w-[22px]" strokeWidth={1.8} />,
  refer: <Gift className="pi-hop h-[22px] w-[22px]" strokeWidth={1.8} />,
  claude: <Plug className="pi-plug h-[22px] w-[22px]" strokeWidth={1.8} />,
};

const TONE: Partial<Record<PageIconName, string>> = {
  analytics: "bg-chart-blue/10 text-chart-blue",
  calendar: "bg-chart-purple/10 text-chart-purple",
  routines: "bg-streak/10 text-streak",
  learn: "bg-chart-cyan/10 text-chart-cyan",
  notifications: "bg-chart-yellow/15 text-chart-yellow",
  refer: "bg-chart-pink/10 text-chart-pink",
};

export function PageIcon({ name, className }: { name: PageIconName; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("page-icon grid h-11 w-11 shrink-0 place-items-center rounded-2xl", TONE[name] ?? "bg-primary/10 text-primary", className)}>
      {GLYPHS[name]}
    </span>
  );
}
