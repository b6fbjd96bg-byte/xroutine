import { Link, useParams } from "react-router-dom";
import { ArrowRight, Layers, Repeat, Trophy, type LucideIcon } from "lucide-react";
import ContentPage, { MarketingShell, StartCard, readMinutes } from "@/components/marketing/ContentPage";
import { PageHero } from "@/components/marketing/PageHero";
import { Reveal } from "@/components/landing/motion";
import Seo from "@/seo/Seo";
import { PAGES } from "@/content/pages";
import { COMPARE } from "@/content/compare";
import { USE_CASES } from "@/content/useCases";
import { POSTS } from "@/content/blog";
import NotFound from "@/pages/NotFound";
import ClaudeSetup from "@/components/claude/ClaudeSetup";

export const PricingPage = () => <ContentPage page={PAGES.pricing} />;
export const FeaturesPage = () => <ContentPage page={PAGES.features} />;
export const AICoachPage = () => <ContentPage page={PAGES["ai-coach"]} />;
export const ClaudePage = () => <ContentPage page={PAGES.claude} lead={<ClaudeSetup />} />;
export const AboutPage = () => <ContentPage page={PAGES.about} />;
export const FAQPage = () => <ContentPage page={PAGES.faq} />;

export const ComparePage = () => {
  const { slug = "" } = useParams();
  const p = COMPARE[slug];
  return p ? <ContentPage page={p} /> : <NotFound />;
};
export const UseCasePage = () => {
  const { slug = "" } = useParams();
  const p = USE_CASES[slug];
  return p ? <ContentPage page={p} /> : <NotFound />;
};
export const BlogPostPage = () => {
  const { slug = "" } = useParams();
  const p = POSTS[slug];
  return p ? <ContentPage page={p} parent={{ name: "Blog", path: "/blog" }} /> : <NotFound />;
};

const POST_ICON: Record<string, { icon: LucideIcon; tone: string }> = {
  "/blog/how-to-build-a-habit-that-sticks": { icon: Repeat, tone: "bg-primary/10 text-primary" },
  "/blog/habit-stacking-beginners-guide": { icon: Layers, tone: "bg-chart-purple/15 text-chart-purple" },
  "/blog/best-habit-trackers-2026": { icon: Trophy, tone: "bg-chart-yellow/15 text-chart-yellow" },
};

export const BlogIndexPage = () => (
  <MarketingShell>
    <Seo
      title="Superoutine Blog – Habit Building Guides"
      description="Practical, honest guides on building habits, habit stacking and choosing a habit tracker, written by the team behind the Superoutine AI habit tracker."
      path="/blog"
      crumbs={[{ name: "Blog", path: "/blog" }]}
    />
    <PageHero
      crumbs={[{ name: "Blog", path: "/blog" }]}
      title="Superoutine blog"
      intro="Practical, honest guides on building habits that last, from the team behind the Superoutine AI habit tracker."
      scene="blog"
    />
    <div className="mx-auto mt-16 grid max-w-6xl gap-4 sm:mt-24 md:grid-cols-3">
      {Object.values(POSTS).map((p, i) => {
        const { icon: Icon, tone } = POST_ICON[p.path] ?? { icon: Repeat, tone: "bg-primary/10 text-primary" };
        return (
          <Reveal key={p.path} index={i}>
            <Link to={p.path} className="group flex h-full flex-col rounded-[24px] border border-border bg-card p-6 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-primary/40">
              <span className={`grid h-11 w-11 place-items-center rounded-2xl transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 ${tone}`}><Icon className="h-5 w-5" /></span>
              <h2 className="mt-5 font-display text-xl font-medium leading-snug">{p.h1}</h2>
              <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-muted-foreground">{p.intro}</p>
              <p className="mt-auto flex items-center justify-between pt-5 text-xs text-muted-foreground">
                <span><time dateTime={p.article?.published}>{new Date(`${p.article?.published}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</time> · {readMinutes(p)} min read</span>
                <ArrowRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:translate-x-1" />
              </p>
            </Link>
          </Reveal>
        );
      })}
    </div>
    <div className="mx-auto max-w-6xl"><StartCard title="Put a guide into practice" /></div>
  </MarketingShell>
);
