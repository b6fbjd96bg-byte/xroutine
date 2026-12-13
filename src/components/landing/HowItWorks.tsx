const steps = [
  { title: "Create your account", description: "Sign up in a minute. The onboarding picks your first habits from the goals you choose" },
  { title: "Tick daily and weekly habits", description: "One tap per habit. You earn XP, your streak grows and achievements unlock along the way" },
  { title: "See what works", description: "Analytics show your patterns, your best days and where a habit keeps slipping" },
  { title: "Level up your routine", description: "As your level rises, so does your consistency, until the routine runs on its own" },
];

const HowItWorks = () => (
  <section id="how-it-works" aria-label="How it works" className="scroll-mt-20 border-t border-border bg-secondary/40 px-5 py-24 sm:px-8 sm:py-28">
    <div className="mx-auto max-w-6xl">
      <div className="max-w-2xl">
        <h2 className="font-display text-[32px] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[44px]">How it works</h2>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">From your first habit to a routine that sticks, in four steps</p>
      </div>

      <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {steps.map((s, i) => (
          <li key={s.title} className="relative">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-foreground/15 bg-card font-display text-sm font-semibold tabular-nums">
              {i + 1}
            </span>
            {i < steps.length - 1 && <span aria-hidden="true" className="absolute left-11 right-0 top-4 hidden h-px bg-foreground/10 lg:block" />}
            <h3 className="mt-5 text-lg font-semibold leading-snug">{s.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{s.description}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default HowItWorks;
