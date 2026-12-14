import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/landing/motion";
import { sceneFor } from "@/components/scenes";
import Seo, { SITE_URL, faqLd, softwareAppLd, type Crumb } from "@/seo/Seo";
import { PLANS, TRIAL_DAYS } from "@/lib/plans";
import { cn } from "@/lib/utils";
import type { ContentPageData, QA } from "@/content/types";
import { Breadcrumbs, HeroActions, PageHero, ReadingProgress, TickList, Toc, slug } from "./PageHero";

export { Breadcrumbs };

const fmt = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export const readMinutes = (p: ContentPageData) => {
  const text = [p.intro, ...p.sections.flatMap((s) => [s.answer, ...(s.body ?? []), ...(s.bullets ?? []), ...(s.subs ?? []).map((x) => x.body)])].join(" ");
  return Math.max(1, Math.round(text.split(/\s+/).length / 220));
};

export const MarketingShell = ({ children, progress = false }: { children: ReactNode; progress?: boolean }) => (
  <div className="min-h-screen overflow-x-clip bg-background">
    {progress && <ReadingProgress />}
    <Navbar />
    <main className="px-5 pb-20 pt-28 sm:px-8 sm:pt-32">{children}</main>
    <Footer />
  </div>
);

/** A small field of tick cells with a slow wave, drawn in the browser only. */
const TickWave = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:radial-gradient(ellipse_70%_90%_at_85%_50%,#000_10%,transparent_75%)]">
      <div className="absolute -right-6 top-1/2 grid -translate-y-1/2 grid-cols-[repeat(12,28px)] gap-1.5">
        {Array.from({ length: 12 * 9 }, (_, i) => (
          <span key={i} className="cell-wave h-7 w-7 rounded-lg bg-primary" style={{ "--x": i % 12, "--y": Math.floor(i / 12) } as CSSProperties} />
        ))}
      </div>
    </div>
  );
};

/** The closing call to action every content page shares. */
export const StartCard = ({ title = "Start your climb today" }: { title?: string }) => (
  <Reveal className="dark relative isolate my-16 overflow-hidden rounded-[28px] bg-background p-8 text-foreground sm:p-10">
    <TickWave />
    <div className="relative max-w-md">
      <h2 className="font-display text-[28px] font-medium leading-tight tracking-[-0.02em] sm:text-[34px]">{title}</h2>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        Every feature free for {TRIAL_DAYS} days. Then ${PLANS.monthly.price}/month, ${PLANS.yearly.price}/year or ${PLANS.lifetime.price} lifetime.
      </p>
      <Button asChild size="lg" className="btn-shine btn-shine-auto group mt-6 rounded-full px-6">
        <Link to="/signup">Start free trial<ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" /></Link>
      </Button>
    </div>
  </Reveal>
);

/** Questions as an accordion; the answers stay in the HTML for search engines. */
export const FaqList = ({ items, level = 3 }: { items: QA[]; level?: 2 | 3 }) => {
  const Q = level === 2 ? "h2" : "h3";
  return (
    <div className="border-t border-border">
      {items.map((f, i) => (
        <Reveal key={f.q} index={Math.min(i, 6)} className="border-b border-border">
          <details open={i === 0} className="faq group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left [&::-webkit-details-marker]:hidden">
            <Q className="font-display text-[17px] font-medium leading-snug sm:text-lg">{f.q}</Q>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-[transform,background-color,color] duration-300 group-open:rotate-45 group-open:bg-primary group-open:text-primary-foreground group-hover:text-foreground">
              <Plus className="h-4 w-4" />
            </span>
          </summary>
          <div className="faq-body pb-5 pr-12">
            <p className="leading-relaxed text-foreground">{f.a}</p>
            {f.more && <p className="mt-1.5 leading-relaxed text-muted-foreground">{f.more}</p>}
          </div>
          </details>
        </Reveal>
      ))}
    </div>
  );
};

export const RelatedLinks = ({ items }: { items: { to: string; label: string }[] }) => (
  <nav aria-label="Related pages">
    <h2 className="mb-4 font-display text-lg font-medium">Keep reading</h2>
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((r, i) => (
        <Reveal as="li" key={r.to} index={i}>
          <Link to={r.to} className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-[15px] font-medium transition-colors hover:border-primary/40">
            {r.label}
            <ArrowRight className="h-4 w-4 shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Reveal>
      ))}
    </ul>
  </nav>
);

