import { BarChart3, Bell, Brain, Calendar, Flame, PartyPopper, Quote, Share2, Shield, Timer, Zap } from "lucide-react";

const features = [
  { icon: Zap, title: "XP and levels", description: "Earn XP for every tick and level up as you stay consistent" },
  { icon: Shield, title: "Life Happens pass", description: "Skip a rough day without losing your streak, up to three times a month" },
  { icon: Timer, title: "Focus timer", description: "A Pomodoro-style countdown for deep-work habits like reading or study" },
  { icon: BarChart3, title: "Smart analytics", description: "Trends, best days and AI insights into your patterns" },
  { icon: Brain, title: "Habit stacking", description: "Link a new habit to one you already do, like flashcards after coffee" },
  { icon: PartyPopper, title: "Celebrations and badges", description: "Confetti for a perfect day and badges for the milestones that matter" },
  { icon: Calendar, title: "Heatmap calendar", description: "Your whole month at a glance, shaded by how much you got done" },
  { icon: Flame, title: "Streak tracking", description: "Watch the flame grow with every day you show up" },
  { icon: Quote, title: "Daily motivation", description: "A fresh quote each day to start on" },
  { icon: Bell, title: "Smart reminders", description: "Personal nudges that fit around your routine" },
  { icon: Share2, title: "Share milestones", description: "Share a streak or milestone with the friends keeping you honest" },
];

const Features = () => (
  <section id="features" aria-label="Features" className="border-t border-border px-5 py-24 sm:px-8 sm:py-28">
    <div className="mx-auto max-w-6xl">
      <div className="max-w-2xl">
        <h2 className="font-display text-[32px] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[44px]">
          Small rewards for showing up every day
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Every feature is built on habit psychology, from XP that keeps you motivated to analytics that show you your patterns.
        </p>
      </div>

      <ul className="mt-14 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, description }) => (
          <li key={title} className="flex gap-4 border-t border-border py-6">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground/70">
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-semibold leading-snug">{title}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default Features;
