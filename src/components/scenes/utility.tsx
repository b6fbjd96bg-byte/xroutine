import { BookOpen, Check, Flame, KeyRound, ListChecks, Mail, MousePointer2, Smile, Wallet, Zap } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";
import { Card, Chip, Line, Tick, css, shown, useMotionOK, useSteps, type SceneProps } from "./kit";

const BOUNCE = "cubic-bezier(0.34, 1.56, 0.64, 1)";

/* ---------- Privacy: your data goes in, the lock closes ---------- */

const DATA = [
  { icon: ListChecks, label: "Habits", x: 14, y: 22 },
  { icon: BookOpen, label: "Journal", x: 86, y: 22 },
  { icon: Smile, label: "Mood", x: 12, y: 74 },
  { icon: Check, label: "Tasks", x: 88, y: 74 },
];

export function PrivacyScene({ on }: SceneProps) {
  const step = useSteps(3, [1300, 900, 800], 3000, on);
  const locked = step >= 2;
  return (
    <>
      <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full">
        <path d="M200,40 L290,72 L290,150 C290,212 252,252 200,276 C148,252 110,212 110,150 L110,72 Z" className="fill-primary/10 stroke-primary" strokeWidth="4" strokeLinejoin="round" />
        <path d="M200,40 L290,72 L290,150 C290,212 252,252 200,276" fill="none" className="stroke-primary/40" strokeWidth="4" />
        <g className="transition-transform duration-500" style={{ transform: `translateY(${locked ? 0 : -16}px)`, transitionTimingFunction: BOUNCE }}>
          <path d="M176,152 L176,128 C176,100 224,100 224,128 L224,152" fill="none" className="stroke-foreground/80" strokeWidth="9" strokeLinecap="round" />
        </g>
        <rect x="160" y="146" width="80" height="64" rx="12" className="fill-foreground" />
        <circle cx="200" cy="172" r="8" className={cn("transition-colors duration-500", locked ? "fill-primary" : "fill-background")} />
        <rect x="196" y="176" width="8" height="16" rx="3" className={cn("transition-colors duration-500", locked ? "fill-primary" : "fill-background")} />
      </svg>
      {DATA.map(({ icon: Icon, label, x, y }, i) => {
        const inside = step >= 1;
        return (
          <div
            key={label}
            className="absolute -translate-x-1/2 -translate-y-1/2 transition-[left,top,opacity,transform] duration-700"
            style={{ left: `${inside ? 50 : x}%`, top: `${inside ? 56 : y}%`, opacity: inside ? 0 : 1, transform: `translate(-50%, -50%) scale(${inside ? 0.4 : 1})`, transitionDelay: `${i * 90}ms` }}
          >
            <Chip><Icon className="h-3.5 w-3.5 text-primary" />{label}</Chip>
          </div>
        );
      })}
      <Chip className={cn(shown(step >= 3), "absolute bottom-[6%] left-1/2 -translate-x-1/2 border-primary/30 text-primary")}><Check className="h-3 w-3" strokeWidth={3} />Only you can see this</Chip>
    </>
  );
}

/* ---------- Terms: a page fills in and gets signed ---------- */

const TERMS = [["92%", "84%", "88%", "62%"], ["90%", "74%", "82%"]];
const KEY_LINES = [1, 5];

