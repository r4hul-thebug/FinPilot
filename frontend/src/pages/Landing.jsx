import { Link } from "react-router-dom";

const featureCards = [
  {
    title: "Money health in one glance",
    description: "See a weighted score for emergency readiness, investing momentum, retirement posture, and safety basics.",
  },
  {
    title: "FIRE path with live math",
    description: "Estimate your target corpus and test different SIP levels with a dynamic chart built for Indian salaries and expenses.",
  },
  {
    title: "Tax-saving nudges that make sense",
    description: "Compare old and new regimes and surface 80C ideas like ELSS, PPF, and NPS without confusing jargon.",
  },
];

const showcaseStats = [
  { label: "Financial score", value: "100-point" },
  { label: "FIRE target", value: "25x annual spend" },
  { label: "Tax optimization", value: "Old vs new regime" },
];

function Landing() {
  return (
    <div className="space-y-12">
      <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div className="space-y-6">
          <p className="section-label">Hackathon MVP</p>
          <h1 className="headline max-w-3xl">
            A sharp, visual money mentor for Indian users who want clarity fast.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-300">
            FinPilot turns a short onboarding chat into a polished financial cockpit with health score,
            FIRE forecasting, emergency runway tracking, and action-first AI recommendations.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/onboarding"
              className="rounded-full bg-gradient-to-r from-teal via-sand to-coral px-7 py-4 font-semibold text-ink transition hover:opacity-90"
            >
              Start Financial Checkup
            </Link>
            <a
              href="#features"
              className="rounded-full border border-white/10 bg-white/10 px-7 py-4 font-semibold text-white transition hover:bg-white/20"
            >
              Explore Features
            </a>
          </div>
        </div>

        <div className="glass-card relative overflow-hidden p-8">
          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-teal/20 blur-3xl" />
          <div className="absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-coral/20 blur-3xl" />
          <div className="relative space-y-6">
            <div className="rounded-3xl border border-white/10 bg-white/10 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Today’s snapshot</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {showcaseStats.map((item) => (
                  <div key={item.label} className="rounded-2xl bg-ink/50 p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{item.label}</p>
                    <p className="mt-3 font-display text-2xl font-bold text-white">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 to-transparent p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">What users feel</p>
              <p className="mt-4 text-lg font-semibold leading-8 text-white">
                “This feels like a calm financial coach, not a spreadsheet.”
              </p>
              <p className="mt-3 text-sm text-slate-300">
                Built to be demo-friendly: simple inputs, deterministic math, clear visuals, zero banking integrations.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="space-y-6">
        <div className="max-w-2xl">
          <p className="section-label">Why it stands out</p>
          <h2 className="font-display text-3xl font-bold text-white md:text-4xl">
            Clean logic underneath. Strong visual storytelling on top.
          </h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {featureCards.map((card) => (
            <article key={card.title} className="glass-card p-6">
              <div className="mb-4 inline-flex rounded-2xl bg-gradient-to-r from-teal/20 to-coral/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-teal">
                FinPilot Lens
              </div>
              <h3 className="font-display text-2xl font-bold text-white">{card.title}</h3>
              <p className="mt-4 leading-7 text-slate-300">{card.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Landing;