/** lead: an optional interactive block shown first in the body (e.g. setup steps). */
const ContentPage = ({ page, parent, lead }: { page: ContentPageData; parent?: Crumb; lead?: ReactNode }) => {
  const crumbs: Crumb[] = [...(parent ? [parent] : []), { name: page.crumb, path: page.path }];
  const ld: object[] = [];
  if (page.software) ld.push(softwareAppLd);
  if (page.faq?.length) ld.push(faqLd(page.faq.map((f) => ({ q: f.q, a: f.more ? `${f.a} ${f.more}` : f.a }))));
  if (page.article) {
    ld.push({
      "@context": "https://schema.org", "@type": "Article", headline: page.h1, description: page.description,
      author: { "@type": "Person", name: page.article.author }, publisher: { "@type": "Organization", name: "Superoutine", logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` } },
      datePublished: page.article.published, dateModified: page.article.updated, mainEntityOfPage: `${SITE_URL}${page.path}`, image: `${SITE_URL}/og-image.png`,
    });
  }

  const toc = page.sections.map((s) => ({ id: slug(s.h2), label: s.h2 }));
  if (page.faq?.length && page.sections.length) toc.push({ id: "questions", label: "Questions" });
  const withToc = toc.length >= 3;
  const versus = page.path.startsWith("/compare/") ? page.crumb.replace(/^Superoutine vs /, "") : undefined;

  return (
    <MarketingShell progress={!!page.article}>
      <Seo title={page.title} description={page.description} path={page.path} type={page.article ? "article" : "website"} crumbs={crumbs} jsonLd={ld} />
      <PageHero
        crumbs={crumbs}
        title={page.h1}
        intro={page.intro}
        scene={sceneFor(page.path)}
        sceneLabel={versus}
        meta={page.article && (
          <>By {page.article.author} · Updated <time dateTime={page.article.updated}>{fmt(page.article.updated)}</time> · {readMinutes(page)} min read</>
        )}
        actions={!page.article && <HeroActions second={withToc ? { to: `#${toc[0].id}`, label: "Read the details" } : undefined} />}
      />

      <div className={cn("mx-auto mt-16 max-w-6xl sm:mt-24", withToc && "lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16")}>
        {withToc && <Toc items={toc} />}
        <article className="mx-auto max-w-3xl lg:mx-0">
          {lead && <Reveal className="mb-16">{lead}</Reveal>}

          {page.sections.map((s) => (
            <section key={s.h2} id={slug(s.h2)} className="mb-14 scroll-mt-28">
              <Reveal>
                <h2 className="font-display text-[26px] font-medium leading-tight tracking-[-0.015em] sm:text-[30px]">{s.h2}</h2>
                <p className="mt-3 text-[17px] font-medium leading-relaxed text-foreground">{s.answer}</p>
              </Reveal>
              {s.body?.map((b, i) => <Reveal as="p" key={i} delay={80} className="mt-3 leading-relaxed text-muted-foreground">{b}</Reveal>)}
              {s.bullets && <Reveal className="mt-4"><TickList items={s.bullets} /></Reveal>}
              {s.table && <Table head={s.table.head} rows={s.table.rows} />}
              {s.subs && (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {s.subs.map((x, i) => (
                    <Reveal key={x.h3} index={i} className="rounded-2xl border border-border bg-card p-5">
                      <h3 className="font-display text-[17px] font-medium">{x.h3}</h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{x.body}</p>
                    </Reveal>
                  ))}
                </div>
              )}
            </section>
          ))}

          {page.faq && page.faq.length > 0 && (
            <section id="questions" className="mb-10 scroll-mt-28">
              {page.sections.length > 0 && <Reveal as="h2" className="mb-5 font-display text-[26px] font-medium tracking-[-0.015em] sm:text-[30px]">Frequently asked questions</Reveal>}
              <FaqList items={page.faq} level={page.sections.length > 0 ? 3 : 2} />
            </section>
          )}

          <StartCard />
          {page.related && <RelatedLinks items={page.related} />}
        </article>
      </div>
    </MarketingShell>
  );
};

/** Tables: the Superoutine column is marked, rows rise in one by one. */
const Table = ({ head, rows }: { head: string[]; rows: string[][] }) => {
  const mine = head.indexOf("Superoutine");
  return (
    <Reveal className="my-5 overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-secondary/50">
            {head.map((h, i) => <th key={i} scope="col" className={cn("p-3.5 text-left font-semibold", i === mine && "text-primary")}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="in-row border-b border-border/60 last:border-0" style={d(i * 70 + 150)}>
              {r.map((c, j) => (
                <Fragment key={j}>
                  {j === 0
                    ? <th scope="row" className="p-3.5 text-left font-medium">{c}</th>
                    : <td className={cn("p-3.5 text-muted-foreground", j === mine && "bg-primary/[0.04] text-foreground")}>{c}</td>}
                </Fragment>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Reveal>
  );
};

export default ContentPage;
