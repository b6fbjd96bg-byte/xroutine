import { BarChart3, CalendarDays, Settings as SettingsIcon, ChevronRight } from "lucide-react";
import { PageIcon } from "@/components/dashboard/PageIcon";
import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import HabitGrid from "@/components/dashboard/HabitGrid";
import MonthSelector from "@/components/dashboard/MonthSelector";
import WeeklyHabits from "@/components/dashboard/WeeklyHabits";
import AIMotivationAgent from "@/components/dashboard/AIMotivationAgent";
import TodaysFocus from "@/components/dashboard/TodaysFocus";
import QuickStats from "@/components/dashboard/QuickStats";
import TopHabits from "@/components/dashboard/TopHabits";
import MomentumMeter from "@/components/dashboard/MomentumMeter";
import AchievementBadges from "@/components/dashboard/AchievementBadges";
import MoodCheckin from "@/components/dashboard/MoodCheckin";
import ComebackScore from "@/components/dashboard/ComebackScore";
import DailyPlanner from "@/components/dashboard/DailyPlanner";
import DailyJournal from "@/components/dashboard/DailyJournal";
import HabitStreaksCalendar from "@/components/dashboard/HabitStreaksCalendar";
import DashboardFocusTimer from "@/components/dashboard/DashboardFocusTimer";
import XPSystem from "@/components/gamification/XPSystem";
import FloatingXP from "@/components/gamification/FloatingXP";
import StreakProtection from "@/components/gamification/StreakProtection";
import ConfettiCelebration from "@/components/gamification/ConfettiCelebration";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import DailyLoginReward from "@/components/dashboard/DailyLoginReward";
import TrialNudge from "@/components/premium/TrialNudge";
import WelcomeBack from "@/components/dashboard/WelcomeBack";
import WeeklyReportCard from "@/components/dashboard/WeeklyReportCard";
import CommitmentCard from "@/components/dashboard/CommitmentCard";
import MilestoneShare from "@/components/dashboard/MilestoneShare";
import DashboardTour from "@/components/dashboard/DashboardTour";
import PushNotificationPrompt from "@/components/dashboard/PushNotificationPrompt";
import { useGameification } from "@/hooks/useGameification";
import { useHabits } from "@/hooks/useHabits";
import { useDailyLogin } from "@/hooks/useDailyLogin";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const Dashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const {
    habits, weeklyHabits, loading,
    addHabit, editHabit, deleteHabit, toggleDay,
    addWeeklyHabit, editWeeklyHabit, deleteWeeklyHabit, toggleWeek,
  } = useHabits(currentMonth);

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const prevCompletedToday = useRef<number>(0);
  const [taskStats, setTaskStats] = useState({ completed: 0, total: 0 });
  const handleTaskStats = useCallback((completed: number, total: number) => {
    setTaskStats(prev => (prev.completed === completed && prev.total === total ? prev : { completed, total }));
  }, []);

  const {
    totalXP, emergencySkipsRemaining, emergencySkipsUsed, isStreakProtected,
    xpNotifications, showConfetti,
    addDailyXP, addWeeklyXP, removeXPNotification, useEmergencySkip,
    triggerConfetti, resetConfetti,
  } = useGameification();

  const {
    streakCount, xpClaimed, isNewLogin, daysAway,
    dismissNewLogin, dismissWelcomeBack,
  } = useDailyLogin();

  const { canPrompt, requestPermission, dismissPrompt } = usePushNotifications();

  // Restore last scroll position on refresh (top on fresh visit)
  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const save = () => sessionStorage.setItem("dash_scroll", String(window.scrollY));
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, []);
  useEffect(() => {
    if (loading) return;
    const y = Number(sessionStorage.getItem("dash_scroll") || 0);
    setTimeout(() => window.scrollTo(0, y), 300);
  }, [loading]);

  // Show onboarding for new users (no habits and not loading)
  useEffect(() => {
    // Only brand-new accounts (signed up in the last 24 hours) that never finished it
    if (loading || habits.length > 0 || !user) return;
    const isNew = Date.now() - new Date(user.created_at).getTime() < 24 * 60 * 60 * 1000;
    if (isNew && !localStorage.getItem(`onboarding_done_${user.id}`)) setShowOnboarding(true);
  }, [loading, habits.length, user]);

  const today = new Date();
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const numberOfWeeks = Math.ceil(daysInMonth / 7);
  const currentDay =
    currentMonth.getMonth() === today.getMonth() && currentMonth.getFullYear() === today.getFullYear()
      ? today.getDate()
      : currentMonth > today ? 0 : daysInMonth;

  const completedToday = habits.filter((h) => h.completedDays.includes(currentDay)).length;
  const dailyCompletedForWeek = weeklyHabits.filter(h => h.completedWeeks.includes(Math.ceil(currentDay / 7))).length;

  const weeklyProgress = useMemo(() => {
    const weeks: { week: number; completed: number; goal: number; percentage: number }[] = [];
    const numWeeks = Math.ceil(daysInMonth / 7);
    for (let w = 0; w < numWeeks; w++) {
      const startDay = w * 7 + 1;
      const endDay = Math.min((w + 1) * 7, daysInMonth);
      const daysInWeek = endDay - startDay + 1;
      let weekCompleted = 0;
      const weekGoal = habits.length * daysInWeek;
      habits.forEach((habit) => {
        habit.completedDays.forEach((day) => {
          if (day >= startDay && day <= endDay) weekCompleted++;
        });
      });
      weeks.push({ week: w + 1, completed: weekCompleted, goal: weekGoal, percentage: weekGoal > 0 ? Math.round((weekCompleted / weekGoal) * 100) : 0 });
    }
    return weeks;
  }, [habits, daysInMonth]);

  const monthlyCompleted = habits.reduce((sum, h) => sum + h.completedDays.filter((d) => d <= currentDay).length, 0);
  const monthlyTotal = habits.length * currentDay;

  const habitStats = useMemo(() => habits.map((habit) => {
    const completed = habit.completedDays.length;
    const total = habit.goal;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    let currentStreak = 0;
    const sortedDays = [...habit.completedDays].sort((a, b) => b - a);
    for (let i = 0; i < sortedDays.length; i++) {
      if (sortedDays[i] === currentDay - i || sortedDays[i] === currentDay - i - 1) {
        currentStreak++;
      } else break;
    }
    return { name: habit.name, completed, total, percentage: Math.min(percentage, 100), currentStreak, longestStreak: currentStreak };
  }), [habits, currentDay]);

  const maxStreak = Math.max(...habitStats.map((h) => h.currentStreak), 0);
  const avgWeeklyProgress = weeklyProgress.length > 0 ? Math.round(weeklyProgress.reduce((sum, w) => sum + w.percentage, 0) / weeklyProgress.length) : 0;

  const bestDay = useMemo(() => {
    let best = 0, bestDayNum = 0;
    for (let day = 1; day <= currentDay; day++) {
      const completed = habits.filter(h => h.completedDays.includes(day)).length;
      if (completed > best || (completed === habits.length && completed > 0)) {
        best = completed;
        bestDayNum = day;
      }
    }
    return bestDayNum;
  }, [habits, currentDay]);

  const monthlyProgress = monthlyTotal > 0 ? Math.round((monthlyCompleted / monthlyTotal) * 100) : 0;

  useEffect(() => {
    if (habits.length > 0 && completedToday === habits.length && prevCompletedToday.current < habits.length) {
      triggerConfetti();
      toast({ title: "Perfect day", description: "Every habit ticked today. See you tomorrow." });
    }
    prevCompletedToday.current = completedToday;
  }, [completedToday, habits.length, triggerConfetti, toast]);

  const handleOnboardingComplete = useCallback(async (selectedHabits: { name: string; goal: number }[]) => {
    for (const h of selectedHabits) {
      await addHabit(h.name, h.goal);
    }
    if (user) localStorage.setItem(`onboarding_done_${user.id}`, "1");
    setShowOnboarding(false);
    toast({ title: "Your habits are ready", description: `${selectedHabits.length} habits added. Tick each one when it's done.` });
  }, [addHabit, toast]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground"><span className="h-5 w-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />Loading your habits</div>
      </div>
    );
  }

  if (showOnboarding && habits.length === 0) {
    return <OnboardingWizard onComplete={handleOnboardingComplete} />;
  }

  // Show welcome back screen for returning users


  const engaged = monthlyCompleted > 0 || weeklyHabits.some(h => h.completedWeeks.length > 0);
  const todayLabel = today.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
  const userName = user?.user_metadata?.display_name || "there";

  const handleToggleDay = async (habitId: string, day: number, event?: React.MouseEvent) => {
    const newlyCompleted = await toggleDay(habitId, day);
    if (newlyCompleted && day === currentDay && currentMonth.getMonth() === new Date().getMonth()) {
      addDailyXP(event);
    }
  };

  const handleToggleWeek = async (habitId: string, week: number, event?: React.MouseEvent) => {
    const newlyCompleted = await toggleWeek(habitId, week);
    if (newlyCompleted) {
      addWeeklyXP(event);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <FloatingXP notifications={xpNotifications} onComplete={removeXPNotification} />
      <ConfettiCelebration trigger={showConfetti} onComplete={resetConfetti} />
      <DashboardSidebar />

      <main className="md:ml-20 lg:ml-60 min-w-0 p-3 sm:p-5 lg:p-6 relative">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="max-w-[1400px] min-w-0 mx-auto space-y-4 sm:space-y-5">
          {/* Daily Login Reward */}
          <DailyLoginReward
            streakCount={streakCount}
            xpClaimed={xpClaimed}
            isNewLogin={isNewLogin}
            onDismiss={dismissNewLogin}
          />

          <TrialNudge />

          {/* Header */}
          <div className="flex flex-col justify-between gap-4 pt-1 sm:flex-row sm:items-end">
            <div className="flex items-center gap-3.5">
              <PageIcon name="habits" className="rise-load" />
              <div>
                <h1 className="rise-load font-display text-[28px] font-semibold leading-tight tracking-[-0.01em] sm:text-[32px]">
                  {habits.length === 0 ? "Your habits" : "Habits"}
                </h1>
                <p className="rise-load mt-1 text-[15px] text-muted-foreground" style={{ "--d": "90ms" } as React.CSSProperties}>{habits.length === 0 ? `Welcome, ${userName}. Add your first habit to get started` : todayLabel}</p>
              </div>
            </div>
            <MonthSelector currentMonth={currentMonth} onChange={(d) => { setCurrentMonth(d); setSelectedDate(null); }} onPrevMonth={() => { setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)); setSelectedDate(null); }} onNextMonth={() => { setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)); setSelectedDate(null); }} />
          </div>

          {/* Push Notification Prompt */}
          {engaged && <PushNotificationPrompt canPrompt={canPrompt} onAccept={requestPermission} onDismiss={dismissPrompt} />}


          <div className="stagger-in grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 [&>div]:min-w-0">
            <div id="tour-daily" className="lg:col-span-12">
              <HabitGrid habits={habits} daysInMonth={daysInMonth} currentDay={currentDay} onToggleDay={handleToggleDay} onAddHabit={addHabit} onEditHabit={editHabit} onDeleteHabit={deleteHabit} />
            </div>

            {engaged && <div className="lg:col-span-12"><QuickStats totalHabits={habits.length} completedToday={completedToday} currentStreak={maxStreak} weeklyProgress={avgWeeklyProgress} monthlyProgress={monthlyProgress} bestDay={bestDay} /></div>}

            {<>
              <div className="lg:col-span-12"><SectionTitle title="Today" /></div>
              <div className="lg:col-span-4"><TodaysFocus habits={habits} currentDay={currentDay} onToggleDay={handleToggleDay} tasksCompleted={taskStats.completed} tasksTotal={taskStats.total} /></div>
              <div className="lg:col-span-4"><DailyPlanner onStatsChange={handleTaskStats} onTaskCompleted={addDailyXP} /></div>
              <div className="lg:col-span-4 space-y-4"><DashboardFocusTimer habits={habits} /><DailyJournal /></div>
            </>}

            <div className="lg:col-span-12"><SectionTitle title="This week" /></div>
            <div id="tour-weekly" className="lg:col-span-8">
              <WeeklyHabits habits={weeklyHabits} numberOfWeeks={numberOfWeeks} onToggleWeek={handleToggleWeek} onAddHabit={addWeeklyHabit} onEditHabit={editWeeklyHabit} onDeleteHabit={deleteWeeklyHabit} />
            </div>
            <div className="lg:col-span-4 space-y-4">
              <CommitmentCard />
              {engaged && <WeeklyReportCard habits={habits} totalXP={totalXP} currentDay={currentDay} maxStreak={maxStreak} />}
            </div>

            {engaged && <>
              <div className="lg:col-span-12"><SectionTitle title="Streaks" /></div>
              {habits.length > 0 && <div className="lg:col-span-7"><HabitStreaksCalendar habits={habits} currentDay={currentDay} /></div>}
              <div className={habits.length > 0 ? "lg:col-span-5" : "lg:col-span-12"}><MilestoneShare habits={habits} totalXP={totalXP} maxStreak={maxStreak} currentDay={currentDay} /></div>
            </>}
          </div>

          {engaged && <>
          {/* Collapsible advanced sections */}
          <div className="glass-card p-4 sm:p-5">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between text-muted-foreground hover:text-foreground transition-colors"
            >
              <span className="text-[15px] font-medium">More insights and rewards</span>
              <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${showAdvanced ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {showAdvanced && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <XPSystem totalXP={totalXP} dailyCompleted={completedToday} weeklyCompleted={dailyCompletedForWeek} />
                      <StreakProtection emergencySkipsRemaining={emergencySkipsRemaining} emergencySkipsUsed={emergencySkipsUsed} isStreakProtected={isStreakProtected} currentStreak={maxStreak} onUseSkip={useEmergencySkip} />
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <MomentumMeter habits={habits} currentDay={currentDay} />
                      <ComebackScore habits={habits} currentDay={currentDay} />
                    </div>
                    {habitStats.length > 0 && <TopHabits habits={habitStats} />}
                    <MoodCheckin completedToday={completedToday} totalHabits={habits.length} />
                    <AchievementBadges habits={habits} currentDay={currentDay} totalXP={totalXP} maxStreak={maxStreak} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <nav aria-label="More" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { to: "/dashboard/calendar", icon: CalendarDays, title: "Calendar", hint: "Look back at any day" },
              { to: "/dashboard/analytics", icon: BarChart3, title: "Analytics", hint: "Patterns and best days" },
              { to: "/dashboard/settings", icon: SettingsIcon, title: "Settings", hint: "Theme, reminders and data" },
            ].map(({ to, icon: Icon, title, hint }) => (
              <Link key={to} to={to} className="glass-card lift-hover group flex items-center gap-3 p-4 hover:bg-secondary/60">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground/70"><Icon className="h-[18px] w-[18px]" strokeWidth={1.75} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium">{title}</span>
                  <span className="block text-[13px] text-muted-foreground">{hint}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
            ))}
          </nav>
          </>}
        </motion.div>
      </main>

      <DashboardTour userId={user?.id} createdAt={user?.created_at} />
      <AIMotivationAgent completedToday={completedToday} totalHabits={habits.length} currentStreak={maxStreak} weeklyProgress={avgWeeklyProgress} />
    </div>
  );
};

const SectionTitle = ({ title }: { title: string }) => (
  <div className="flex min-w-0 items-center gap-4 pt-4">
    <h2 className="shrink-0 font-display text-lg font-semibold sm:text-xl">{title}</h2>
    <div className="line-grow h-px flex-1 bg-border" />
  </div>
);

export default Dashboard;
