import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import Seo from "@/seo/Seo";
import { Reveal } from "@/components/landing/motion";
import { MarketingShell } from "@/components/marketing/ContentPage";
import { PageHero, Toc, slug } from "@/components/marketing/PageHero";
import { sceneFor } from "@/components/scenes";

export type LegalSection = { heading: string; body: string[] };

const INTRO: Record<string, string> = {
  "/privacy": "What we collect, why we collect it, and how your habits, journal and progress stay yours.",
  "/terms": "The plain rules for using Superoutine: your account, plans and payments, and what we each agree to.",
  "/refunds": "How to cancel a plan, when a refund applies, and how long it takes to reach your card.",
  "/shipping": "Superoutine is a web app, so there is nothing to ship. Pro reaches your account right after payment.",
};

const LegalPage = ({ title, updated, sections, path, description }: { title: string; updated: string; sections: LegalSection[]; path: string; description: string }) => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [title]);
  const toc = sections.map((s) => ({ id: slug(s.heading), label: s.heading.replace(/^\d+\.\s*/, "") }));

  return (
    <MarketingShell>
      <Seo title={`${title} | Superoutine`} description={description} path={path} crumbs={[{ name: title, path }]} />
      <PageHero
        crumbs={[{ name: title, path }]}
        title={title}
        intro={INTRO[path] ?? description}
        meta={<>Last updated {updated}</>}
        scene={sceneFor(path)}
      />
      <div className={toc.length >= 3 ? "mx-auto mt-16 max-w-6xl sm:mt-24 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16" : "mx-auto mt-16 max-w-6xl sm:mt-24"}>
        {toc.length >= 3 && <Toc items={toc} />}
        <article className="mx-auto max-w-3xl space-y-4 lg:mx-0">
          {sections.map((s, i) => (
            <Reveal as="section" key={s.heading} id={slug(s.heading)} index={Math.min(i, 3)} className="scroll-mt-28 rounded-[24px] border border-border bg-card p-6 sm:p-7">
              <h2 className="flex items-baseline gap-3 font-display text-xl font-medium">
                <span className="font-mono text-[12px] tabular-nums text-primary">{String(i + 1).padStart(2, "0")}</span>
                {s.heading.replace(/^\d+\.\s*/, "")}
              </h2>
              {s.body.map((p, j) => (
                <p key={j} className="mt-2.5 leading-relaxed text-muted-foreground">{p}</p>
              ))}
            </Reveal>
          ))}
          <Reveal className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-secondary/60 p-6 sm:p-7">
            <div>
              <p className="font-display text-lg font-medium">Questions about this page?</p>
              <p className="mt-1 text-sm text-muted-foreground">Write to support@superoutine.pro and a person will answer.</p>
            </div>
            <Link to="/contact" className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-primary/40">
              <Mail className="h-4 w-4 text-primary" />Contact us
            </Link>
          </Reveal>
        </article>
      </div>
    </MarketingShell>
  );
};

export default LegalPage;
