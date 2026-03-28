import { useState } from "react";
import LifeEventCard from "../components/LifeEventCard";
import { fetchLifeEventAdvice } from "../services/api";

function formatCurrency(value) {
  if (value === null || value === undefined) {
    return null;
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function LifeEventAdvisor() {
  const [form, setForm] = useState({
    event_type: "bonus",
    amount: 100000,
  });
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetchLifeEventAdvice(form);
      setPlan(response);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="grid gap-6 xl:grid-cols-[0.62fr_1fr]">
        <form onSubmit={handleSubmit} className="glass-card p-7">
          <p className="section-label">Life Event Advisor</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-white">Plan around major money moments</h1>
          <p className="mt-4 leading-8 text-slate-300">
            Select a life event and optional amount to receive a focused action plan for how money should be allocated.
          </p>

          <div className="mt-8 grid gap-5">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-200">Life Event</span>
              <select
                value={form.event_type}
                onChange={(event) => setForm((previous) => ({ ...previous, event_type: event.target.value }))}
                className="field-shell w-full"
              >
                {[
                  { value: "bonus", label: "Bonus" },
                  { value: "marriage", label: "Marriage" },
                  { value: "new_job", label: "New Job" },
                  { value: "child", label: "Child" },
                  { value: "job_loss", label: "Job Loss" },
                ].map((option) => (
                  <option key={option.value} value={option.value} className="bg-ink text-white">
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-200">Amount (Optional)</span>
              <input
                type="number"
                min="0"
                step="1000"
                value={form.amount}
                onChange={(event) => setForm((previous) => ({ ...previous, amount: Number(event.target.value) }))}
                className="field-shell w-full"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 rounded-full bg-gradient-to-r from-teal to-coral px-6 py-3 font-semibold text-ink transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Building Plan..." : "Get Action Plan"}
          </button>
        </form>

        {plan ? (
          <div className="glass-card p-7">
            <p className="section-label">Guidance Summary</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">{plan.headline}</h2>
            <p className="mt-4 leading-8 text-slate-300">{plan.summary}</p>
            {plan.amount_considered !== null && (
              <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Amount considered</p>
                <p className="mt-3 text-3xl font-bold text-white">{formatCurrency(plan.amount_considered)}</p>
              </div>
            )}
            <div className="mt-6 rounded-3xl border border-white/10 bg-gradient-to-r from-teal/10 to-coral/10 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Action items</p>
              <div className="mt-3 space-y-3 text-sm leading-7 text-white">
                {plan.action_items.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="glass-card flex items-center justify-center p-8 text-center text-slate-300">
            Choose an event to generate a financial action plan.
          </div>
        )}
      </section>

      {plan && (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {plan.allocation_breakdown.map((item) => (
            <LifeEventCard
              key={item.label}
              label={item.label}
              percentage={item.percentage}
              amount={item.amount}
            />
          ))}
        </section>
      )}
    </div>
  );
}

export default LifeEventAdvisor;
