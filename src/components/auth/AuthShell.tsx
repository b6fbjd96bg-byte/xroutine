import type { CSSProperties, ReactNode } from "react";
import { Scene, type SceneName } from "@/components/scenes";

/** Sign-in pages: the form on the left, an animated scene about what happens next on the right (large screens). */
export function AuthShell({ children, scene, title, body }: { children: ReactNode; scene: SceneName; title: string; body: string }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex items-center justify-center px-4 py-12">
        <div className="rise-load relative z-10 w-full max-w-md">{children}</div>
      </div>
      <aside aria-hidden="true" className="relative hidden flex-col items-center justify-center overflow-hidden border-l border-border bg-secondary/40 p-12 lg:flex">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="card-load relative w-full max-w-[540px]" style={{ "--d": "150ms" } as CSSProperties}>
          <Scene name={scene} />
        </div>
        <div className="rise-load relative mt-10 max-w-[420px] text-center" style={{ "--d": "350ms" } as CSSProperties}>
          <p className="font-display text-[26px] font-medium leading-tight tracking-[-0.02em]">{title}</p>
          <p className="mt-2 leading-relaxed text-muted-foreground">{body}</p>
        </div>
      </aside>
    </div>
  );
}
