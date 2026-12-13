import { useState } from "react";
import AnimatedNumber from "@/components/ui/animated-number";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Plus, ChevronUp, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import HabitActions from "./HabitActions";
import { useSubscription } from "@/hooks/useSubscription";
import UpgradePrompt from "@/components/premium/UpgradePrompt";

interface WeeklyHabit {
  id: string;
  name: string;
  goal: number;
  completedWeeks: number[];
}

interface WeeklyHabitsProps {
  habits: WeeklyHabit[];
  numberOfWeeks: number;
  onToggleWeek: (habitId: string, week: number, event?: React.MouseEvent) => void;
  onAddHabit: (name: string, goal: number) => void;
  onEditHabit: (id: string, name: string, goal: number) => void;
  onDeleteHabit: (id: string) => void;
}

// Same habit colors as the daily grid: a color only ever means "this habit"
const habitColors = ["bg-chart-pink", "bg-chart-purple", "bg-chart-blue", "bg-chart-yellow", "bg-chart-cyan", "bg-primary"];

const WeeklyHabits = ({ habits, numberOfWeeks, onToggleWeek, onAddHabit, onEditHabit, onDeleteHabit }: WeeklyHabitsProps) => {
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitGoal, setNewHabitGoal] = useState("5");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const { limits } = useSubscription();
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [justTicked, setJustTicked] = useState<string | null>(null);
  const atLimit = habits.length >= limits.maxWeeklyHabits;

  const weeks = Array.from({ length: numberOfWeeks }, (_, i) => i + 1);

  const handleAddHabit = () => {
    if (atLimit) {
      setIsDialogOpen(false);
      setShowUpgrade(true);
      return;
    }
    if (newHabitName.trim()) {
      onAddHabit(newHabitName, parseInt(newHabitGoal) || 5);
      setNewHabitName("");
      setNewHabitGoal("5");
      setIsDialogOpen(false);
    }
  };

  // Calculate weekly progress
  const weeklyProgress = weeks.map((week) => {
    const completed = habits.filter((h) => h.completedWeeks.includes(week)).length;
    const goal = habits.length;
    return { week, completed, goal, percentage: goal > 0 ? Math.round((completed / goal) * 100) : 0 };
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="glass-card overflow-hidden"
    >
      {/* Header */}
      <div 
        className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6 cursor-pointer hover:bg-secondary/20 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2 className="text-lg sm:text-xl font-semibold font-display">Weekly habits</h2>
          <span className="text-[13px] text-muted-foreground tabular-nums">
            {habits.length} {habits.length === 1 ? "habit" : "habits"}, {numberOfWeeks} weeks
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild onClick={(e) => {
              e.stopPropagation();
              if (atLimit) {
                e.preventDefault();
                setShowUpgrade(true);
              }
            }}>
              <Button variant="default" size="sm">
                <Plus className="w-4 h-4" />
                Add weekly habit
                {atLimit && <Crown className="ml-0.5 h-3.5 w-3.5" />}
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle className="font-display">Add a weekly habit</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="weeklyHabitName">Habit Name</Label>
                  <Input
                    id="weeklyHabitName"
                    placeholder="e.g., Laundry"
                    value={newHabitName}
                    onChange={(e) => setNewHabitName(e.target.value)}
                    className="bg-secondary/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weeklyHabitGoal">Monthly Goal (weeks)</Label>
                  <Input
                    id="weeklyHabitGoal"
                    type="number"
                    placeholder="5"
                    value={newHabitGoal}
                    onChange={(e) => setNewHabitGoal(e.target.value)}
                    className="bg-secondary/50"
                  />
                </div>
                <Button onClick={handleAddHabit} className="w-full">
                  Add Weekly Habit
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <motion.div
            animate={{ rotate: isExpanded ? 0 : 180 }}
            transition={{ duration: 0.3 }}
          >
            <ChevronUp className="w-5 h-5 text-muted-foreground" />
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="overflow-x-auto">
            <div className="min-w-[580px] sm:min-w-[760px] px-4 sm:px-6 pb-6">
              {/* Week Headers */}
              <div className="grid grid-cols-[120px_40px_repeat(5,minmax(44px,1fr))_90px] sm:grid-cols-[180px_60px_repeat(5,1fr)_100px] gap-2 sm:gap-3 mb-4">
                <div className="text-sm font-medium text-muted-foreground sticky left-0 z-20 bg-card">Habit</div>
                <div className="text-sm font-medium text-muted-foreground text-center">Goal</div>
                {weeks.map((week, index) => (
                  <div 
                    key={week} 
                    className="text-center"
                  >
                    <div className="text-[13px] text-muted-foreground whitespace-nowrap tabular-nums">
                      Week {week}
                    </div>
                  </div>
                ))}
                <div className="text-sm font-medium text-muted-foreground text-center">Progress</div>
              </div>

              {/* Habits */}
              {habits.map((habit, index) => {
                const completedCount = habit.completedWeeks.length;
                const percentage = habit.goal > 0 ? Math.round((completedCount / habit.goal) * 100) : 0;

                return (
                  <div
                    key={habit.id}
                    className="grid grid-cols-[120px_40px_repeat(5,minmax(44px,1fr))_90px] sm:grid-cols-[180px_60px_repeat(5,1fr)_100px] gap-2 sm:gap-3 py-2.5 border-t border-border/70 items-center group select-none row-in"
                    style={{ "--i": Math.min(index, 12) } as React.CSSProperties}
                  >
                    <div className="text-sm font-medium truncate flex items-center gap-1 sticky left-0 z-20 bg-card">
                      <span className={cn("mr-1 h-2 w-2 shrink-0 rounded-full", habitColors[index % habitColors.length])} />
                      <span className="truncate">{habit.name}</span>
                      <HabitActions
                        habitId={habit.id}
                        habitName={habit.name}
                        habitGoal={habit.goal}
                        onEdit={onEditHabit}
                        onDelete={onDeleteHabit}
                      />
                    </div>
                    <div className="text-sm text-muted-foreground text-center tabular-nums">{habit.goal}</div>
                    {weeks.map((week) => {
                      const isCompleted = habit.completedWeeks.includes(week);
                      const fresh = isCompleted && justTicked === `${habit.id}-${week}`;

                      return (
                        <div key={week} className="flex justify-center">
                          <button
                            type="button"
                            onClick={(e) => {
                              setJustTicked(isCompleted ? null : `${habit.id}-${week}`);
                              onToggleWeek(habit.id, week, e);
                            }}
                            className={cn(
                              "relative w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] flex items-center justify-center transition-[background-color,box-shadow,transform] duration-200 ease-out touch-manipulation active:scale-90 [@media(hover:hover)]:hover:scale-105",
                              fresh && "tick-pop",
                              isCompleted
                                ? cn(habitColors[index % habitColors.length], "text-white dark:text-background")
                                : "bg-secondary shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.06)] hover:bg-foreground/10"
                            )}
                          >
                            {isCompleted && <Check className={cn("w-5 h-5", fresh && "tick-draw")} strokeWidth={2.5} />}
                            {fresh && <span className={cn("burst", habitColors[index % habitColors.length].replace("bg-", "text-"))} />}
                          </button>
                        </div>
                      );
                    })}
                    <div className="flex items-center justify-center gap-2">
                      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out" style={{ width: `${Math.min(percentage, 100)}%` }} />
                      </div>
                      <span className="text-[13px] font-medium text-foreground w-10 text-right tabular-nums">
                        <AnimatedNumber value={percentage} suffix="%" />
                      </span>
                    </div>
                  </div>
                );
              })}

              {habits.length === 0 && (
                <div className="text-center py-8 text-muted-foreground border-t border-border/70">
                  <p>No weekly habits yet. Add one, like a gym session or meal prep</p>
                </div>
              )}

              {/* Weekly Summary */}
              {habits.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="grid grid-cols-[120px_40px_repeat(5,minmax(44px,1fr))_90px] sm:grid-cols-[180px_60px_repeat(5,1fr)_100px] gap-2 sm:gap-3 pt-4 mt-2 border-t border-border"
                >
                  <div className="text-sm font-medium sticky left-0 z-20 bg-card">Weekly progress</div>
                  <div></div>
                  {weeklyProgress.map((wp, index) => (
                    <div key={wp.week} className="text-center">
                      <div className="font-display text-lg font-semibold text-foreground tabular-nums"><AnimatedNumber value={wp.percentage} suffix="%" /></div>
                      <div className="text-xs text-muted-foreground tabular-nums">{wp.completed}/{wp.goal}</div>
                    </div>
                  ))}
                  <div></div>
                </motion.div>
              )}
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <UpgradePrompt
        open={showUpgrade}
        onOpenChange={setShowUpgrade}
        feature={`You've reached the free limit of ${limits.maxWeeklyHabits} weekly habits. Upgrade for unlimited habits.`}
      />
    </motion.div>
  );
};

export default WeeklyHabits;