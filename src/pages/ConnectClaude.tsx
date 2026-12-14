import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeftRight, Check, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/brand/Logo";
import { useAuth } from "@/contexts/AuthContext";
import { CLAUDE_CAN, approveConnection, clientName, setReturnTo } from "@/lib/claude";

/** Claude sends people here (via the mcp function's /authorize) to let it use their Superoutine account. */
const ConnectClaude = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState<"allow" | "deny" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const params = useMemo(() => {
    const q = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
    const keys = ["client_id", "redirect_uri", "code_challenge", "state"];
    return Object.fromEntries(keys.map((k) => [k, q.get(k) || ""])) as Record<string, string>;
  }, []);
  const valid = !!(params.client_id && params.redirect_uri && params.code_challenge);
  const app = clientName(params.client_id);
  const backTo = useMemo(() => {
    try {
      const u = new URL(params.redirect_uri);
      return u.hostname === "localhost" || u.hostname === "127.0.0.1" ? "Claude on this computer" : u.hostname;
    } catch {
      return "Claude";
    }
  }, [params.redirect_uri]);

  const signIn = (to: "/login" | "/signup") => {
    setReturnTo(`${window.location.pathname}${window.location.search}`);
    navigate(to);
  };

  const decide = async (decision: "allow" | "deny") => {
    setBusy(decision);
    setError(null);
    try {
      const { redirect } = await approveConnection(params, decision);
      if (decision === "allow") setDone(true);
      window.location.assign(redirect);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setBusy(null);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-foreground/10 bg-card p-6 shadow-[0_30px_80px_-40px_hsl(33_30%_20%/0.5)] sm:p-8">
        <div className="mb-6 flex items-center justify-center gap-3" aria-hidden="true">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary"><LogoMark className="h-7 w-7" /></span>
          <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
          <span className="flex h-12 min-w-12 items-center justify-center rounded-2xl bg-[#1b1a17] px-3 font-display text-[15px] font-medium text-[#f6f4ee]">{app}</span>
        </div>

        {!valid ? (
          <>
            <h1 className="text-center font-display text-[24px] font-medium leading-tight">This link is incomplete</h1>
            <p className="mt-2 text-center text-[15px] text-muted-foreground">Start the connection again from Claude. You can find the steps on the setup page.</p>
            <Button asChild className="mt-6 w-full rounded-full"><Link to="/claude">Open setup steps</Link></Button>
          </>
        ) : loading ? (
          <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : !user ? (
          <>
            <h1 className="text-center font-display text-[24px] font-medium leading-tight">Sign in to connect {app}</h1>
            <p className="mt-2 text-center text-[15px] text-muted-foreground">Sign in to Superoutine, then you can let {app} plan your day with your habits and tasks.</p>
            <div className="mt-6 grid gap-2">
              <Button className="w-full rounded-full" onClick={() => signIn("/login")}>Sign in</Button>
              <Button variant="outline" className="w-full rounded-full" onClick={() => signIn("/signup")}>Create a free account</Button>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-center font-display text-[24px] font-medium leading-tight">Let {app} use your Superoutine?</h1>
            <p className="mt-2 text-center text-[14px] text-muted-foreground">Signed in as <span className="text-foreground">{user.email}</span></p>

            <ul className="mt-6 space-y-2.5">
              {CLAUDE_CAN.map((line) => (
                <li key={line} className="flex gap-3 text-[15px] leading-snug text-foreground">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Check className="h-3.5 w-3.5" /></span>
                  {line}
                </li>
              ))}
            </ul>

            <p className="mt-5 flex gap-2 rounded-2xl bg-secondary/70 p-3 text-[13px] leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              Claude asks before deleting anything. Disconnect any time from Claude in your Superoutine menu.
            </p>

            {error && <p role="alert" className="mt-4 rounded-2xl border border-destructive/30 bg-destructive/10 p-3 text-[14px] text-destructive">{error}</p>}

            <div className="mt-6 grid grid-cols-2 gap-2">
              <Button variant="outline" className="rounded-full" disabled={!!busy || done} onClick={() => decide("deny")}>
                {busy === "deny" && <Loader2 className="animate-spin" />}Cancel
              </Button>
              <Button className="rounded-full" disabled={!!busy || done} onClick={() => decide("allow")}>
                {busy === "allow" && <Loader2 className="animate-spin" />}{done ? "Connected" : "Allow"}
              </Button>
            </div>
            <p className="mt-4 text-center text-[13px] text-muted-foreground">{done ? `Taking you back to ${backTo}…` : `You'll go back to ${backTo}`}</p>
          </>
        )}
        <p className="mt-6 text-center text-[12px] text-muted-foreground">Free for everyone right now</p>
      </div>
    </div>
  );
};

export default ConnectClaude;
