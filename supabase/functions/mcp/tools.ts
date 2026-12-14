// What Claude can see and do in a Superoutine account.
// Every query is scoped to ctx.uid because the connector uses the service role.
// Data formats match the web app: daily ticks are YYYYMMDD numbers, weekly ticks are YYYYMM*10 + week of month.
import type { SupabaseClient, User } from "https://esm.sh/@supabase/supabase-js@2";

export type Ctx = { db: SupabaseClient; uid: string; user: User };
type Args = Record<string, unknown>;
type Schema = Record<string, unknown>;

/** An error Claude should read and act on (bad input, missing habit, plan limit). */
export class Oops extends Error {}

// XP rules from the web app (useGameification + Dashboard)
const XP_DAILY = 10;
const XP_WEEKLY = 50;
const XP_TASK = 10;
// Free accounts and trials share these habit limits (src/hooks/useSubscription.ts)
const FREE_DAILY_HABITS = 5;
const FREE_WEEKLY_HABITS = 3;

// ---------- Dates: the user's local calendar days, YYYY-MM-DD ----------

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const utc = (s: string) => new Date(`${s}T00:00:00Z`);
export const addDays = (s: string, n: number) => {
  const d = utc(s);
  d.setUTCDate(d.getUTCDate() + n);
  return iso(d);
};
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const weekday = (s: string) => WEEKDAYS[utc(s).getUTCDay()];

function todayIn(tz: unknown) {
  const zone = typeof tz === "string" && tz.trim() ? tz.trim() : "UTC";
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  } catch {
    throw new Oops(`Unknown timezone "${zone}". Use an IANA name such as "Asia/Kolkata" or "America/New_York".`);
  }
}

function dateArg(a: Args, key = "date") {
  const v = a[key];
  if (v === undefined || v === null || v === "") return todayIn(a.timezone);
  const word = typeof v === "string" ? v.trim().toLowerCase() : "";
  if (word === "today") return todayIn(a.timezone);
  if (word === "tomorrow") return addDays(todayIn(a.timezone), 1);
  if (word === "yesterday") return addDays(todayIn(a.timezone), -1);
  if (typeof v !== "string" || !DATE.test(v) || Number.isNaN(utc(v).getTime()) || iso(utc(v)) !== v) throw new Oops(`${key} must be a date like 2026-12-14`);
  return v;
}

const dayCode = (s: string) => Number(s.replace(/-/g, ""));
const weekCode = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return (y * 100 + m) * 10 + Math.ceil(d / 7);
};
const codeDate = (c: number) => {
  const s = String(c);
  return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
};

