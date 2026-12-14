import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import CTASection from "@/components/landing/CTASection";
import ReferPromo from "@/components/landing/ReferPromo";
import Footer from "@/components/landing/Footer";
import Pricing from "@/components/landing/Pricing";
import HabitMarquee from "@/components/landing/HabitMarquee";
import ScrollStatement from "@/components/landing/ScrollStatement";
import Journey from "@/components/landing/Journey";
import DreamBuilder from "@/components/landing/DreamBuilder";
import ClaudeSection from "@/components/landing/ClaudeSection";
import { CursorFollower, Reveal } from "@/components/landing/motion";
import { Link } from "react-router-dom";
import Seo, { softwareAppLd } from "@/seo/Seo";

const Landing = () => {
  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <Seo
        title="Superoutine – AI Habit Tracker & Routine Planner"
        description="Build better habits with Superoutine's AI coach, XP levels, streaks and analytics. Plans from $4.99/mo. Start free."
        path="/"
        jsonLd={[softwareAppLd]}
      />
      <CursorFollower />
      <Navbar />
      <main>
        <Hero />
        <HabitMarquee />
        <ScrollStatement />
        <Journey />
        <DreamBuilder />
        <ClaudeSection />
        <Features />
        <HowItWorks />
        <Pricing />
        <ReferPromo />
        <CTASection />
        <section aria-label="About Superoutine" className="border-t border-border px-5 py-16 sm:px-8">
          <Reveal className="mx-auto max-w-6xl">
          <h2 className="mb-3 font-display text-xl font-semibold">The AI habit tracker built for real routines</h2>
          <p className="max-w-3xl leading-relaxed text-muted-foreground">
            Superoutine (sometimes written Super Routine) is an AI habit tracker and routine planner. It combines a daily habit
            grid, weekly habits, XP levels, streaks, routines, a to-do list and an AI coach in one web app that works on desktop and phone.
            Pro costs $4.99 a month, $39 a year or $79 lifetime, after a free trial with every feature. See{" "}
            <Link to="/features" className="text-primary hover:underline">all features</Link>,{" "}
            <Link to="/pricing" className="text-primary hover:underline">pricing</Link> or the{" "}
            <Link to="/faq" className="text-primary hover:underline">FAQ</Link>.
          </p>
          </Reveal>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Landing;
