import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import AnimatedNumber from "@/components/ui/animated-number";

interface QuickStatsProps {
  totalHabits: number;
  completedToday: number;
  currentStreak: number;
  weeklyProgress: number;
  monthlyProgress: number;
  bestDay: number;
}

const QuickStats = ({
  totalHabits,
  completedToday,
  currentStreak,
  weeklyProgress,
  monthlyProgress,
  bestDay,
}: QuickStatsProps) => {
  // Figures only: a label, a number and one line of context. Green marks today, ember marks the streak.
  const stats: { label: string; value: ReactNode; sub: string; tone?: string; flame?: boolean }[] = [
    { label: "Today", value: <AnimatedNumber value={totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0} suffix="%" />, sub: `${completedToday} of ${totalHabits} ticked`, tone: "text-primary" },
    { label: "Current streak", value: <AnimatedNumber value={currentStreak} />, sub: currentStreak === 1 ? "day in a row" : "days in a row", tone: "text-streak", flame: currentStreak > 0 },
    { label: "This week", value: <AnimatedNumber value={weeklyProgress} suffix="%" />, sub: "of planned ticks" },
    { label: "This month", value: <AnimatedNumber value={monthlyProgress} suffix="%" />, sub: "of planned ticks" },
    { label: "Best day", value: bestDay > 0 ? <AnimatedNumber value={bestDay} prefix="Day " /> : "None yet", sub: "most habits ticked" },
    { label: "Habits", value: <AnimatedNumber value={totalHabits} />, sub: "tracked daily" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
      {stats.map((stat) => (
        <div key={stat.label} className="glass-card lift-hover p-4">
          <p className="text-[13px] text-muted-foreground">{stat.label}</p>
          <p className={cn("mt-1.5 flex items-center gap-1.5 font-display text-[26px] font-semibold leading-none tabular-nums", stat.tone ?? "text-foreground")}>
            {stat.flame && <Flame className="flicker h-5 w-5" strokeWidth={2} />}
            {stat.value}
          </p>
          <p className="mt-2 text-[13px] text-muted-foreground">{stat.sub}</p>
        </div>
      ))}
    </div>
  );
};

export default QuickStats;
