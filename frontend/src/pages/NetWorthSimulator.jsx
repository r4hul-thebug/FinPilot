import { useState } from "react";
import NetWorthChart from "../components/NetWorthChart";
import { fetchNetWorthProjection } from "../services/api";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function NetWorthSimulator() {
  const [form, setForm] = useState({
    current_savings: 300000,
    monthly_sip: 15000,
    years: 10,
  });
  const [projection, setProjection] = useState([]);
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
      const response = await fetchNetWorthProjection(form);
      setProjection(response);
    } finally {
      setLoading(false);
    }
  };

  const finalValue = projection.at(-1)?.networth || 0;

  return (
    <div className="space-y-8">
      <section className="grid gap-6 xl:grid-cols-[0.64fr_1fr]">
        <form onSubmit={handleSubmit} className="glass-card p-7">
          <p className="section-label">Net Worth Simulator</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-white">Project your future wealth</h1>
          <p className="mt-4 leading-8 text-slate-300">
            Simulate how current savings and monthly investing can grow over time using a 12% yearly return assumption.
          </p>

          <div className="mt-8 grid gap-5">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-200">Current Savings</span>
              <input
                type="number"
                min="0"
                step="1000"
                value={form.current_savings}
                onChange={(event) => handleChange("current_savings", event.target.value)}
                className="field-shell w-full"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-200">Monthly SIP</span>
              <input
                type="number"
                min="0"
                step="500"
                value={form.monthly_sip}
                onChange={(event) => handleChange("monthly_sip", event.target.value)}
                className="field-shell w-full"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-200">Years</span>
              <input
                type="number"
                min="1"
                max="40"
                value={form.years}
                onChange={(event) => handleChange("years", event.target.value)}
                className="field-shell w-full"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 rounded-full bg-gradient-to-r from-teal to-coral px-6 py-3 font-semibold text-ink transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Projecting..." : "Run Simulation"}
          </button>

          {projection.length > 0 && (
            <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Final projected net worth</p>
              <p className="mt-3 font-display text-4xl font-bold text-white">{formatCurrency(finalValue)}</p>
            </div>
          )}
        </form>

        {projection.length > 0 ? (
          <NetWorthChart projection={projection} />
        ) : (
          <div className="glass-card flex items-center justify-center p-8 text-center text-slate-300">
            Run the simulator to generate your year-by-year projection curve.
          </div>
        )}
      </section>

      {projection.length > 0 && (
        <section className="grid gap-5 md:grid-cols-3">
          {[projection[0], projection[Math.floor((projection.length - 1) / 2)], projection.at(-1)]
            .filter(Boolean)
            .map((point) => (
              <div key={point.year} className="glass-card p-6">
                <p className="section-label">Year {point.year}</p>
                <p className="mt-3 font-display text-3xl font-bold text-white">{formatCurrency(point.networth)}</p>
              </div>
            ))}
        </section>
      )}
    </div>
  );
}

export default NetWorthSimulator;