export function TermsScene({ on }: SceneProps) {
  const step = useSteps(9, [240, 240, 240, 240, 240, 240, 240, 1100, 700], 3000, on);
  let n = 0;
  return (
    <div className="absolute inset-0 grid place-items-center p-[7%]">
      <Card className="relative h-full w-[64%] p-4 sm:p-5">
        <span className="block h-2.5 w-1/2 rounded-full bg-foreground/70" />
        {TERMS.map((para, pi) => (
          <div key={pi} className="mt-4">
            {pi > 0 && <span className="mb-3 block h-2 w-1/3 rounded-full bg-foreground/35" />}
            <div className="space-y-2.5">
              {para.map((w) => {
                const i = n++;
                const read = step > i;
                return (
                  <div key={i} className="relative">
                    <span className={cn("absolute -left-2.5 top-0 h-[6px] w-[3px] rounded-full bg-primary transition-opacity duration-200", step === i + 1 && step <= 7 ? "opacity-100" : "opacity-0")} />
                    {KEY_LINES.includes(i) && (
                      <span className={cn("absolute -inset-y-[3px] -left-1 origin-left rounded-[3px] bg-chart-yellow/40 transition-transform duration-300 ease-out", read ? "scale-x-100" : "scale-x-0")} style={{ width: `calc(${w} + 8px)` }} />
                    )}
                    <Line w={w} className={cn("relative", read && "bg-foreground/20")} />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <svg viewBox="0 0 160 50" className="absolute bottom-[9%] left-[10%] w-[52%]">
          <path d="M4,36 C18,6 26,6 24,30 C22,46 34,40 44,22 C50,12 54,30 62,30 C72,30 74,14 84,18 C94,22 92,36 104,34 C116,32 124,20 156,22" fill="none" className="stroke-chart-blue transition-[stroke-dashoffset] [transition-duration:1100ms] ease-out" strokeWidth="2.6" strokeLinecap="round" pathLength="100" strokeDasharray="100" style={{ strokeDashoffset: step >= 8 ? 0 : 100 }} />
          <path d="M4,46 L156,46" className="stroke-foreground/15" strokeWidth="1.5" />
        </svg>
        <div
          className="absolute bottom-[8%] right-[8%] grid h-[22%] aspect-square place-items-center rounded-full border-[3px] border-primary text-primary transition-[opacity,transform] duration-500"
          style={{ transitionTimingFunction: BOUNCE, opacity: step >= 9 ? 1 : 0, transform: step >= 9 ? "rotate(-12deg) scale(1)" : "rotate(-30deg) scale(1.8)" }}
        >
          <span className="flex flex-col items-center text-[10px] font-semibold leading-none"><Check className="mb-0.5 h-4 w-4" strokeWidth={3} />Agreed</span>
        </div>
      </Card>
    </div>
  );
}

/* ---------- Refunds: a coin travels back to you ---------- */

export function RefundsScene({ on }: SceneProps) {
  const motion = useMotionOK();
  const step = useSteps(2, [1400, 1400], 2600, on);
  return (
    <>
      <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full">
        <path id="sc-refund-arc" d="M104,118 C150,30 250,30 296,118" fill="none" className="stroke-foreground/20" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
        <path d="M282,104 L298,122 L276,126" fill="none" className="stroke-foreground/30" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {motion && on && (
          <g>
            <circle r="14" className="fill-chart-yellow stroke-card" strokeWidth="3" />
            <text y="5" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff" style={{ fontFamily: "Figtree, sans-serif" }}>$</text>
            <animateMotion dur="2.4s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.7;1" calcMode="spline" keySplines="0.4 0 0.2 1;0 0 1 1">
              <mpath href="#sc-refund-arc" />
            </animateMotion>
          </g>
        )}
      </svg>
      <div className="absolute left-[16%] top-[36%] flex -translate-x-1/2 flex-col items-center gap-1.5">
        <Card className="grid h-14 w-14 place-items-center rounded-2xl"><LogoMark className="h-8 w-8" /></Card>
        <span className="text-[11px] font-medium text-muted-foreground">Superoutine</span>
      </div>
      <div className="absolute right-[16%] top-[36%] flex translate-x-1/2 flex-col items-center gap-1.5">
        <Card className="grid h-14 w-14 place-items-center rounded-2xl"><Wallet className="h-7 w-7 text-chart-blue" /></Card>
        <span className="text-[11px] font-medium text-muted-foreground">Your card</span>
      </div>
      <Card className="absolute inset-x-[14%] bottom-[9%] p-3.5">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-semibold">Refund approved</span>
          <span className="text-muted-foreground">5 to 7 business days</span>
        </div>
        <div className="mt-2.5 flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
              <span className="block h-full origin-left rounded-full bg-primary transition-transform duration-700" style={{ transform: `scaleX(${step > i ? 1 : step === i ? 0.4 : 0})` }} />
            </span>
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground"><span>Requested</span><span>Approved</span><span>Back on your card</span></div>
      </Card>
    </>
  );
}

/* ---------- Shipping: nothing to ship, Pro arrives instantly ---------- */

export function ShippingScene({ on }: SceneProps) {
  const motion = useMotionOK();
  const run = motion && on;
  return (
    <>
      <svg key={run ? "run" : "still"} viewBox="0 0 400 320" className="absolute inset-0 h-full w-full">
        <path id="sc-ship-path" d="M44,236 C110,120 170,250 230,150 C262,98 288,96 312,110" fill="none" className="stroke-foreground/20" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
        {run && (
          <g>
            <path d="M-14,-9 L16,0 L-14,9 L-8,0 Z" className="fill-chart-blue" />
            <path d="M-8,0 L16,0" className="stroke-card" strokeWidth="1.5" />
            <animateMotion dur="3.2s" repeatCount="indefinite" rotate="auto" keyPoints="0;1;1" keyTimes="0;0.62;1" calcMode="spline" keySplines="0.45 0 0.25 1;0 0 1 1">
              <mpath href="#sc-ship-path" />
            </animateMotion>
            <animate attributeName="opacity" dur="3.2s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.08;0.58;0.64;1" />
          </g>
        )}
      </svg>
      <div className="absolute right-[8%] top-[22%] w-[34%]">
        <Card className="relative p-3">
          <div className="flex items-center gap-2"><LogoMark className="h-5 w-5" /><span className="text-[12px] font-semibold">Superoutine</span></div>
          <div className="mt-2 space-y-1.5"><Line w="80%" /><Line w="60%" /></div>
          <span className={cn("absolute -right-2 -top-3 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground", run && "sc-arrive")}>
            <Check className="h-3 w-3" strokeWidth={3} />Pro unlocked
          </span>
        </Card>
      </div>
      <Chip className="absolute bottom-[8%] left-[8%]"><Zap className="h-3.5 w-3.5 text-chart-yellow" />Delivered instantly, worldwide</Chip>
    </>
  );
}

/* ---------- Contact: a letter comes out, replies come back ---------- */

export function ContactScene({ on }: SceneProps) {
  const step = useSteps(4, [800, 900, 1000, 1000], 3000, on);
  const open = step >= 1;
  return (
    <>
      <div className="absolute left-1/2 top-[56%] h-[40%] w-[52%] -translate-x-1/2 -translate-y-1/2 [perspective:700px]">
        <span className="absolute -bottom-[7%] inset-x-[6%] h-[12%] rounded-[50%] bg-foreground/10 blur-md" />
        {/* letter */}
        <div className="absolute inset-x-[8%] top-[6%] z-[1] h-[80%] rounded-lg border border-border bg-card p-3 transition-transform duration-700" style={{ transform: `translateY(${step >= 2 ? -58 : 0}%)`, transitionTimingFunction: BOUNCE }}>
          <span className="block h-2 w-1/2 rounded-full bg-primary/60" />
          <div className="mt-2.5 space-y-1.5"><Line w="90%" /><Line w="76%" /><Line w="84%" /></div>
        </div>
        {/* envelope */}
        <svg viewBox="0 0 200 120" className="absolute inset-0 z-[2] h-full w-full overflow-visible">
          <path d="M0,10 L100,70 L200,10 L200,120 L0,120 Z" className="fill-chart-yellow" />
          <path d="M0,120 L80,62 M200,120 L120,62" className="stroke-black/10" strokeWidth="2" />
        </svg>
        <svg viewBox="0 0 200 120" className="absolute inset-0 h-full w-full origin-top overflow-visible transition-transform duration-500" style={{ transform: `rotateX(${open ? 180 : 0}deg)`, zIndex: open ? 0 : 3 }}>
          <path d="M0,10 L100,74 L200,10 Z" className="fill-[#d99a16]" />
          <g className="transition-opacity duration-200" style={{ opacity: open ? 0 : 1 }}>
            <circle cx="100" cy="64" r="11" className="fill-primary" />
            <path d="M95,64 L99,68 L106,60" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      </div>
      <Chip className={cn(shown(step >= 3, "translate-y-2 scale-90 opacity-0"), "absolute left-[8%] top-[10%]")}><Mail className="h-3.5 w-3.5 text-primary" />Question about billing</Chip>
      <Chip className={cn(shown(step >= 4, "translate-y-2 scale-90 opacity-0"), "absolute right-[8%] top-[22%] border-primary/30 text-primary")}><Check className="h-3 w-3" strokeWidth={3} />Sorted, thanks</Chip>
      <Chip className="absolute bottom-[6%] left-1/2 -translate-x-1/2 text-muted-foreground">Replies within 24 hours</Chip>
    </>
  );
}

/* ---------- Earn: invites grow into a tree, earnings flow back up ---------- */

const ME = { x: 200, y: 48 };
const L1 = [{ x: 92, y: 140 }, { x: 200, y: 140 }, { x: 308, y: 140 }];
const L2 = [56, 128, 168, 232, 272, 344].map((x, i) => ({ x, y: 224, p: L1[Math.floor(i / 2)] }));
const L3 = [36, 68, 104, 136, 172, 204, 240, 272, 308, 336].map((x) => ({ x, y: 288 }));
const UP = (p: { x: number; y: number }, r: number) => ({ x: p.x, y: p.y + r });
const AV = ["fill-chart-pink", "fill-chart-purple", "fill-chart-blue", "fill-chart-yellow", "fill-chart-cyan", "fill-chart-green"];

export function EarnScene({ on }: SceneProps) {
  const motion = useMotionOK();
  const step = useSteps(3, [800, 800, 800], 4200, on);
  const edge = (a: { x: number; y: number }, b: { x: number; y: number }) => `M${b.x},${b.y} C${b.x},${(a.y + b.y) / 2} ${a.x},${(a.y + b.y) / 2} ${a.x},${a.y}`;
  return (
    <>
      <svg viewBox="14 0 400 320" className="absolute inset-0 h-full w-full">
        {/* empty seats waiting for friends */}
        {L1.map((n, i) => <path key={i} d={edge(UP(ME, 22), UP(n, -18))} fill="none" className="stroke-foreground/15" strokeWidth="1.5" strokeDasharray="3 5" />)}
        {L2.map((n, i) => <path key={i} d={edge(UP(n.p, 16), UP(n, -13))} fill="none" className="stroke-foreground/10" strokeWidth="1.5" strokeDasharray="3 5" />)}
        {L1.map((n, i) => <circle key={i} cx={n.x} cy={n.y} r="18" className="fill-card stroke-foreground/20" strokeWidth="1.5" strokeDasharray="4 4" />)}
        {L2.map((n, i) => <circle key={i} cx={n.x} cy={n.y} r="13" className="fill-card stroke-foreground/15" strokeWidth="1.5" strokeDasharray="3 4" />)}
        {/* edges draw from you down to each friend */}
        {L1.map((n, i) => <path key={i} id={`sc-e1-${i}`} d={edge(UP(ME, 22), UP(n, -18))} fill="none" className="stroke-primary/50 transition-[stroke-dashoffset] duration-700" strokeWidth="2.5" pathLength="1" strokeDasharray="1" style={{ strokeDashoffset: step >= 1 ? 0 : -1 }} />)}
        {L2.map((n, i) => <path key={i} id={`sc-e2-${i}`} d={edge(UP(n.p, 16), UP(n, -13))} fill="none" className="stroke-primary/35 transition-[stroke-dashoffset] duration-700" strokeWidth="2" pathLength="1" strokeDasharray="1" style={{ strokeDashoffset: step >= 2 ? 0 : -1, transitionDelay: `${i * 60}ms` }} />)}
        {L3.map((n, i) => <circle key={i} cx={n.x} cy={n.y} r="5" className={cn("fill-foreground/15 transition-opacity duration-500", step >= 3 ? "opacity-100" : "opacity-0")} style={{ transitionDelay: `${i * 40}ms` }} />)}
        {L2.map((n, i) => (
          <g key={i} className="transition-[opacity,transform] duration-500" style={{ opacity: step >= 2 ? 1 : 0, transformBox: "fill-box", transformOrigin: "center", transform: `scale(${step >= 2 ? 1 : 0.4})`, transitionDelay: `${i * 60}ms` }}>
            <circle cx={n.x} cy={n.y} r="13" className={AV[(i + 2) % 6]} />
          </g>
        ))}
        {L1.map((n, i) => (
          <g key={i} className="transition-[opacity,transform] duration-500" style={{ opacity: step >= 1 ? 1 : 0, transformBox: "fill-box", transformOrigin: "center", transform: `scale(${step >= 1 ? 1 : 0.4})`, transitionDelay: `${i * 90}ms` }}>
            <circle cx={n.x} cy={n.y} r="18" className={AV[i]} />
            <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff" style={{ fontFamily: "Figtree, sans-serif" }}>{"AMR"[i]}</text>
          </g>
        ))}
        <circle cx={ME.x} cy={ME.y} r="24" className="fill-primary" />
        <text x={ME.x} y={ME.y + 5} textAnchor="middle" fontSize="13" fontWeight="600" className="fill-primary-foreground" style={{ fontFamily: "Figtree, sans-serif" }}>You</text>
        {motion && on && step >= 2 && L1.map((_, i) => (
          <circle key={i} r="5.5" className="fill-chart-yellow stroke-card" strokeWidth="2">
            <animateMotion dur="2.2s" begin={`${i * 0.5}s`} repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1" calcMode="linear"><mpath href={`#sc-e1-${i}`} /></animateMotion>
          </circle>
        ))}
        {motion && on && step >= 3 && L2.map((_, i) => (
          <circle key={i} r="4" className="fill-chart-yellow stroke-card" strokeWidth="1.5">
            <animateMotion dur="1.8s" begin={`${0.3 + i * 0.35}s`} repeatCount="indefinite"><mpath href={`#sc-e2-${i}`} /></animateMotion>
          </circle>
        ))}
      </svg>
      {[["10%", 44, 1], ["2%", 70, 2], ["0.5%", 90, 3]].map(([p, y, at]) => (
        <span key={p as string} className={cn(shown(step >= (at as number), "translate-x-2 opacity-0"), "absolute right-[3%] -translate-y-1/2 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary")} style={{ top: `${y}%` }}>{p}</span>
      ))}
    </>
  );
}

/* ---------- Sign in: today's ticks are waiting ---------- */

const ROWS = [
  { name: "Run", c: "bg-chart-pink", days: [1, 1, 0, 1, 1, 1] },
  { name: "Read", c: "bg-chart-purple", days: [1, 1, 1, 1, 0, 1] },
  { name: "Water", c: "bg-chart-blue", days: [1, 1, 1, 1, 1, 1] },
  { name: "Meditate", c: "bg-chart-green", days: [0, 1, 1, 1, 1, 1] },
];

export function SignInScene({ on }: SceneProps) {
  const step = useSteps(4, [900, 700, 900, 700], 2600, on);
  const cursor = step === 0 ? { l: 70, t: 92 } : step <= 2 ? { l: 88, t: 41 } : { l: 88, t: 55 };
  const streak = 12 + (step >= 4 ? 1 : 0);
  return (
    <>
      <Card className="absolute inset-x-[9%] top-[12%] p-3.5 sm:p-4">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-semibold">This week</p>
          <Chip className="py-0.5"><Flame className="flicker h-3.5 w-3.5 text-streak" /><span key={streak} className="pop-in tabular-nums">{streak}</span> days</Chip>
        </div>
        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-2 pl-[30%] text-[9px] text-muted-foreground">{"MTWTFSS".split("").map((d, i) => <span key={i} className="w-4 text-center sm:w-5">{d}</span>)}</div>
          {ROWS.map((r, ri) => {
            const today = ri === 0 ? step >= 2 : ri === 1 ? step >= 4 : ri === 2;
            return (
              <div key={r.name} className="flex items-center gap-2">
                <span className="flex w-[28%] items-center gap-1.5 truncate text-[12px]"><span className={cn("h-2 w-2 rounded-full", r.c)} />{r.name}</span>
                {r.days.map((d, i) => <Tick key={i} size="sm" on={!!d} className="sm:h-5 sm:w-5" />)}
                <span className={cn("relative rounded-[6px]", !today && "today-pulse")}>
                  <Tick size="sm" on={today} className={cn("sm:h-5 sm:w-5", !today && "border-dashed border-primary/50")} />
                  {today && ri < 2 && <span className="xp-float text-[10px] font-semibold text-primary">+10 XP</span>}
                </span>
              </div>
            );
          })}
        </div>
      </Card>
      <MousePointer2 className="absolute h-5 w-5 fill-foreground text-card transition-[left,top] duration-700 ease-out" style={{ left: `${cursor.l}%`, top: `${cursor.t}%` }} />
      <Chip className="absolute bottom-[8%] left-[9%]"><Zap className="h-3.5 w-3.5 text-chart-yellow" />Level 7, 2,380 XP</Chip>
    </>
  );
}

/* ---------- Sign up: day 1 of a 21-day trail ---------- */

const TRAIL21 = Array.from({ length: 21 }, (_, i) => {
  const t = i / 20;
  return { x: 46 + t * 300, y: 250 - t * 170 + Math.sin(t * Math.PI * 3) * 34 };
});

export function SignUpScene() {
  return (
    <>
      <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full">
        <path d={`M${TRAIL21.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" L")}`} fill="none" className="stroke-foreground/10" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        {TRAIL21.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={i === 0 ? 8 : 5} className={cn(i === 0 ? "fill-primary" : "sc-wave fill-foreground/25")} style={css({ "--d": `${i * 90}ms` })} />
        ))}
        {/* flag at day 21 */}
        <g transform={`translate(${TRAIL21[20].x} ${TRAIL21[20].y})`}>
          <line x1="0" y1="0" x2="0" y2="-40" className="stroke-foreground/70" strokeWidth="3" strokeLinecap="round" />
          <path d="M1,-39 Q16,-36 28,-30 Q16,-24 1,-20 Z" className="flag-wave fill-streak" />
          <text x="-6" y="22" textAnchor="middle" fontSize="13" fontWeight="600" className="fill-foreground" style={{ fontFamily: "Figtree, sans-serif" }}>Day 21</text>
        </g>
        {/* the hiker at day 1 */}
        <g transform={`translate(${TRAIL21[0].x} ${TRAIL21[0].y - 6}) scale(1.6)`}>
          <g className="sc-bob-soft">
          <rect x="-3.2" y="-14" width="4" height="14" rx="2" fill="#2d2b3a" />
          <rect x="-0.6" y="-14" width="4" height="14" rx="2" fill="#3c3a4c" />
          <rect x="-11" y="-28" width="7" height="13" rx="3" fill="#ef6f4a" />
          <rect x="-6.5" y="-29" width="12" height="17" rx="5" fill="#1c7d50" />
          <circle cx="0" cy="-34.5" r="5.8" fill="#f1c7a1" />
          <path d="M-6,-35.5 a6,6 0 0 1 12,0 z" fill="#2d2b3a" />
          <circle cx="0" cy="-42" r="1.8" fill="#ef6f4a" />
          </g>
        </g>
      </svg>
      <Chip className="absolute left-[6%] top-[44%] border-primary/30 text-primary"><span className="relative grid h-2 w-2 place-items-center text-primary"><span className="ping-dot" /><span className="h-2 w-2 rounded-full bg-primary" /></span>You start here</Chip>
      <Chip className="absolute right-[6%] top-[8%]">21 days free, every feature</Chip>
    </>
  );
}

/* ---------- Password: the key turns, the lock opens ---------- */

export function KeyScene({ on }: SceneProps) {
  const step = useSteps(4, [800, 700, 700, 600], 2600, on);
  return (
    <>
      <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full">
        <g className="transition-transform duration-500" style={{ transform: `translateY(${step >= 3 ? -22 : 0}px)`, transitionTimingFunction: BOUNCE }}>
          <path d="M226,150 L226,118 C226,84 290,84 290,118 L290,150" fill="none" className="stroke-foreground/75" strokeWidth="12" strokeLinecap="round" />
        </g>
        <rect x="206" y="142" width="104" height="92" rx="18" className={cn("transition-colors duration-500", step >= 4 ? "fill-primary" : "fill-foreground")} />
        <circle cx="258" cy="182" r="9" className="fill-background" />
        <rect x="254" y="186" width="8" height="20" rx="3" className="fill-background" />
      </svg>
      <div className="absolute left-[14%] top-1/2 -translate-y-1/2 transition-transform duration-700" style={{ transform: `translate(${step >= 1 ? "62%" : "0"}, -50%)` }}>
        <KeyRound className="h-16 w-16 text-chart-yellow transition-transform duration-500 sm:h-20 sm:w-20" style={{ transform: `rotate(${step >= 2 ? 45 : -45}deg)` }} strokeWidth={1.8} />
      </div>
      <Chip className={cn(shown(step >= 4), "absolute bottom-[10%] left-1/2 -translate-x-1/2 border-primary/30 text-primary")}><Check className="h-3 w-3" strokeWidth={3} />You're back in</Chip>
    </>
  );
}

/* ---------- 404: the hiker took a wrong turn ---------- */

export function LostScene() {
  return (
    <>
      <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full">
        <g className="drift-slow" opacity="0.9">
          <ellipse cx="90" cy="70" rx="44" ry="12" className="fill-card" />
          <ellipse cx="112" cy="62" rx="26" ry="12" className="fill-card" />
        </g>
        <path d="M0,250 C70,236 150,232 236,238 L262,320 L0,320 Z" className="fill-primary/20" />
        <path d="M262,320 L236,238 L250,252 L246,268 L258,286 L254,304 Z" className="fill-primary/30" />
        {[30, 62, 94, 126, 158, 190, 216].map((x, i) => <circle key={x} cx={x} cy={248 - i * 1.2} r="3.2" className="fill-foreground/25" />)}
        <text x="226" y="230" fontSize="22" className="fill-foreground/30" style={{ fontFamily: "Figtree, sans-serif" }}>…</text>
        {/* signpost */}
        <g transform="translate(170 236)">
          <rect x="-3" y="-96" width="6" height="96" rx="2" className="fill-[#8a5a3c]" />
          <g className="sc-sign" style={{ transformOrigin: "0px -80px" }}>
            <path d="M-4,-92 L58,-92 L70,-80 L58,-68 L-4,-68 Z" className="fill-card stroke-foreground/20" strokeWidth="1.5" />
            <text x="26" y="-75" textAnchor="middle" fontSize="13" fontWeight="700" className="fill-streak" style={{ fontFamily: "Figtree, sans-serif" }}>404</text>
          </g>
          <path d="M4,-60 L-58,-60 L-70,-48 L-58,-36 L4,-36 Z" className="fill-card stroke-foreground/20" strokeWidth="1.5" />
          <text x="-30" y="-43" textAnchor="middle" fontSize="12" fontWeight="600" className="fill-primary" style={{ fontFamily: "Figtree, sans-serif" }}>Home</text>
        </g>
        {/* the hiker looks both ways */}
        <g transform="translate(64 247) scale(1.7)">
          <g className="sc-look">
            <ellipse cx="0" cy="0.5" rx="9" ry="2.4" fill="#000" opacity="0.15" />
            <rect x="-3.2" y="-14" width="4" height="14" rx="2" fill="#2d2b3a" />
            <rect x="-0.6" y="-14" width="4" height="14" rx="2" fill="#3c3a4c" />
            <rect x="-11" y="-28" width="7" height="13" rx="3" fill="#ef6f4a" />
            <rect x="-6.5" y="-29" width="12" height="17" rx="5" fill="#1c7d50" />
            <circle cx="0" cy="-34.5" r="5.8" fill="#f1c7a1" />
            <path d="M-6,-35.5 a6,6 0 0 1 12,0 z" fill="#2d2b3a" />
            <circle cx="0" cy="-42" r="1.8" fill="#ef6f4a" />
          </g>
          <g className="sc-bob-soft">
            <circle cx="12" cy="-56" r="9" className="fill-card stroke-foreground/20" strokeWidth="0.8" />
            <text x="12" y="-52" textAnchor="middle" fontSize="11" fontWeight="700" className="fill-foreground" style={{ fontFamily: "Figtree, sans-serif" }}>?</text>
          </g>
        </g>
      </svg>
      <div className="absolute right-[7%] top-[9%] grid h-[22%] aspect-square place-items-center rounded-full border border-border bg-card">
        <svg viewBox="0 0 40 40" className="h-[78%] w-[78%]">
          <circle cx="20" cy="20" r="17" fill="none" className="stroke-foreground/15" strokeWidth="1.5" />
          <g className="sc-compass" style={{ transformOrigin: "20px 20px" }}>
            <path d="M20,6 L24,20 L16,20 Z" className="fill-streak" />
            <path d="M20,34 L24,20 L16,20 Z" className="fill-foreground/30" />
          </g>
          <circle cx="20" cy="20" r="2" className="fill-foreground" />
        </svg>
      </div>
    </>
  );
}
