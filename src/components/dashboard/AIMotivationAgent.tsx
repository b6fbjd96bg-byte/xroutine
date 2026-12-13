import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Sparkles, X, MessageCircle, Trophy, Target, Flame, Heart, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AIMotivationAgentProps {
  completedToday: number;
  totalHabits: number;
  currentStreak: number;
  weeklyProgress: number;
  userName?: string;
}

const motivationalMessages = {
  morning: [
    "Rise and shine! A new day means new opportunities to build great habits.",
    "Good morning, champion! Every habit you complete today is a step toward your best self.",
    "The early bird gets the worm! Let's make today count.",
  ],
  lowProgress: [
    "Hey, I noticed you're a bit behind today. No worries! Start with just one small habit.",
    "Every expert was once a beginner. Pick one habit and start there",
    "Progress, not perfection. One tick today is a win",
  ],
  midProgress: [
    "You're making real progress. Keep the momentum going",
    "Halfway there. A few more ticks and today is done",
    "Your consistency is showing. Let's tick a few more",
  ],
  highProgress: [
    "Nearly everything is ticked today. One more for a perfect day",
    "Strong day. This is how momentum builds",
    "Almost a perfect day. Finish it off",
  ],
  complete: [
    "Every habit ticked today. That's a perfect day",
    "100% completion! You're a habit-building machine!",
    "Perfect day. Your future self will thank you",
  ],
  streak: [
    "A {streak}-day streak. Keep it going tomorrow",
    "{streak} days in a row. Consistency is doing its work",
    "{streak} days of dedication. You're rewriting your story!",
  ],
};

const tips = [
  { icon: Target, text: "Start with your easiest habit to build momentum", color: "text-chart-purple" },
  { icon: Flame, text: "Never break the chain! Streaks build lasting habits", color: "text-chart-yellow" },
  { icon: Heart, text: "Be kind to yourself on tough days - tomorrow is fresh", color: "text-chart-pink" },
  { icon: Zap, text: "Stack new habits with existing routines for success", color: "text-chart-cyan" },
  { icon: Trophy, text: "Celebrate small wins - they compound into big changes", color: "text-primary" },
];