function streakAt(days: Set<string>, date: string) {
  // Today still counts as "in progress": an unticked today keeps yesterday's streak alive
  let d = days.has(date) ? date : addDays(date, -1);
  let n = 0;
  while (days.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

function bestStreak(days: Set<string>) {
  let best = 0;
  let run = 0;
  let prev = "";
  for (const d of [...days].sort()) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export function levelOf(xp: number) {
  let level = 1;
  let need = 100;
  let total = 0;
  while (total + need <= xp) {
    total += need;
    level += 1;
    need = level * 100;
  }
  return { level, xp_to_next_level: total + need - xp };
}

// ---------- Data ----------

type Daily = { id: string; name: string; goal: number; completed_days: number[] | null; created_at: string };
type Weekly = { id: string; name: string; goal: number; completed_weeks: number[] | null; created_at: string };
type Step = { id: string; text: string };
type Routine = { id: string; name: string; time_of_day: string; steps: unknown };
type Task = { id: string; title: string; date: string; priority: string; completed: boolean };

function must<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data;
}

async function habitsOf(ctx: Ctx) {
  const [d, w] = await Promise.all([
    ctx.db.from("habits").select("id,name,goal,completed_days,created_at").eq("user_id", ctx.uid).order("created_at"),
    ctx.db.from("weekly_habits").select("id,name,goal,completed_weeks,created_at").eq("user_id", ctx.uid).order("created_at"),
  ]);
  const daily = (must(d) || []) as Daily[];
  const weekly = (must(w) || []) as Weekly[];
  for (const h of daily) h.completed_days = h.completed_days || [];
  for (const h of weekly) h.completed_weeks = h.completed_weeks || [];
  return { daily, weekly };
}

const stepsOf = (r: Routine): Step[] =>
  (Array.isArray(r.steps) ? r.steps : []).filter((s): s is Step => !!s && typeof s.id === "string" && typeof s.text === "string");

async function routinesOf(ctx: Ctx) {
  const r = await ctx.db.from("routines").select("id,name,time_of_day,steps").eq("user_id", ctx.uid).order("created_at");
  return (must(r) || []) as Routine[];
}

async function xpOf(ctx: Ctx) {
  const r = await ctx.db.from("user_gamification").select("total_xp").eq("user_id", ctx.uid).maybeSingle();
  return (must(r) as { total_xp: number } | null)?.total_xp ?? 0;
}

async function addXp(ctx: Ctx, amount: number) {
  const r = await ctx.db.from("user_gamification").select("total_xp").eq("user_id", ctx.uid).maybeSingle();
  const row = must(r) as { total_xp: number } | null;
  const total = (row?.total_xp ?? 0) + amount;
  if (!amount) return total;
  if (row) must(await ctx.db.from("user_gamification").update({ total_xp: total }).eq("user_id", ctx.uid));
  else must(await ctx.db.from("user_gamification").insert({ user_id: ctx.uid, total_xp: total }));
  return total;
}

async function isPaid(ctx: Ctx) {
  const r = await ctx.db.from("user_subscriptions").select("tier,premium_until").eq("user_id", ctx.uid).maybeSingle();
  const s = must(r) as { tier: string; premium_until: string | null } | null;
  return s?.tier === "premium" && (!s.premium_until || new Date(s.premium_until).getTime() > Date.now());
}

/** Finds an item by id, exact name, or a single partial name match. */
function pick<T extends { id: string; name: string }>(list: T[], ref: unknown, what: string): T {
  const r = String(ref ?? "").trim();
  if (!r) throw new Oops(`Say which ${what}.`);
  const low = r.toLowerCase();
  const hit = list.find((x) => x.id === r) || list.find((x) => x.name.toLowerCase() === low);
  if (hit) return hit;
  const part = list.filter((x) => x.name.toLowerCase().includes(low) || low.includes(x.name.toLowerCase()));
  if (part.length === 1) return part[0];
  if (part.length > 1) throw new Oops(`"${r}" matches more than one ${what}: ${part.map((x) => x.name).join(", ")}. Use the exact name or id.`);
  throw new Oops(`No ${what} called "${r}". The user's ${what}s: ${list.map((x) => x.name).join(", ") || "none yet"}.`);
}

const text = (v: unknown, field: string, max: number) => {
  const s = typeof v === "string" ? v.trim() : "";
  if (!s) throw new Oops(`${field} is required.`);
  if (s.length > max) throw new Oops(`${field} can be at most ${max} characters.`);
  return s;
};
const intIn = (v: unknown, field: string, min: number, max: number, fallback?: number) => {
  if (v === undefined || v === null || v === "") {
    if (fallback !== undefined) return fallback;
    throw new Oops(`${field} is required.`);
  }
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new Oops(`${field} must be a whole number from ${min} to ${max}.`);
  return n;
};
const PRIORITIES = ["low", "medium", "high"];
const priorityArg = (v: unknown) => {
  if (v === undefined || v === null || v === "") return "medium";
  const p = String(v).toLowerCase();
  if (!PRIORITIES.includes(p)) throw new Oops("priority must be low, medium or high.");
  return p;
};
const TIMES = ["morning", "evening", "anytime"];
const timeArg = (v: unknown, fallback = "anytime") => {
  if (v === undefined || v === null || v === "") return fallback;
  const t = String(v).toLowerCase();
  if (!TIMES.includes(t)) throw new Oops("time_of_day must be morning, evening or anytime.");
  return t;
};
const list = (v: unknown, field: string, max: number) => {
  const arr = Array.isArray(v) ? v : typeof v === "string" && v.trim() ? [v] : [];
  if (!arr.length) throw new Oops(`${field} needs at least one item.`);
  if (arr.length > max) throw new Oops(`${field} can have at most ${max} items.`);
  return arr;
};

// ---------- Schemas ----------

const DATE_PROP = { type: "string", description: "The user's local date, YYYY-MM-DD. Also accepts today, tomorrow or yesterday. Defaults to today in `timezone`." };
const TZ_PROP = { type: "string", description: "The user's IANA timezone, e.g. Asia/Kolkata. Used to work out today when no date is given." };
const obj = (properties: Schema, required: string[] = []): Schema => ({ type: "object", properties, required, additionalProperties: false });

type Tool = {
  name: string;
  title: string;
  description: string;
  inputSchema: Schema;
  annotations: { readOnlyHint?: boolean; destructiveHint?: boolean; idempotentHint?: boolean; openWorldHint: false };
  run: (a: Args, ctx: Ctx) => Promise<unknown>;
};

const read = { readOnlyHint: true, openWorldHint: false } as const;
const write = { readOnlyHint: false, destructiveHint: false, openWorldHint: false } as const;
const destroy = { readOnlyHint: false, destructiveHint: true, openWorldHint: false } as const;

// ---------- Tools ----------

export const TOOLS: Tool[] = [
  {
    name: "get_today",
    title: "Get the day",
    description:
      "The user's day at a glance: daily habits (ticked or not, with streaks), weekly habits for this week, tasks for the date, routines with step progress, mood, journal, commitments, XP and level. Call this first before planning or ticking anything.",
    inputSchema: obj({ date: DATE_PROP, timezone: TZ_PROP }),
    annotations: read,
    run: async (a, ctx) => {
      const date = dateArg(a);
      const dc = dayCode(date);
      const wc = weekCode(date);
      const month = Math.floor(dc / 100);
      const [{ daily, weekly }, tasks, routines, checks, mood, journal, commits, xp, profile] = await Promise.all([
        habitsOf(ctx),
        ctx.db.from("todos").select("id,title,priority,completed").eq("user_id", ctx.uid).eq("date", date).order("created_at").then(must),
        routinesOf(ctx),
        ctx.db.from("routine_checks").select("routine_id,done_steps").eq("user_id", ctx.uid).eq("date", date).then(must),
        ctx.db.from("mood_checkins").select("mood,note").eq("user_id", ctx.uid).eq("date", date).maybeSingle().then(must),
        ctx.db.from("journal_entries").select("content").eq("user_id", ctx.uid).eq("date", date).order("created_at").limit(1).then(must),
        ctx.db.from("user_commitments").select("commitment_text").eq("user_id", ctx.uid).eq("is_active", true).limit(3).then(must),
        xpOf(ctx),
        ctx.db.from("profiles").select("display_name").eq("id", ctx.uid).maybeSingle().then(must),
      ]);
      const doneSteps = new Map(((checks || []) as { routine_id: string; done_steps: string[] }[]).map((c) => [c.routine_id, new Set(c.done_steps || [])]));
      const habitRows = daily.map((h) => {
        const days = new Set(h.completed_days!.map(codeDate));
        return {
          id: h.id,
          name: h.name,
          done: h.completed_days!.includes(dc),
          streak: streakAt(days, date),
          this_month: `${h.completed_days!.filter((c) => Math.floor(c / 100) === month && c <= dc).length} of ${h.goal} days`,
        };
      });
      const taskRows = (tasks || []) as Task[];
      const ticked = habitRows.filter((h) => h.done).length;
      const total = xp;
      const entry = ((journal || []) as { content: string }[])[0]?.content;
      return {
        date,
        weekday: weekday(date),
        name: (profile as { display_name: string | null } | null)?.display_name || undefined,
        summary: `${ticked} of ${habitRows.length} daily habits ticked, ${taskRows.filter((t) => t.completed).length} of ${taskRows.length} tasks done`,
        habits: habitRows,
        weekly_habits: weekly.map((h) => ({
          id: h.id,
          name: h.name,
          done_this_week: h.completed_weeks!.includes(wc),
          week_of_month: wc % 10,
          this_month: `${h.completed_weeks!.filter((c) => Math.floor(c / 10) === month).length} of ${h.goal} weeks`,
        })),
        tasks: taskRows.map((t) => ({ id: t.id, title: t.title, priority: t.priority, completed: t.completed })),
        routines: routines.map((r) => {
          const done = doneSteps.get(r.id) || new Set<string>();
          const steps = stepsOf(r).map((s) => ({ id: s.id, text: s.text, done: done.has(s.id) }));
          return { id: r.id, name: r.name, time_of_day: r.time_of_day, progress: `${steps.filter((s) => s.done).length} of ${steps.length}`, steps };
        }),
        mood: (mood as { mood: number; note: string | null } | null) || null,
        journal: entry ? (entry.length > 600 ? `${entry.slice(0, 600)}…` : entry) : null,
        commitments: ((commits || []) as { commitment_text: string }[]).map((c) => c.commitment_text),
        xp: { total, ...levelOf(total) },
      };
    },
  },
  {
    name: "get_progress",
    title: "Get progress",
    description:
      "Progress over the last N days up to a date: completion rate and streaks per habit, the weekday each habit slips most, best and worst weekdays overall, a day-by-day completion series, tasks done, routine completion and mood. Use it for reviews and to spot patterns.",
    inputSchema: obj({ days: { type: "integer", minimum: 1, maximum: 90, description: "How many days to look back, including the end date. Default 7." }, date: { ...DATE_PROP, description: "The last day of the period (YYYY-MM-DD). Defaults to today." }, timezone: TZ_PROP }),
    annotations: read,
    run: async (a, ctx) => {
      const days = intIn(a.days, "days", 1, 90, 7);
      const to = dateArg(a);
      const from = addDays(to, -(days - 1));
      const range: string[] = [];
      for (let d = from; d <= to; d = addDays(d, 1)) range.push(d);
      const [{ daily, weekly }, tasks, moods, routines, checks, xp] = await Promise.all([
        habitsOf(ctx),
        ctx.db.from("todos").select("completed").eq("user_id", ctx.uid).gte("date", from).lte("date", to).then(must),
        ctx.db.from("mood_checkins").select("date,mood").eq("user_id", ctx.uid).gte("date", from).lte("date", to).order("date").then(must),
        routinesOf(ctx),
        ctx.db.from("routine_checks").select("routine_id,date,done_steps").eq("user_id", ctx.uid).gte("date", from).lte("date", to).then(must),
        xpOf(ctx),
      ]);

      const perDay = new Map(range.map((d) => [d, { done: 0, total: 0 }]));
      const byWeekday = new Map(WEEKDAYS.map((w) => [w, { done: 0, total: 0 }]));
      const habits = daily.map((h) => {
        const set = new Set(h.completed_days!.map(codeDate));
        const since = h.created_at.slice(0, 10);
        const missed = new Map<string, number>();
        let done = 0;
        let possible = 0;
        for (const d of range) {
          if (d < since) continue;
          const hit = set.has(d);
          possible++;
          if (hit) done++;
          else missed.set(weekday(d), (missed.get(weekday(d)) || 0) + 1);
          const pd = perDay.get(d)!;
          pd.total++;
          if (hit) pd.done++;
          const wd = byWeekday.get(weekday(d))!;
          wd.total++;
          if (hit) wd.done++;
        }
        const worst = [...missed.entries()].sort((x, y) => y[1] - x[1])[0];
        return {
          name: h.name,
          done: `${done} of ${possible} days`,
          rate: possible ? Math.round((done / possible) * 100) : null,
          current_streak: streakAt(set, to),
          best_streak: bestStreak(set),
          slips_most_on: worst && worst[1] >= 2 ? worst[0] : null,
        };
      });
      const all = [...perDay.values()].reduce((s, d) => ({ done: s.done + d.done, total: s.total + d.total }), { done: 0, total: 0 });
      const weekdayRates = [...byWeekday.entries()]
        .filter(([, v]) => v.total > 0)
        .map(([day, v]) => ({ day, rate: Math.round((v.done / v.total) * 100) }));
      const sorted = [...weekdayRates].sort((x, y) => y.rate - x.rate);
      const t = (tasks || []) as { completed: boolean }[];
      const m = (moods || []) as { date: string; mood: number }[];
      const c = (checks || []) as { routine_id: string; done_steps: string[] }[];
      const months = new Set(range.map((d) => Math.floor(dayCode(d) / 100)));
      return {
        from,
        to,
        overall_rate: all.total ? Math.round((all.done / all.total) * 100) : null,
        habits,
        weekly_habits: weekly.map((h) => ({
          name: h.name,
          weeks_done: h.completed_weeks!.filter((w) => months.has(Math.floor(w / 10))).length,
          goal_per_month: h.goal,
        })),
        weekday_rates: weekdayRates,
        best_weekday: sorted.length > 1 ? sorted[0].day : null,
        worst_weekday: sorted.length > 1 ? sorted[sorted.length - 1].day : null,
        daily_completion: days <= 31 ? range.map((d) => ({ date: d, ...perDay.get(d)! })) : undefined,
        tasks: { done: t.filter((x) => x.completed).length, total: t.length },
        routines: routines.map((r) => {
          const ids = stepsOf(r).map((s) => s.id);
          const full = c.filter((x) => x.routine_id === r.id && ids.length > 0 && ids.every((id) => (x.done_steps || []).includes(id))).length;
          return { name: r.name, completed_days: `${full} of ${days}` };
        }),
        mood: m.length ? { average: Math.round((m.reduce((s, x) => s + x.mood, 0) / m.length) * 10) / 10, by_date: m } : null,
        xp: { total: xp, ...levelOf(xp) },
      };
    },
  },
  {
    name: "tick_habits",
    title: "Tick habits",
    description:
      "Mark one or more habits as done (or undo with done: false) for a date. Works for daily habits and for weekly habits (ticks the week of the month that contains the date). Gives +10 XP per daily habit and +50 XP per weekly habit.",
    inputSchema: obj(
      {
        habits: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 30, description: "Habit names or ids." },
        done: { type: "boolean", description: "true to tick (default), false to untick." },
        date: DATE_PROP,
        timezone: TZ_PROP,
      },
      ["habits"]
    ),
    annotations: { ...write, idempotentHint: true },
    run: async (a, ctx) => {
      const refs = list(a.habits, "habits", 30);
      const done = a.done !== false;
      const date = dateArg(a);
      const dc = dayCode(date);
      const wc = weekCode(date);
      const { daily, weekly } = await habitsOf(ctx);
      const all = [...daily.map((h) => ({ ...h, kind: "daily" as const, ref: h })), ...weekly.map((h) => ({ ...h, kind: "weekly" as const, ref: h }))];
      const results: Record<string, unknown>[] = [];
      let gained = 0;
      for (const ref of refs) {
        const found = pick(all, ref, "habit");
        if (found.kind === "daily") {
          const h = found.ref as Daily;
          const has = h.completed_days!.includes(dc);
          if (has === done) {
            results.push({ habit: h.name, status: done ? "already ticked" : "was not ticked" });
            continue;
          }
          const next = done ? [...h.completed_days!, dc].sort((x, y) => x - y) : h.completed_days!.filter((c) => c !== dc);
          must(await ctx.db.from("habits").update({ completed_days: next }).eq("id", h.id).eq("user_id", ctx.uid));
          h.completed_days = next;
          if (done) gained += XP_DAILY;
          results.push({ habit: h.name, status: done ? "ticked" : "unticked", streak: streakAt(new Set(next.map(codeDate)), date) });
        } else {
          const h = found.ref as Weekly;
          const has = h.completed_weeks!.includes(wc);
          if (has === done) {
            results.push({ habit: h.name, status: done ? "already ticked this week" : "was not ticked this week" });
            continue;
          }
          const next = done ? [...h.completed_weeks!, wc].sort((x, y) => x - y) : h.completed_weeks!.filter((c) => c !== wc);
          must(await ctx.db.from("weekly_habits").update({ completed_weeks: next }).eq("id", h.id).eq("user_id", ctx.uid));
          h.completed_weeks = next;
          if (done) gained += XP_WEEKLY;
          results.push({ habit: h.name, status: done ? "ticked for the week" : "unticked for the week", week_of_month: wc % 10 });
        }
      }
      const total = await addXp(ctx, gained);
      const ticked = daily.filter((h) => h.completed_days!.includes(dc)).length;
      return {
        date,
        results,
        xp_gained: gained,
        xp: { total, ...levelOf(total) },
        daily_habits_ticked: `${ticked} of ${daily.length}`,
        perfect_day: daily.length > 0 && ticked === daily.length,
      };
    },
  },
  {
    name: "create_habit",
    title: "Create a habit",
    description: "Add a new daily habit (ticked per day) or weekly habit (ticked once per week).",
    inputSchema: obj(
      {
        name: { type: "string", maxLength: 60, description: "Short habit name, e.g. Read 20 pages." },
        frequency: { type: "string", enum: ["daily", "weekly"], description: "Default daily." },
        goal: { type: "integer", minimum: 1, maximum: 31, description: "Target per month: days for a daily habit (default 30), weeks for a weekly habit (default 5)." },
      },
      ["name"]
    ),
    annotations: write,
    run: async (a, ctx) => {
      const name = text(a.name, "name", 60);
      const weeklyKind = String(a.frequency || "daily").toLowerCase() === "weekly";
      const goal = intIn(a.goal, "goal", 1, weeklyKind ? 5 : 31, weeklyKind ? 5 : 30);
      const { daily, weekly } = await habitsOf(ctx);
      const existing = weeklyKind ? weekly : daily;
      if (existing.some((h) => h.name.toLowerCase() === name.toLowerCase())) throw new Oops(`There is already a habit called "${name}".`);
      const cap = weeklyKind ? FREE_WEEKLY_HABITS : FREE_DAILY_HABITS;
      if (existing.length >= cap && !(await isPaid(ctx))) {
        throw new Oops(`This account can have ${cap} ${weeklyKind ? "weekly" : "daily"} habits. Superoutine Pro unlocks unlimited habits at superoutine.in/pricing.`);
      }
      const row = must(
        await ctx.db
          .from(weeklyKind ? "weekly_habits" : "habits")
          .insert({ user_id: ctx.uid, name, goal })
          .select("id,name,goal")
          .single()
      );
      return { created: { ...(row as object), frequency: weeklyKind ? "weekly" : "daily" } };
    },
  },
  {
    name: "update_habit",
    title: "Update a habit",
    description: "Rename a habit or change its monthly goal.",
    inputSchema: obj(
      {
        habit: { type: "string", description: "Habit name or id." },
        name: { type: "string", maxLength: 60, description: "New name." },
        goal: { type: "integer", minimum: 1, maximum: 31, description: "New monthly goal." },
      },
      ["habit"]
    ),
    annotations: { ...write, idempotentHint: true },
    run: async (a, ctx) => {
      const { daily, weekly } = await habitsOf(ctx);
      const all = [...daily.map((h) => ({ ...h, table: "habits" })), ...weekly.map((h) => ({ ...h, table: "weekly_habits" }))];
      const h = pick(all, a.habit, "habit");
      const patch: Record<string, unknown> = {};
      if (a.name !== undefined) patch.name = text(a.name, "name", 60);
      if (a.goal !== undefined) patch.goal = intIn(a.goal, "goal", 1, h.table === "weekly_habits" ? 5 : 31);
      if (!Object.keys(patch).length) throw new Oops("Give a new name or goal.");
      must(await ctx.db.from(h.table).update(patch).eq("id", h.id).eq("user_id", ctx.uid));
      return { updated: { id: h.id, name: patch.name ?? h.name, goal: patch.goal ?? h.goal } };
    },
  },
  {
    name: "delete_habit",
    title: "Delete a habit",
    description: "Permanently delete a habit and all of its ticks. Confirm with the user first.",
    inputSchema: obj({ habit: { type: "string", description: "Habit name or id." } }, ["habit"]),
    annotations: destroy,
    run: async (a, ctx) => {
      const { daily, weekly } = await habitsOf(ctx);
      const all = [...daily.map((h) => ({ ...h, table: "habits" })), ...weekly.map((h) => ({ ...h, table: "weekly_habits" }))];
      const h = pick(all, a.habit, "habit");
      must(await ctx.db.from(h.table).delete().eq("id", h.id).eq("user_id", ctx.uid));
      return { deleted: h.name };
    },
  },
  {
    name: "list_tasks",
    title: "List tasks",
    description: "Tasks (to-dos) for one date, or for a range with from and to (up to 92 days).",
    inputSchema: obj({ date: DATE_PROP, from: { type: "string", description: "Start date, YYYY-MM-DD." }, to: { type: "string", description: "End date, YYYY-MM-DD." }, timezone: TZ_PROP }),
    annotations: read,
    run: async (a, ctx) => {
      const ranged = a.from !== undefined || a.to !== undefined;
      const from = ranged ? dateArg(a, a.from !== undefined ? "from" : "to") : dateArg(a);
      const to = ranged ? dateArg(a, a.to !== undefined ? "to" : "from") : from;
      if (to < from) throw new Oops("to must be on or after from.");
      if (addDays(from, 91) < to) throw new Oops("Ask for at most 92 days at a time.");
      const rows = must(
        await ctx.db.from("todos").select("id,title,date,priority,completed").eq("user_id", ctx.uid).gte("date", from).lte("date", to).order("date").order("created_at")
      ) as Task[];
      return { from, to, tasks: rows };
    },
  },
  {
    name: "add_tasks",
    title: "Add tasks",
    description:
      "Add one or more tasks. Use this to save a day plan: add the blocks in time order and start each title with its start time, e.g. \"07:30 Run 5 km\". Check get_today first so you don't add duplicates.",
    inputSchema: obj(
      {
        tasks: {
          type: "array",
          minItems: 1,
          maxItems: 30,
          items: obj({ title: { type: "string", maxLength: 200 }, date: { type: "string", description: "YYYY-MM-DD. Defaults to the top-level date." }, priority: { type: "string", enum: PRIORITIES } }, ["title"]),
        },
        date: DATE_PROP,
        timezone: TZ_PROP,
      },
      ["tasks"]
    ),
    annotations: write,
    run: async (a, ctx) => {
      const items = list(a.tasks, "tasks", 30);
      const fallback = dateArg(a);
      const rows = items.map((t, i) => {
        const item = (typeof t === "string" ? { title: t } : t) as Args;
        return {
          user_id: ctx.uid,
          title: text(item.title, `tasks[${i}].title`, 200),
          date: item.date ? dateArg({ date: item.date, timezone: a.timezone }) : fallback,
          priority: priorityArg(item.priority),
        };
      });
      const saved = must(await ctx.db.from("todos").insert(rows).select("id,title,date,priority")) as Task[];
      return { added: saved };
    },
  },
  {
    name: "update_task",
    title: "Update a task",
    description: "Complete, rename, reschedule or reprioritise a task. Completing a task gives +10 XP.",
    inputSchema: obj(
      {
        task_id: { type: "string", description: "The task id from get_today or list_tasks." },
        completed: { type: "boolean" },
        title: { type: "string", maxLength: 200 },
        date: { type: "string", description: "Move the task to this date, YYYY-MM-DD (or today, tomorrow)." },
        priority: { type: "string", enum: PRIORITIES },
        timezone: TZ_PROP,
      },
      ["task_id"]
    ),
    annotations: { ...write, idempotentHint: true },
    run: async (a, ctx) => {
      const id = text(a.task_id, "task_id", 64);
      const task = must(await ctx.db.from("todos").select("id,title,date,priority,completed").eq("id", id).eq("user_id", ctx.uid).maybeSingle()) as Task | null;
      if (!task) throw new Oops("No task with that id. Call get_today or list_tasks for ids.");
      const patch: Record<string, unknown> = {};
      if (a.completed !== undefined) patch.completed = a.completed === true;
      if (a.title !== undefined) patch.title = text(a.title, "title", 200);
      if (a.date !== undefined) patch.date = dateArg(a);
      if (a.priority !== undefined) patch.priority = priorityArg(a.priority);
      if (!Object.keys(patch).length) throw new Oops("Nothing to change.");
      const row = must(await ctx.db.from("todos").update(patch).eq("id", id).eq("user_id", ctx.uid).select("id,title,date,priority,completed").single()) as Task;
      const gained = patch.completed === true && !task.completed ? XP_TASK : 0;
      const total = await addXp(ctx, gained);
      return { task: row, xp_gained: gained, xp: { total, ...levelOf(total) } };
    },
  },
  {
    name: "delete_task",
    title: "Delete a task",
    description: "Delete a task.",
    inputSchema: obj({ task_id: { type: "string" } }, ["task_id"]),
    annotations: destroy,
    run: async (a, ctx) => {
      const id = text(a.task_id, "task_id", 64);
      const rows = must(await ctx.db.from("todos").delete().eq("id", id).eq("user_id", ctx.uid).select("title")) as { title: string }[];
      if (!rows.length) throw new Oops("No task with that id.");
      return { deleted: rows[0].title };
    },
  },
  {
    name: "create_routine",
    title: "Create a routine",
    description: "Create a routine: an ordered checklist for the morning, the evening or any time, e.g. a wind-down routine for the night.",
    inputSchema: obj(
      {
        name: { type: "string", maxLength: 60 },
        time_of_day: { type: "string", enum: TIMES },
        steps: { type: "array", items: { type: "string", maxLength: 120 }, minItems: 1, maxItems: 20 },
      },
      ["name", "steps"]
    ),
    annotations: write,
    run: async (a, ctx) => {
      const name = text(a.name, "name", 60);
      const steps = list(a.steps, "steps", 20).map((s, i) => ({ id: crypto.randomUUID(), text: text(s, `steps[${i}]`, 120) }));
      const row = must(
        await ctx.db.from("routines").insert({ user_id: ctx.uid, name, time_of_day: timeArg(a.time_of_day), steps }).select("id,name,time_of_day,steps").single()
      );
      return { created: row };
    },
  },
  {
    name: "update_routine",
    title: "Update a routine",
    description: "Rename a routine, change when it happens, or replace its steps. Steps that keep the same text keep their ticks.",
    inputSchema: obj(
      {
        routine: { type: "string", description: "Routine name or id." },
        name: { type: "string", maxLength: 60 },
        time_of_day: { type: "string", enum: TIMES },
        steps: { type: "array", items: { type: "string", maxLength: 120 }, minItems: 1, maxItems: 20, description: "The full new list of steps, in order." },
      },
      ["routine"]
    ),
    annotations: { ...write, idempotentHint: true },
    run: async (a, ctx) => {
      const r = pick(await routinesOf(ctx), a.routine, "routine");
      const patch: Record<string, unknown> = {};
      if (a.name !== undefined) patch.name = text(a.name, "name", 60);
      if (a.time_of_day !== undefined) patch.time_of_day = timeArg(a.time_of_day);
      if (a.steps !== undefined) {
        const old = stepsOf(r);
        patch.steps = list(a.steps, "steps", 20).map((s, i) => {
          const t = text(s, `steps[${i}]`, 120);
          return { id: old.find((o) => o.text.toLowerCase() === t.toLowerCase())?.id || crypto.randomUUID(), text: t };
        });
      }
      if (!Object.keys(patch).length) throw new Oops("Nothing to change.");
      const row = must(await ctx.db.from("routines").update(patch).eq("id", r.id).eq("user_id", ctx.uid).select("id,name,time_of_day,steps").single());
      return { updated: row };
    },
  },
  {
    name: "check_routine",
    title: "Check off routine steps",
    description: "Tick steps of a routine for a date. Leave out steps to tick the whole routine. Use done: false to untick.",
    inputSchema: obj(
      {
        routine: { type: "string", description: "Routine name or id." },
        steps: { type: "array", items: { type: "string" }, description: "Step texts or ids. Omit for all steps." },
        done: { type: "boolean", description: "Default true." },
        date: DATE_PROP,
        timezone: TZ_PROP,
      },
      ["routine"]
    ),
    annotations: { ...write, idempotentHint: true },
    run: async (a, ctx) => {
      const r = pick(await routinesOf(ctx), a.routine, "routine");
      const date = dateArg(a);
      const steps = stepsOf(r);
      if (!steps.length) throw new Oops(`"${r.name}" has no steps yet.`);
      const chosen = a.steps === undefined ? steps : list(a.steps, "steps", 40).map((s) => pick(steps.map((x) => ({ ...x, name: x.text })), s, "step"));
      const cur = must(await ctx.db.from("routine_checks").select("done_steps").eq("user_id", ctx.uid).eq("routine_id", r.id).eq("date", date).maybeSingle()) as { done_steps: string[] } | null;
      const set = new Set(cur?.done_steps || []);
      for (const s of chosen) {
        if (a.done === false) set.delete(s.id);
        else set.add(s.id);
      }
      must(await ctx.db.from("routine_checks").upsert({ user_id: ctx.uid, routine_id: r.id, date, done_steps: [...set] }, { onConflict: "routine_id,date" }));
      const doneCount = steps.filter((s) => set.has(s.id)).length;
      return { routine: r.name, date, progress: `${doneCount} of ${steps.length}`, complete: doneCount === steps.length, steps: steps.map((s) => ({ text: s.text, done: set.has(s.id) })) };
    },
  },
  {
    name: "delete_routine",
    title: "Delete a routine",
    description: "Permanently delete a routine. Confirm with the user first.",
    inputSchema: obj({ routine: { type: "string", description: "Routine name or id." } }, ["routine"]),
    annotations: destroy,
    run: async (a, ctx) => {
      const r = pick(await routinesOf(ctx), a.routine, "routine");
      must(await ctx.db.from("routines").delete().eq("id", r.id).eq("user_id", ctx.uid));
      return { deleted: r.name };
    },
  },
  {
    name: "log_mood",
    title: "Log mood",
    description: "Save how the day felt: 1 tough day, 2 meh, 3 okay, 4 good, 5 amazing. Replaces any mood already logged for that date.",
    inputSchema: obj({ mood: { type: "integer", minimum: 1, maximum: 5 }, note: { type: "string", maxLength: 280 }, date: DATE_PROP, timezone: TZ_PROP }, ["mood"]),
    annotations: { ...write, idempotentHint: true },
    run: async (a, ctx) => {
      const mood = intIn(a.mood, "mood", 1, 5);
      const date = dateArg(a);
      const note = a.note === undefined || a.note === "" ? null : text(a.note, "note", 280);
      must(await ctx.db.from("mood_checkins").upsert({ user_id: ctx.uid, date, mood, note }, { onConflict: "user_id,date" }));
      return { date, mood, note };
    },
  },
  {
    name: "write_journal",
    title: "Write in the journal",
    description: "Write the journal entry for a date. Appends to what is already there unless mode is replace.",
    inputSchema: obj(
      { text: { type: "string", maxLength: 5000 }, mode: { type: "string", enum: ["append", "replace"], description: "Default append." }, date: DATE_PROP, timezone: TZ_PROP },
      ["text"]
    ),
    annotations: write,
    run: async (a, ctx) => {
      const body = text(a.text, "text", 5000);
      const date = dateArg(a);
      const rows = must(await ctx.db.from("journal_entries").select("id,content").eq("user_id", ctx.uid).eq("date", date).order("created_at").limit(1)) as { id: string; content: string }[];
      const old = rows[0];
      const content = old && a.mode !== "replace" && old.content.trim() ? `${old.content.trim()}\n\n${body}` : body;
      if (content.length > 20000) throw new Oops("That journal entry is too long. Use mode replace with a shorter text.");
      if (old) must(await ctx.db.from("journal_entries").update({ content }).eq("id", old.id).eq("user_id", ctx.uid));
      else must(await ctx.db.from("journal_entries").insert({ user_id: ctx.uid, date, content }));
      return { date, saved: true, length: content.length };
    },
  },
];

// ---------- Prompts: ready-made flows that show up in Claude's prompt menu ----------

type Prompt = { name: string; title: string; description: string; arguments: { name: string; description: string; required: boolean }[]; build: (a: Record<string, string>) => string };

const line = (cond: unknown, s: string) => (cond ? `${s}\n` : "");

export const PROMPTS: Prompt[] = [
  {
    name: "plan_my_day",
    title: "Plan my day",
    description: "Claude reads your habits, tasks and routines and builds a time-blocked plan for today.",
    arguments: [
      { name: "focus", description: "The one thing that matters most today", required: false },
      { name: "hours", description: "When you're free, e.g. 9 to 6 with a meeting at 2", required: false },
    ],
    build: (a) =>
      `Plan my day with Superoutine.\n` +
      `1. Call get_today with my local date and timezone to see my habits, tasks, routines and streaks.\n` +
      `2. Build a realistic time-blocked plan for today. Fit in my morning routine, my unticked habits (protect the longest streaks first) and my tasks by priority. Leave buffer time and a proper break.\n` +
      line(a.focus, `My main focus today: ${a.focus}.`) +
      line(a.hours, `My available time: ${a.hours}.`) +
      `3. Show me the plan as a short schedule and ask if I want changes.\n` +
      `4. When I approve, save each block with add_tasks, in time order, starting each title with its start time like "07:30 Morning routine". Don't duplicate tasks I already have.`,
  },
  {
    name: "plan_my_night",
    title: "Plan my night",
    description: "Close the day: tick what you did, move what's left, plan tomorrow and wind down.",
    arguments: [{ name: "bedtime", description: "When you want to be asleep, e.g. 23:00", required: false }],
    build: (a) =>
      `Help me close my day with Superoutine.\n` +
      `1. Call get_today. Tell me what I got done and what is still open, in two short lists.\n` +
      `2. Ask which open habits I actually did, then tick them with tick_habits.\n` +
      `3. For unfinished tasks I still want to do, move them to tomorrow with update_task.\n` +
      `4. Plan tomorrow: suggest my top 3 tasks with start times and save them with add_tasks for tomorrow's date.\n` +
      `5. Suggest a short wind-down using my evening routine${a.bedtime ? ` so I'm asleep by ${a.bedtime}` : ""}. If I have no evening routine, offer to create one with create_routine.\n` +
      `6. Ask how today felt from 1 to 5 and save it with log_mood. Offer to save a two-line journal note with write_journal.`,
  },
  {
    name: "weekly_review",
    title: "Weekly review",
    description: "A look back at the last 7 days with one small change for next week.",
    arguments: [],
    build: () =>
      `Review my last 7 days in Superoutine. Call get_progress with days 7.\n` +
      `Tell me my overall completion rate, my strongest habit, the habit that keeps slipping and on which day, my best and worst weekday, and how my mood tracked.\n` +
      `Then suggest one small, specific change for next week and offer to save it as a habit, a routine step or a task.`,
  },
  {
    name: "check_in",
    title: "Quick check-in",
    description: "Tell Claude what you've done and it ticks your habits and tasks.",
    arguments: [],
    build: () =>
      `Quick check-in. Call get_today, then ask me what I've done so far today. ` +
      `Tick the matching habits with tick_habits and complete the matching tasks with update_task. ` +
      `Then tell me my streaks, the XP I earned and what's left for today in one short paragraph.`,
  },
];

export const INSTRUCTIONS =
  "Superoutine is the user's habit tracker: daily habits (ticked per day), weekly habits (ticked once per week of the month), dated tasks, routines with steps, mood from 1 to 5 and a journal. " +
  "Dates are the user's local calendar dates (YYYY-MM-DD). The server runs on UTC, so always pass date or the user's IANA timezone. " +
  "Start with get_today. A daily tick gives +10 XP, a weekly tick +50 XP and a finished task +10 XP. " +
  'To plan a day or night, save each time block as a task with add_tasks and start its title with the start time, e.g. "07:30 Run 5 km". ' +
  "Ask before deleting anything.";
