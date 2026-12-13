import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Plus, ChevronUp, Play, Link2, Crown } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import HabitActions from "./HabitActions";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip } from "recharts";

const CHART_COLORS = ["hsl(var(--chart-pink))", "hsl(var(--chart-purple))", "hsl(var(--chart-blue))", "hsl(var(--chart-yellow))", "hsl(var(--chart-cyan))", "hsl(var(--primary))"];
import FocusTimer from "@/components/gamification/FocusTimer";
import { useSubscription } from "@/hooks/useSubscription";
import UpgradePrompt from "@/components/premium/UpgradePrompt";

interface Habit {
  id: string;
  name: string;
  goal: number;
  completedDays: number[];
  linkedTo?: string; // Habit bundling - linked to another habit
  hasFocusTimer?: boolean; // Whether this habit has a focus timer
}

interface HabitGridProps {
  habits: Habit[];
  daysInMonth: number;
  currentDay: number;
  onToggleDay: (habitId: string, day: number, event?: React.MouseEvent) => void;
  onAddHabit: (name: string, goal: number, linkedTo?: string) => void;
  onEditHabit: (id: string, name: string, goal: number) => void;
  onDeleteHabit: (id: string) => void;
}

const habitPalette = [
  { text: "text-chart-pink", bg: "bg-chart-pink", dot: "bg-chart-pink" },
  { text: "text-chart-purple", bg: "bg-chart-purple", dot: "bg-chart-purple" },
  { text: "text-chart-blue", bg: "bg-chart-blue", dot: "bg-chart-blue" },
  { text: "text-chart-yellow", bg: "bg-chart-yellow", dot: "bg-chart-yellow" },
  { text: "text-chart-cyan", bg: "bg-chart-cyan", dot: "bg-chart-cyan" },
  { text: "text-primary", bg: "bg-primary", dot: "bg-primary" },
];

// Habits that can have focus timers
const focusTimerHabits = ["meditation", "reading", "study", "work", "focus", "deep work", "writing"];

