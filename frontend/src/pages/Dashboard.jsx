import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import EmergencyBar from "../components/EmergencyBar";
import FireChart from "../components/FireChart";
import HealthGauge from "../components/HealthGauge";
import RecommendationFeed from "../components/RecommendationFeed";
import { fetchDashboard } from "../services/api";

ChartJS.register(ArcElement, Tooltip, Legend);

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function signalClass(signal) {
  if (signal === "Strong") {
    return "border-teal/40 bg-teal/10 text-teal";
  }
  if (signal === "Stable") {
    return "border-sand/40 bg-sand/10 text-sand";
  }
  return "border-coral/40 bg-coral/10 text-coral";
}

function Dashboard() {
  const { userId } = useParams();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const activeUserId = userId || window.localStorage.getItem("finpilotUserId");

    if (!activeUserId) {
      setError("No user selected. Complete onboarding to continue.");
      setLoading(false);
      return;
    }

    window.localStorage.setItem("finpilotUserId", String(activeUserId));

    const loadDashboard = async () => {
      try {
        const response = await fetchDashboard(activeUserId);
        setDashboard(response);
      } catch (requestError) {
        setError("Could not load the dashboard. Please verify the backend is running.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [userId]);

  if (loading) {
    return <div className="glass-card p-8 text-center text-slate-300">Loading your financial cockpit...</div>;
  }

  if (error) {
    return <div className="glass-card p-8 text-center text-coral">{error}</div>;
  }

  const portfolioValues = [
    dashboard.profile.savings,
    dashboard.profile.investment,
    Math.max(dashboard.profile.emergency_required - dashboard.profile.savings, 0),
  ];

  const fallbackPortfolioValues = portfolioValues.every((value) => value === 0)
    ? [1, 0, 0]
    : portfolioValues;

  const portfolioData = {
    labels: ["Savings", "Investments", "Emergency Gap"],
    datasets: [
      {
        data: fallbackPortfolioValues,
        backgroundColor: ["#33d1c6", "#ffcf72", "#ff8a5b"],
        borderWidth: 0,
      },
    ],
  };

  const topRecommendation = dashboard.recommendations[0];
  const advisorBrief = dashboard.advisor_brief;
  const agentCards = [
    { key: "health", label: "Health Agent", insight: dashboard.agent_insights?.health },
    { key: "fire", label: "FIRE Agent", insight: dashboard.agent_insights?.fire },
    { key: "tax", label: "Tax Agent", insight: dashboard.agent_insights?.tax },
  ];
  const quickTools = [
    {
      title: "Advisor Chat",
      description: "Ask profile-aware questions and keep a saved conversation with your AI money mentor.",
      to: `/advisor/${dashboard.user_id}`,
    },
    {
      title: "Portfolio Analyzer",
      description: "Check asset allocation and diversification quality in one glance.",
      to: "/portfolio",
    },
    {
      title: "Net Worth Simulator",
      description: "Project long-term wealth growth using current savings and SIP inputs.",
      to: "/networth",
    },
    {
      title: "Life Event Advisor",
      description: "See how to handle bonuses, job changes, marriage, or job loss with a clear plan.",
      to: "/life-events",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="grid gap-6 xl:grid-cols-[1fr_0.42fr]">
        <div className="glass-card p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="section-label">Dashboard Overview</p>
              <h1 className="mt-2 font-display text-4xl font-bold text-white">
                Your financial snapshot is live.
              </h1>
              <p className="mt-4 max-w-2xl leading-8 text-slate-300">
                Goal focus: <span className="font-semibold text-white">{dashboard.profile.goal}</span>. Risk stance:
                <span className="font-semibold text-white"> {dashboard.profile.risk_level}</span>. Current monthly surplus:
                <span className="font-semibold text-teal">
                  {" "}
                  {formatCurrency(dashboard.fire.current_monthly_surplus)}
                </span>.
              </p>
              {advisorBrief?.summary && (
                <div className="mt-6 max-w-3xl rounded-3xl border border-white/10 bg-gradient-to-r from-teal/10 to-coral/10 p-5">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Advisor Brief</p>
                  <p className="mt-3 text-lg font-semibold text-white">{advisorBrief.headline}</p>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{advisorBrief.summary}</p>
                </div>
              )}
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/10 px-6 py-4 text-right">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Top insight</p>
              <p className="mt-2 text-lg font-semibold text-white">
                {advisorBrief?.headline || topRecommendation?.title}
              </p>
              {advisorBrief?.tone && (
                <span
                  className={`mt-4 inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] ${
                    advisorBrief.tone === "Confident"
                      ? "border-teal/40 bg-teal/10 text-teal"
                      : advisorBrief.tone === "Balanced"
                        ? "border-sand/40 bg-sand/10 text-sand"
                        : "border-coral/40 bg-coral/10 text-coral"
                  }`}
                >
                  {advisorBrief.tone}
                </span>
              )}
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-white/10 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Monthly income</p>
              <p className="mt-3 font-display text-3xl font-bold text-white">
                {formatCurrency(dashboard.profile.salary)}
              </p>
            </div>
            <div className="rounded-3xl bg-white/10 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Target corpus</p>
              <p className="mt-3 font-display text-3xl font-bold text-white">
                {formatCurrency(dashboard.fire.target_corpus)}
              </p>
            </div>
            <div className="rounded-3xl bg-white/10 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">80C savings potential</p>
              <p className="mt-3 font-display text-3xl font-bold text-white">
                {formatCurrency(dashboard.tax.tax_saving)}
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card p-7">
          <p className="section-label">Tax Card</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white">{dashboard.tax.recommended_regime}</h2>
          <p className="mt-4 leading-8 text-slate-300">
            FinPilot compares both regimes and highlights where your 80C investments can reduce yearly tax.
          </p>

          <div className="mt-6 grid gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Old regime</p>
              <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(dashboard.tax.old_regime_tax)}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">New regime</p>
              <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(dashboard.tax.new_regime_tax)}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-teal/10 to-coral/10 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Suggested 80C basket</p>
              <div className="mt-3 space-y-2">
                {dashboard.tax.suggestions.map((item) => (
                  <div key={item.instrument} className="flex items-center justify-between text-sm text-slate-200">
                    <span>{item.instrument}</span>
                    <span className="font-semibold text-white">{formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.88fr_1.12fr]">
        <HealthGauge score={dashboard.health.health_score} breakdown={dashboard.health.breakdown} />
        <FireChart
          projectionData={dashboard.fire.dataset}
          targetCorpus={dashboard.fire.target_corpus}
          title="Recommended path to financial independence"
        />
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        {agentCards.map((card) => (
          <article key={card.key} className="glass-card p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="section-label">{card.label}</p>
              {card.insight?.signal && (
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] ${signalClass(card.insight.signal)}`}
                >
                  {card.insight.signal}
                </span>
              )}
            </div>
            <h3 className="font-display text-2xl font-bold text-white">
              {card.insight?.title || `${card.label} Insight`}
            </h3>
            <p className="mt-4 text-sm leading-7 text-slate-300">{card.insight?.summary}</p>

            {card.insight?.strengths?.length > 0 && (
              <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Strengths</p>
                <div className="mt-3 space-y-2 text-sm text-slate-200">
                  {card.insight.strengths.map((item) => (
                    <p key={item}>{item}</p>
                  ))}
                </div>
              </div>
            )}

            {card.insight?.next_step && (
              <div className="mt-4 rounded-2xl border border-white/10 bg-gradient-to-r from-white/10 to-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Next step</p>
                <p className="mt-3 text-sm leading-7 text-white">{card.insight.next_step}</p>
              </div>
            )}
          </article>
        ))}
      </section>

      <section className="space-y-5">
        <div>
          <p className="section-label">Quick Access Tools</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white">Explore deeper money decisions</h2>
        </div>
        <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-4">
          {quickTools.map((tool) => (
            <Link key={tool.title} to={tool.to} className="glass-card p-6 transition hover:border-teal/40 hover:bg-white/10">
              <p className="section-label">New Module</p>
              <h3 className="mt-3 font-display text-2xl font-bold text-white">{tool.title}</h3>
              <p className="mt-4 text-sm leading-7 text-slate-300">{tool.description}</p>
              <span className="mt-6 inline-flex rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white">
                Open Tool
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.88fr_0.62fr_1fr]">
        <EmergencyBar current={dashboard.profile.savings} target={dashboard.profile.emergency_required} />

        <div className="glass-card p-6">
          <div className="mb-6">
            <p className="section-label">Portfolio View</p>
            <h3 className="font-display text-2xl font-bold text-white">Savings vs investments</h3>
          </div>
          <div className="h-72">
            <Doughnut
              data={portfolioData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "bottom",
                    labels: {
                      color: "#cbd5e1",
                    },
                  },
                },
              }}
            />
          </div>
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
            Recommended SIP for your target horizon:{" "}
            <span className="font-semibold text-white">{formatCurrency(dashboard.fire.required_sip)}</span>
          </div>
        </div>

        <RecommendationFeed recommendations={dashboard.recommendations} />
      </section>

      <section className="glass-card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="section-label">What next</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-white">Explore scenarios or update your profile.</h3>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to={`/fire/${dashboard.user_id}`}
            className="rounded-full border border-white/10 bg-white/10 px-6 py-3 font-semibold text-white transition hover:bg-white/20"
          >
            Open FIRE Planner
          </Link>
          <Link
            to={`/profile/${dashboard.user_id}`}
            className="rounded-full bg-gradient-to-r from-teal to-coral px-6 py-3 font-semibold text-ink transition hover:opacity-90"
          >
            Edit Profile
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
