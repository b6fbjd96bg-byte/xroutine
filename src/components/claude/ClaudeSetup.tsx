import { useState } from "react";
import { Check, Copy, MessageSquareText, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { CLAUDE_CODE_COMMAND, CONNECTOR_URL, TRY_PROMPTS } from "@/lib/claude";

export const CopyField = ({ value, label, mono = true }: { value: string; label: string; mono?: boolean }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: the text stays selectable */
    }
  };
  return (
    <div className="flex items-stretch gap-2">
      <code className={cn("min-w-0 flex-1 select-all overflow-x-auto whitespace-nowrap rounded-xl border border-foreground/10 bg-background px-3 py-2.5 text-[13px] text-foreground", !mono && "font-sans")}>
        {value}
      </code>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label}`}
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[13px] font-medium transition-colors",
          copied ? "border-primary/40 bg-primary/10 text-primary" : "border-foreground/10 bg-card text-foreground hover:bg-secondary"
        )}
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
};

const Step = ({ n, title, children }: { n: number; title: string; children?: React.ReactNode }) => (
  <li className="relative flex gap-4 pb-6 last:pb-0">
    <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-[13px] font-semibold text-primary-foreground tabular-nums">{n}</span>
    <div className="min-w-0 flex-1 pt-0.5">
      <p className="font-medium text-foreground">{title}</p>
      {children && <div className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{children}</div>}
    </div>
  </li>
);

/** How to add Superoutine to Claude, with the address and command ready to copy. */
const ClaudeSetup = ({ className }: { className?: string }) => {
  const [tab, setTab] = useState<"app" | "code">("app");
  return (
    <div className={cn("rounded-3xl border border-foreground/10 bg-card p-5 shadow-[0_24px_60px_-40px_hsl(33_30%_20%/0.45)] sm:p-7", className)}>
      <div role="tablist" aria-label="Where you use Claude" className="mb-6 inline-flex rounded-full border border-foreground/10 bg-background p-1">
        {([
          ["app", "Claude app", MessageSquareText],
          ["code", "Claude Code", Terminal],
        ] as const).map(([key, label, Icon]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn("inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors", tab === key ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === "app" ? (
        <ol className="relative before:absolute before:bottom-4 before:left-[13px] before:top-4 before:w-px before:bg-foreground/10">
          <Step n={1} title="Copy your connector address">
            <CopyField value={CONNECTOR_URL} label="connector address" />
          </Step>
          <Step n={2} title="Add it to Claude">
            In Claude on the web or the desktop app, open <span className="text-foreground">Settings</span>, then <span className="text-foreground">Connectors</span>, and choose <span className="text-foreground">Add custom connector</span>. Name it Superoutine and paste the address.
          </Step>
          <Step n={3} title="Connect and allow">
            Press Connect. Sign in to Superoutine if asked, then press Allow. You're sent straight back to Claude.
          </Step>
          <Step n={4} title="Ask Claude to plan your day">
            In a new chat, make sure Superoutine is switched on in the tools menu, then try one of the prompts below.
          </Step>
        </ol>
      ) : (
        <ol className="relative before:absolute before:bottom-4 before:left-[13px] before:top-4 before:w-px before:bg-foreground/10">
          <Step n={1} title="Add the server">
            <CopyField value={CLAUDE_CODE_COMMAND} label="command" />
          </Step>
          <Step n={2} title="Sign in">
            Run <code className="rounded bg-secondary px-1.5 py-0.5 text-[13px] text-foreground">/mcp</code> in Claude Code, choose superoutine and sign in. Press Allow in the browser.
          </Step>
          <Step n={3} title="Ask for a plan">
            Try “plan my day” or “what's left for today?” from any project.
          </Step>
        </ol>
      )}

      <div className="mt-7 border-t border-foreground/10 pt-6">
        <p className="mb-3 text-sm font-medium text-foreground">Things to ask</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {TRY_PROMPTS.map((p) => (
            <li key={p.title} className="rounded-2xl border border-foreground/10 bg-background p-3.5">
              <p className="text-[13px] font-medium text-foreground">{p.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">“{p.text}”</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ClaudeSetup;