const HabitGrid = ({ habits, daysInMonth, currentDay, onToggleDay, onAddHabit, onEditHabit, onDeleteHabit }: HabitGridProps) => {
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitGoal, setNewHabitGoal] = useState("30");
  const [linkedHabit, setLinkedHabit] = useState<string>("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [focusTimerHabit, setFocusTimerHabit] = useState<Habit | null>(null);
  const { limits } = useSubscription();
  const [showUpgrade, setShowUpgrade] = useState(false);
  // Only the cell the user just ticked celebrates, so the page stays calm on load
  const [justTicked, setJustTicked] = useState<string | null>(null);
  const atLimit = habits.length >= limits.maxDailyHabits;

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getWeekNumber = (day: number) => Math.ceil(day / 7) - 1;
  // Week bars are quiet separators; only the week you are in is marked
  const getWeekColor = (day: number) => (currentDay > 0 && getWeekNumber(day) === getWeekNumber(currentDay) ? "bg-primary/70" : "bg-foreground/10");

  const canHaveFocusTimer = (name: string) => {
    return focusTimerHabits.some(h => name.toLowerCase().includes(h));
  };

  const handleAddHabit = () => {
    if (atLimit) {
      setIsDialogOpen(false);
      setShowUpgrade(true);
      return;
    }
    if (newHabitName.trim()) {
      onAddHabit(newHabitName, parseInt(newHabitGoal) || 30, linkedHabit && linkedHabit !== "none" ? linkedHabit : undefined);
      setNewHabitName("");
      setNewHabitGoal("30");
      setLinkedHabit("");
      setIsDialogOpen(false);
    }
  };

  return (
    <div className="glass-card min-w-0 overflow-hidden">
      {/* Header */}
      <div 
        className="flex items-center justify-between gap-2 p-3 sm:p-4 cursor-pointer hover:bg-secondary/20 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-4 min-w-0">
          <h2 className="text-lg sm:text-xl font-semibold font-display whitespace-nowrap">Daily habits</h2>
          <span className="text-[13px] text-muted-foreground whitespace-nowrap tabular-nums">
            {habits.length} {habits.length === 1 ? "habit" : "habits"}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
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
                Add habit
                {atLimit && <Crown className="ml-0.5 h-3.5 w-3.5" />}
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle className="font-display">Add a habit</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="habitName">Habit name</Label>
                  <Input
                    id="habitName"
                    placeholder="Meditation"
                    value={newHabitName}
                    onChange={(e) => setNewHabitName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddHabit()}
                    autoFocus
                    className="bg-secondary/50"
                  />
                </div>
                <Button onClick={handleAddHabit} className="w-full">
                  Add habit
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
            className="min-w-0"
          >
            <div className="max-h-[280px] overflow-auto overscroll-x-contain" data-testid="habit-scroll">
            <div className="w-max min-w-full px-6 pb-3">
              {/* Header */}
              <div className="grid grid-cols-[150px_60px_repeat(31,32px)] gap-1 mb-2">
                <div className="text-sm font-medium text-muted-foreground sticky left-0 z-20 bg-card -ml-6 pl-6 -my-1 py-1 flex items-center">Habit</div>
                <div className="text-sm font-medium text-muted-foreground text-center">Goal</div>
                {days.map((day) => (
                  <div
                    key={day}
                    className={cn(
                      "text-xs text-center flex flex-col items-center justify-center tabular-nums",
                      day === currentDay ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    <span className="text-[11px] text-muted-foreground">
                      {dayNames[(day - 1) % 7]}
                    </span>
                    <span className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center",
                      day === currentDay && "bg-foreground font-medium text-background"
                    )}>
                      {day}
                    </span>
                  </div>
                ))}
              </div>

              {/* Week indicators */}
              <div className="grid grid-cols-[150px_60px_repeat(31,32px)] gap-1 mb-4">
                <div className="sticky left-0 z-20 bg-card -ml-6 pl-6 self-stretch"></div>
                <div></div>
                {days.map((day) => (
                  <div key={day} className="flex justify-center">
                    <div className={cn("w-full h-1 rounded-full", getWeekColor(day))} />
                  </div>
                ))}
              </div>

              {/* Habits */}
              <TooltipProvider>
              {habits.map((habit, index) => {
                const linkedHabitName = habit.linkedTo 
                  ? habits.find(h => h.id === habit.linkedTo)?.name 
                  : null;
                const showFocusButton = canHaveFocusTimer(habit.name);
                const color = habitPalette[index % habitPalette.length];

                return (
                <div
                  key={habit.id}
                  className="grid grid-cols-[150px_60px_repeat(31,32px)] gap-1 py-1.5 border-t border-border/70 group select-none row-in [-webkit-tap-highlight-color:transparent]"
                  style={{ "--i": Math.min(index, 12) } as React.CSSProperties}
                >
                  <div className="text-sm truncate flex items-center gap-1 sticky left-0 z-20 bg-card -ml-6 pl-6 -my-1.5 py-1.5 shadow-[1px_0_0_hsl(var(--border))]">
                    <div className="flex flex-col flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <span className={cn("w-2 h-2 rounded-full shrink-0 mr-1", color.dot)} />
                        <span className="truncate font-medium text-foreground">{habit.name}</span>
                        {showFocusButton && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setFocusTimerHabit(habit);
                                }}
                              >
                                <Play className="w-3 h-3 text-primary" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Focus Timer</TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                      {linkedHabitName && (
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1 pl-3">
                          <Link2 className="w-2.5 h-2.5" />
                          After: {linkedHabitName}
                        </span>
                      )}
                    </div>
                    <HabitActions
                      habitId={habit.id}
                      habitName={habit.name}
                      habitGoal={habit.goal}
                      onEdit={onEditHabit}
                      onDelete={onDeleteHabit}
                    />
                  </div>
                  <div className="text-sm text-muted-foreground text-center flex items-center justify-center tabular-nums">
                    {habit.goal}
                  </div>
                  {days.map((day) => {
                    const isCompleted = habit.completedDays.includes(day);
                    const isPast = day < currentDay;
                    const isToday = day === currentDay;
                    const isFuture = false; // every day of the month can be ticked
                    const fresh = isCompleted && justTicked === `${habit.id}-${day}`;

                    return (
                      <button
                        type="button"
                        key={day}
                        aria-label={`${habit.name}, day ${day}`}
                        aria-pressed={isCompleted}
                        onClick={(e) => {
                          if (isFuture) return;
                          setJustTicked(isCompleted ? null : `${habit.id}-${day}`);
                          onToggleDay(habit.id, day, e);
                        }}
                        disabled={isFuture}
                        className={cn(
                          "relative w-7 h-7 rounded-[7px] flex items-center justify-center transition-[background-color,box-shadow,transform] duration-200 ease-out touch-manipulation select-none active:scale-90 [@media(hover:hover)]:hover:scale-110 [-webkit-tap-highlight-color:transparent]",
                          fresh && "tick-pop",
                          !isCompleted && isToday && "today-pulse",
                          isCompleted && cn(color.bg, "text-white dark:text-background"),
                          !isCompleted && (isPast || day > currentDay) && "bg-secondary shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.06)] hover:bg-foreground/10",
                          !isCompleted && isToday && "bg-secondary shadow-[inset_0_0_0_1.5px_hsl(var(--foreground)/0.3)] hover:bg-primary/15",
                          isFuture && "bg-secondary/20 cursor-not-allowed opacity-40"
                        )}
                      >
                        {isCompleted && (
                          <Check className={cn("w-4 h-4", fresh && "tick-draw")} strokeWidth={2.5} />
                        )}
                        {fresh && <span className={cn("burst", color.text)} />}
                      </button>
                    );
                  })}
                </div>
              );
              })}
              </TooltipProvider>

              {habits.length === 0 && (
                <div className="text-center py-8 text-muted-foreground border-t border-border/70">
                  <p>No habits yet. Add one to start your first streak</p>
                </div>
              )}
            </div>
            </div>

              {habits.length > 0 && (
                <div id="tour-trend" className="px-4 pb-4 pt-4 sm:px-6 border-t border-border/70 min-w-0" data-testid="habit-trend">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-[15px] font-medium text-foreground">Completion trend</span>
                    <span className="text-[13px] text-muted-foreground">Updates as you tick</span>
                  </div>
                  <div className="h-40 sm:h-44 w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={Array.from({ length: daysInMonth }, (_, i) => ({ day: i + 1, pct: i + 1 > currentDay ? null : Math.round((habits.filter((h) => h.completedDays.includes(i + 1)).length / habits.length) * 100) }))} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid stroke="hsl(var(--foreground) / 0.06)" vertical={false} />
                        <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} tickLine={false} axisLine={false} interval={daysInMonth > 20 ? 1 : 0} />
                        <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(v: number) => `${v}%`} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} tickLine={false} axisLine={false} />
                        <RTooltip cursor={{ stroke: "hsl(var(--foreground) / 0.15)" }} contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 10, fontSize: 13 }} labelFormatter={(d) => `Day ${d}`} formatter={(v: number) => [`${v}%`, "Completed"]} />
                        <Area type="monotone" dataKey="pct" stroke="hsl(var(--primary))" strokeWidth={2} fill="hsl(var(--primary))" fillOpacity={0.08} dot={false} activeDot={{ r: 4, strokeWidth: 0, fill: "hsl(var(--primary))" }} isAnimationActive animationDuration={600} animationEasing="ease-out" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

          </motion.div>
        )}
      </AnimatePresence>

      {/* Focus Timer Modal */}
      {focusTimerHabit && (
        <FocusTimer
          habitName={focusTimerHabit.name}
          isOpen={!!focusTimerHabit}
          onClose={() => setFocusTimerHabit(null)}
          onComplete={() => {
            if (focusTimerHabit) {
              onToggleDay(focusTimerHabit.id, currentDay);
            }
            setFocusTimerHabit(null);
          }}
        />
      )}

      <UpgradePrompt
        open={showUpgrade}
        onOpenChange={setShowUpgrade}
        feature={`You've reached the free limit of ${limits.maxDailyHabits} daily habits. Upgrade for unlimited habits.`}
      />
    </div>
  );
};

export default HabitGrid;