const AIMotivationAgent = ({ 
  completedToday, 
  totalHabits, 
  currentStreak, 
  weeklyProgress,
  userName = "Champion"
}: AIMotivationAgentProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMessage, setCurrentMessage] = useState("");
  const [currentTip, setCurrentTip] = useState(tips[0]);
  const [isTyping, setIsTyping] = useState(false);
  const [showNotification, setShowNotification] = useState(true);

  const progressPercentage = totalHabits > 0 ? (completedToday / totalHabits) * 100 : 0;

  const getAppropriateMessage = () => {
    const hour = new Date().getHours();
    let messagePool: string[];

    if (progressPercentage >= 100) {
      messagePool = motivationalMessages.complete;
    } else if (progressPercentage >= 70) {
      messagePool = motivationalMessages.highProgress;
    } else if (progressPercentage >= 40) {
      messagePool = motivationalMessages.midProgress;
    } else if (progressPercentage > 0) {
      messagePool = motivationalMessages.lowProgress;
    } else if (hour < 12) {
      messagePool = motivationalMessages.morning;
    } else {
      messagePool = motivationalMessages.lowProgress;
    }

    // Add streak message occasionally
    if (currentStreak >= 3 && Math.random() > 0.5) {
      const streakMessage = motivationalMessages.streak[
        Math.floor(Math.random() * motivationalMessages.streak.length)
      ].replace("{streak}", currentStreak.toString());
      return streakMessage;
    }

    return messagePool[Math.floor(Math.random() * messagePool.length)];
  };

  useEffect(() => {
    if (isOpen) {
      setIsTyping(true);
      const message = getAppropriateMessage();
      let index = 0;
      setCurrentMessage("");
      
      const typingInterval = setInterval(() => {
        if (index < message.length) {
          setCurrentMessage(prev => prev + message[index]);
          index++;
        } else {
          setIsTyping(false);
          clearInterval(typingInterval);
        }
      }, 30);

      return () => clearInterval(typingInterval);
    }
  }, [isOpen, completedToday]);

  useEffect(() => {
    const tipInterval = setInterval(() => {
      setCurrentTip(tips[Math.floor(Math.random() * tips.length)]);
    }, 10000);
    return () => clearInterval(tipInterval);
  }, []);

  const handleOpen = () => {
    setIsOpen(true);
    setShowNotification(false);
  };

  return (
    <>
      {/* Floating AI Button */}
      <motion.div
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 scale-75 sm:scale-100 origin-bottom-right"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          onClick={handleOpen}
          aria-label="Open Routine AI"
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[inset_0_-2px_0_hsl(0_0%_0%/0.14),0_10px_24px_-10px_hsl(33_30%_20%/0.45)] transition-[background-color,transform] duration-150 hover:bg-primary/90 active:scale-95"
        >
          <Bot className="h-6 w-6" strokeWidth={1.75} />

          {/* Notification badge */}
          <AnimatePresence>
            {showNotification && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute right-0.5 top-0.5 h-3.5 w-3.5 rounded-full bg-streak ring-2 ring-background"
                aria-label="New message"
              />
            )}
          </AnimatePresence>
        </button>
      </motion.div>

      {/* AI Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-background/60 backdrop-blur-sm z-50"
            />
            
            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, y: 100, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 100, scale: 0.9 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-4 right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6 sm:w-[380px] max-h-[70vh] sm:max-h-[500px] z-50 glass-card overflow-hidden"
            >
              {/* Header */}
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                    <Bot className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold font-display">Routine AI</h3>
                    <p className="text-xs text-muted-foreground">Your motivation coach</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                  className="h-8 w-8"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Content */}
              <div className="p-4 space-y-4 max-h-[350px] overflow-y-auto">
                {/* Greeting */}
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary flex-shrink-0 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div className="flex-1">
                    <div className="glass-card p-3 rounded-2xl rounded-tl-sm">
                      <p className="text-sm">
                        Hey {userName}!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Main message */}
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary flex-shrink-0 flex items-center justify-center">
                    <MessageCircle className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div className="flex-1">
                    <div className="glass-card p-3 rounded-2xl rounded-tl-sm">
                      <p className="text-sm min-h-[40px]">
                        {currentMessage}
                        {isTyping && (
                          <motion.span
                            animate={{ opacity: [1, 0] }}
                            transition={{ duration: 0.5, repeat: Infinity }}
                          >
                            |
                          </motion.span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stats Summary */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="grid grid-cols-3 gap-2"
                >
                  <div className="glass-card p-3 text-center">
                    <div className="text-lg font-semibold text-primary tabular-nums">{completedToday}/{totalHabits}</div>
                    <div className="text-xs text-muted-foreground">Today</div>
                  </div>
                  <div className="glass-card p-3 text-center">
                    <div className="text-lg font-semibold text-streak flex items-center justify-center gap-1 tabular-nums">
                      <Flame className="w-4 h-4" />
                      {currentStreak}
                    </div>
                    <div className="text-xs text-muted-foreground">Streak</div>
                  </div>
                  <div className="glass-card p-3 text-center">
                    <div className="text-lg font-semibold text-foreground tabular-nums">{weeklyProgress}%</div>
                    <div className="text-xs text-muted-foreground">Weekly</div>
                  </div>
                </motion.div>

                {/* Tip of the day */}
                <motion.div
                  key={currentTip.text}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-3 p-3 rounded-xl bg-secondary/50 border border-border/30"
                >
                  <currentTip.icon className={cn("w-5 h-5 flex-shrink-0 mt-0.5", currentTip.color)} />
                  <div>
                    <p className="text-xs font-semibold text-foreground mb-1">Pro Tip</p>
                    <p className="text-xs text-muted-foreground">{currentTip.text}</p>
                  </div>
                </motion.div>

                {/* Quick Actions */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs"
                    onClick={() => {
                      setIsOpen(false);
                    }}
                  >
                    <Target className="w-3 h-3 mr-1" />
                    View Habits
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    className="flex-1 text-xs"
                    onClick={() => {
                      setCurrentMessage("");
                      setIsTyping(true);
                      const message = getAppropriateMessage();
                      let index = 0;
                      const typingInterval = setInterval(() => {
                        if (index < message.length) {
                          setCurrentMessage(prev => prev + message[index]);
                          index++;
                        } else {
                          setIsTyping(false);
                          clearInterval(typingInterval);
                        }
                      }, 30);
                    }}
                  >
                    <Sparkles className="w-3 h-3 mr-1" />
                    Motivate Me!
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIMotivationAgent;
