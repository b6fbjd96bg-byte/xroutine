import { useEffect, useState } from "react";

/*
  The visitor's practice streak on the landing page: a dream, three habits and the days they ticked.
  Stored only in this browser (localStorage); nothing is sent anywhere.
*/
export type DreamState = {
  dream: string;
  habits: string[];
  /** day key -> indexes of the habits ticked that day */
  days: Record<string, number[]>;
  /** day key -> today's tiny win done */
  wins: Record<string, boolean>;
};

const KEY = "superoutine_dream_v1";
const EVENT = "superoutine-dream";

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const shiftDay = (d: Date, by: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + by);
  return x;
};

export function readDream(): DreamState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as DreamState;
    return s && typeof s.dream === "string" && Array.isArray(s.habits) ? { ...s, days: s.days ?? {}, wins: s.wins ?? {} } : null;
  } catch {
    return null;
  }
}

export function writeDream(s: DreamState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* storage full or blocked: the practice streak just won't persist */
  }
}

/** Days in a row with at least one tick, ending today (or yesterday, if today is still open). */
export function streakOf(s: DreamState | null, now = new Date()) {
  if (!s) return 0;
  const has = (d: Date) => (s.days[dayKey(d)]?.length ?? 0) > 0;
  let d = has(now) ? now : shiftDay(now, -1);
  let n = 0;
  while (has(d)) {
    n += 1;
    d = shiftDay(d, -1);
  }
  return n;
}

export const XP_PER_TICK = 10;
export const XP_PER_WIN = 20;
export const xpOf = (s: DreamState | null) =>
  s
    ? Object.values(s.days).reduce((a, t) => a + t.length * XP_PER_TICK, 0) +
      Object.values(s.wins).filter(Boolean).length * XP_PER_WIN
    : 0;

/** The app's level formula: level n needs n x 100 more XP than the one before. */
export function levelOf(xp: number) {
  let level = 1;
  let need = 100;
  let total = 0;
  while (total + need <= xp) {
    total += need;
    level += 1;
    need = level * 100;
  }
  return { level, into: xp - total, need };
}

/** Live view of the stored practice streak; null on the server and before the first read. */
export function useDream() {
  const [state, setState] = useState<DreamState | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const read = () => setState(readDream());
    read();
    setReady(true);
    window.addEventListener(EVENT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(EVENT, read);
      window.removeEventListener("storage", read);
    };
  }, []);
  return { state, ready };
}

export const DREAMS: { dream: string; habits: string[] }[] = [
  { dream: "Run a marathon", habits: ["Run or walk 20 minutes", "Stretch for 5 minutes", "Sleep by 11"] },
  { dream: "Read 24 books this year", habits: ["Read 20 pages", "No phone in bed", "Write one takeaway"] },
  { dream: "Speak a new language", habits: ["15 minutes of practice", "Learn 10 new words", "Listen to a podcast"] },
  { dream: "Get fit and strong", habits: ["Work out 30 minutes", "Drink 2L water", "Protein with every meal"] },
  { dream: "Build my own business", habits: ["One hour of deep work", "Talk to one customer", "Plan tomorrow"] },
  { dream: "Feel calm and focused", habits: ["Meditate 10 minutes", "Walk outside", "Journal three lines"] },
];
export const CUSTOM_HABITS = ["Work on it for 20 minutes", "Plan tomorrow's step", "Sleep by 11"];

/** A different small challenge every day, the same for everyone on that day. */
export const TINY_WINS = [
  "Drink a glass of water before your coffee",
  "Put your phone in another room for 30 minutes",
  "Write one sentence about how today went",
  "Take the stairs once today",
  "Read five pages of anything",
  "Tidy one surface in your home",
  "Go to bed 15 minutes earlier",
  "Send a kind message to someone",
  "Take a 10 minute walk without your phone",
  "Stretch for two minutes right now",
  "Eat one extra portion of vegetables",
  "Plan tomorrow's three most important tasks",
  "Do 10 push-ups or squats",
  "Spend five minutes learning something new",
  "Breathe slowly for one minute",
  "Write down three things you're grateful for",
  "Unfollow one account that drains you",
  "Finish one task you've been avoiding",
  "Get 10 minutes of sunlight",
  "Say no to one thing that doesn't matter",
  "Cook one meal yourself",
];
export const tinyWinFor = (d = new Date()) => {
  const start = new Date(d.getFullYear(), 0, 0);
  const doy = Math.floor((d.getTime() - start.getTime()) / 86400000);
  return TINY_WINS[(doy + d.getFullYear()) % TINY_WINS.length];
};
