import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import FireChart from "../components/FireChart";
import { fetchDashboard } from "../services/api";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function buildProjection(currentCorpus, monthlySip, annualReturn, targetCorpus, years) {
  const monthlyRate = annualReturn / 12;
  const dataset = [];

  for (let year = 0; year <= years; year += 1) {
    const months = year * 12;
    const grownCorpus = currentCorpus * (1 + monthlyRate) ** months;
    const sipFutureValue =
      monthlyRate === 0
        ? monthlySip * months
        : monthlySip * (((1 + monthlyRate) ** months - 1) / monthlyRate);

    dataset.push({
      year,
      corpus: Number((grownCorpus + sipFutureValue).toFixed(2)),
    });
  }

  let yearsToTarget = null;
  for (let month = 0; month <= 600; month += 1) {
    const grownCorpus = currentCorpus * (1 + monthlyRate) ** month;
    const sipFutureValue =
      monthlyRate === 0
        ? monthlySip * month
        : monthlySip * (((1 + monthlyRate) ** month - 1) / monthlyRate);
    const totalCorpus = grownCorpus + sipFutureValue;

    if (totalCorpus >= targetCorpus) {
      yearsToTarget = Number((month / 12).toFixed(2));
      break;
    }
  }

  return {
    dataset,
    yearsToTarget,
  };
}

function FirePlanner() {
  const { userId } = useParams();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sipValue, setSipValue] = useState(0);
  const [projection, setProjection] = useState([]);
  const [yearsToTarget, setYearsToTarget] = useState(null);

  useEffect(() => {
    const load = async () => {
      const response = await fetchDashboard(userId);
      setDashboard(response);
      setSipValue(Math.round(response.fire.required_sip || response.fire.current_monthly_surplus || 0));
      setLoading(false);
    };

    load();
  }, [userId]);

  useEffect(() => {
    if (!dashboard) {
      return;
    }

    const result = buildProjection(
      dashboard.fire.current_corpus,
      sipValue,
      dashboard.fire.annual_return,
      dashboard.fire.target_corpus,
      Math.max(dashboard.fire.goal_years, 20),
    );

    setProjection(result.dataset);
    setYearsToTarget(result.yearsToTarget);
  }, [dashboard, sipValue]);

  if (loading) {
    return <div className="glass-card p-8 text-center text-slate-300">Loading your FIRE planner...</div>;
  }

  const sliderMax = Math.max(
    Math.ceil(dashboard.profile.salary),
    Math.ceil(dashboard.fire.required_sip * 2),
    5000,
  );

  return (
    <div className="space-y-8">
      <section className="grid gap-6 xl:grid-cols-[0.65fr_1fr]">
        <div className="glass-card p-7">
          <p className="section-label">Scenario Builder</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-white">Dial your SIP. Watch your path shift.</h1>
          <p className="mt-4 leading-8 text-slate-300">
            FinPilot assumes a 12% annual return and compounds your current corpus plus monthly SIP contributions.
          </p>

          <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Monthly SIP</p>
                <p className="mt-2 font-display text-4xl font-bold text-white">{formatCurrency(sipValue)}</p>
              </div>
              <div className="rounded-2xl bg-white/10 px-4 py-3 text-right">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Recommended</p>
                <p className="mt-2 text-xl font-bold text-teal">{formatCurrency(dashboard.fire.required_sip)}</p>
              </div>
            </div>

            <input
              type="range"
              min="0"
              max={sliderMax}
              step="500"
              value={sipValue}
              onChange={(event) => setSipValue(Number(event.target.value))}
              className="mt-6 w-full accent-teal"
            />

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-ink/50 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Current corpus</p>
                <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(dashboard.fire.current_corpus)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-ink/50 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Target corpus</p>
                <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(dashboard.fire.target_corpus)}</p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-gradient-to-r from-teal/10 to-coral/10 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Estimated time to FIRE</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {yearsToTarget ? `${yearsToTarget} years` : "More than 50 years at this SIP"}
              </p>
            </div>
          </div>
        </div>

        <FireChart
          projectionData={projection}
          targetCorpus={dashboard.fire.target_corpus}
          title="Interactive FIRE projection"
        />
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        <div className="glass-card p-6">
          <p className="section-label">Assumption</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-white">12% yearly return</h3>
          <p className="mt-4 text-sm leading-7 text-slate-300">
            Monthly SIP growth is compounded every month to keep the chart fast and deterministic.
          </p>
        </div>
        <div className="glass-card p-6">
          <p className="section-label">Goal Horizon</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-white">{dashboard.fire.goal_years} years</h3>
          <p className="mt-4 text-sm leading-7 text-slate-300">
            FinPilot recommends a horizon aligned to an ambitious early-retirement goal based on age.
          </p>
        </div>
        <div className="glass-card p-6">
          <p className="section-label">Current Surplus</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-white">
            {formatCurrency(dashboard.fire.current_monthly_surplus)}
          </h3>
          <p className="mt-4 text-sm leading-7 text-slate-300">
            This is the monthly room between salary and expenses that can support investing.
          </p>
        </div>
      </section>
    </div>
  );
}

export default FirePlanner;
