import { useState } from "react";
import PortfolioPieChart from "../components/PortfolioPieChart";
import { analyzePortfolio } from "../services/api";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function PortfolioXRay() {
  const [form, setForm] = useState({
    equity: 500000,
    debt: 200000,
    gold: 100000,
    cash: 80000,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: Number(value),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await analyzePortfolio(form);
      setResult(response);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="grid gap-6 xl:grid-cols-[0.7fr_1fr]">
        <form onSubmit={handleSubmit} className="glass-card p-7">
          <p className="section-label">Portfolio X-Ray</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-white">Analyze your asset mix</h1>
          <p className="mt-4 leading-8 text-slate-300">
            Enter your asset values and FinPilot will calculate allocation percentages, diversification quality,
            and a simple recommendation.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {[
              { key: "equity", label: "Equity Investment" },
              { key: "debt", label: "Debt Investment" },
              { key: "gold", label: "Gold Investment" },
              { key: "cash", label: "Cash Investment" },
            ].map((field) => (
              <label key={field.key} className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-200">{field.label}</span>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={form[field.key]}
                  onChange={(event) => handleChange(field.key, event.target.value)}
                  className="field-shell w-full"
                />
              </label>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 rounded-full bg-gradient-to-r from-teal to-coral px-6 py-3 font-semibold text-ink transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Analyzing..." : "Analyze Portfolio"}
          </button>
        </form>

        {result ? (
          <PortfolioPieChart allocation={result.allocation_percentages} />
        ) : (
          <div className="glass-card flex items-center justify-center p-8 text-center text-slate-300">
            Run the X-Ray to visualize your current portfolio mix.
          </div>
        )}
      </section>

      {result && (
        <section className="grid gap-6 xl:grid-cols-[0.42fr_0.58fr]">
          <div className="glass-card p-6">
            <p className="section-label">Diversification Score</p>
            <h2 className="mt-2 font-display text-5xl font-bold text-white">{result.diversification_score}</h2>
            <p className="mt-3 text-sm uppercase tracking-[0.24em] text-slate-400">out of 100</p>
            <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Total Value</p>
              <p className="mt-3 text-3xl font-bold text-white">{formatCurrency(result.total_value)}</p>
            </div>
          </div>

          <div className="glass-card p-6">
            <p className="section-label">Allocation Breakdown</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">Portfolio percentages</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {Object.entries(result.allocation_percentages).map(([key, value]) => (
                <div key={key} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{key}</p>
                  <p className="mt-2 text-2xl font-bold text-white">{value}%</p>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-3xl border border-white/10 bg-gradient-to-r from-teal/10 to-coral/10 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Recommendation</p>
              <p className="mt-3 text-sm leading-7 text-white">{result.recommendation_text}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default PortfolioXRay;

