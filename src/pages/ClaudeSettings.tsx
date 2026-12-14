import { useCallback, useEffect, useState } from "react";
import { PageIcon } from "@/components/dashboard/PageIcon";
import { Loader2, Plug, Unplug } from "lucide-react";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import ClaudeSetup from "@/components/claude/ClaudeSetup";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { connectionStatus, disconnectClaude, type ConnectedApp } from "@/lib/claude";

const since = (at: number) => new Date(at * 1000).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

const ClaudeSettings = () => {
  const [apps, setApps] = useState<ConnectedApp[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    connectionStatus()
      .then((s) => setApps(s.apps || []))
      .catch(() => setFailed(true));
  }, []);
  useEffect(load, [load]);

  const disconnect = async () => {
    setBusy(true);
    try {
      await disconnectClaude();
      setApps([]);
      toast.success("Claude is disconnected", { description: "It can no longer see or change your Superoutine." });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't disconnect. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const connected = !!apps?.length;

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar />
      <main className="p-4 sm:p-6 md:ml-20 lg:ml-60 lg:p-10">
        <div className="stagger-in mx-auto max-w-3xl space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <PageIcon name="claude" />
              <h1 className="font-display text-[28px] font-semibold leading-tight sm:text-[32px]">Claude</h1>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[12px] font-medium text-primary">Free for everyone right now</span>
            </div>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Connect Superoutine to Claude and it can plan your day and night around your real habits, tick things off when you tell it what you did and review your week with you.
            </p>
          </div>

          <section aria-label="Connection" className="flex flex-wrap items-center gap-4 rounded-3xl border border-foreground/10 bg-card p-5 sm:p-6">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${connected ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"}`}>
              <Plug className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              {apps === null && !failed ? (
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Checking your connection</p>
              ) : failed ? (
                <>
                  <p className="font-medium">Couldn't check your connection</p>
                  <button type="button" onClick={load} className="text-sm text-primary hover:underline">Try again</button>
                </>
              ) : connected ? (
                <>
                  <p className="font-medium">Connected to {apps![0].name}</p>
                  <p className="text-sm text-muted-foreground">
                    Since {since(apps![0].at)}
                    {apps!.length > 1 && `, plus ${apps!.length - 1} more`}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-medium">Not connected yet</p>
                  <p className="text-sm text-muted-foreground">Follow the steps below. It takes about a minute.</p>
                </>
              )}
            </div>
            {connected && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="rounded-full" disabled={busy}>
                    {busy ? <Loader2 className="animate-spin" /> : <Unplug />}Disconnect
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Disconnect Claude?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Claude stops being able to see or change your habits, tasks and routines right away. Your data stays as it is. You can connect again any time.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep connected</AlertDialogCancel>
                    <AlertDialogAction onClick={disconnect}>Disconnect</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </section>

          <ClaudeSetup />
        </div>
      </main>
    </div>
  );
};

export default ClaudeSettings;
