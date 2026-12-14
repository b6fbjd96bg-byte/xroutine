// Superoutine in Claude: the connector address and the site's calls to the mcp edge function.
import { supabase } from "@/integrations/supabase/client";

/** The address people paste into Claude. It must match the function's own URL (its resource metadata). */
export const CONNECTOR_URL = `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/mcp`;
export const CLAUDE_CODE_COMMAND = `claude mcp add --transport http superoutine ${CONNECTOR_URL}`;

const API = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mcp`;

/** Things to say to Claude once it is connected. */
export const TRY_PROMPTS = [
  { title: "Plan my day", text: "Plan my day. I have the gym at 7 and a report due at 5." },
  { title: "Plan my night", text: "Help me close the day and plan tomorrow. I want to sleep by 11." },
  { title: "Quick check-in", text: "I did my workout and read 20 pages. Tick them off." },
  { title: "Weekly review", text: "How did my habits go this week? What keeps slipping?" },
];

/** What Claude can do once connected, shown on the consent screen and the setup page. */
export const CLAUDE_CAN = [
  "See your habits, streaks, tasks, routines, mood and journal",
  "Tick habits, add and finish tasks and check off routine steps",
  "Save a plan for your day or night as tasks in your to-do list",
  "Create or change habits and routines when you ask it to",
];

export type ConnectedApp = { id: string; name: string; at: number };

async function sessionToken() {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await sessionToken();
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || "Something went wrong. Please try again.");
  return body as T;
}

export const approveConnection = (params: Record<string, string>, decision: "allow" | "deny") =>
  call<{ redirect: string }>("/approve", { method: "POST", body: JSON.stringify({ ...params, decision }) });

export const connectionStatus = () => call<{ resource: string; signed_in: boolean; apps?: ConnectedApp[] }>("/status");

export const disconnectClaude = () => call<{ ok: true }>("/disconnect", { method: "POST" });

/** Reads the app name Claude registered with, for display only (the server checks everything). */
export function clientName(clientId: string | null) {
  try {
    const body = (clientId || "").split(".")[0].replace(/-/g, "+").replace(/_/g, "/");
    const json = new TextDecoder().decode(Uint8Array.from(atob(body), (c) => c.charCodeAt(0)));
    const name = JSON.parse(json).n;
    return typeof name === "string" && name.trim() ? name.trim().slice(0, 60) : "Claude";
  } catch {
    return "Claude";
  }
}

// After signing in, come back to the page that asked for it. Only connector pages are allowed.
const RETURN_KEY = "superoutine_return_to";
export function setReturnTo(path: string) {
  try {
    localStorage.setItem(RETURN_KEY, JSON.stringify({ path, at: Date.now() }));
  } catch {
    /* storage blocked */
  }
}
export function takeReturnTo(): string | null {
  try {
    const raw = localStorage.getItem(RETURN_KEY);
    localStorage.removeItem(RETURN_KEY);
    if (!raw) return null;
    const { path, at } = JSON.parse(raw);
    const fresh = Date.now() - at < 30 * 60 * 1000;
    return fresh && typeof path === "string" && path.startsWith("/connect/") && !path.startsWith("//") ? path : null;
  } catch {
    return null;
  }
}
