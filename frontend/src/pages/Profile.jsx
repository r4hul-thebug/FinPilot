import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchDashboard, recalculatePlan } from "../services/api";

const fields = [
  { key: "age", label: "Age", type: "number", min: 18, step: 1 },
  { key: "salary", label: "Monthly Salary", type: "number", min: 0, step: 1000 },
  { key: "expenses", label: "Monthly Expenses", type: "number", min: 0, step: 1000 },
  { key: "savings", label: "Current Savings", type: "number", min: 0, step: 1000 },
  { key: "investment", label: "Existing Investments", type: "number", min: 0, step: 1000 },
];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function Profile() {
  const { userId } = useParams();
  const [form, setForm] = useState(null);
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const response = await fetchDashboard(userId);
      setSummary(response);
      setForm({
        user_id: response.user_id,
        age: response.profile.age,
        salary: response.profile.salary,
        expenses: response.profile.expenses,
        savings: response.profile.savings,
        investment: response.profile.investment,
        risk_level: response.profile.risk_level,
        goal: response.profile.goal,
      });
      setLoading(false);
    };

    load();
  }, [userId]);

  if (loading || !form || !summary) {
    return <div className="glass-card p-8 text-center text-slate-300">Loading your profile...</div>;
  }

  const handleChange = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]:
        key === "risk_level" || key === "goal"
          ? value
          : Number(value),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("Recomputing your plan...");

    try {
      const response = await recalculatePlan(form);
      setSummary(response.dashboard);
      setForm({
        user_id: response.dashboard.user_id,
        age: response.dashboard.profile.age,
        salary: response.dashboard.profile.salary,
        expenses: response.dashboard.profile.expenses,
        savings: response.dashboard.profile.savings,
        investment: response.dashboard.profile.investment,
        risk_level: response.dashboard.profile.risk_level,
        goal: response.dashboard.profile.goal,
      });
      setStatus("Plan refreshed successfully.");
    } catch (error) {
      setStatus("Could not recompute right now. Please check if the backend is available.");
    }
  };

  return (
    <div className="space-y-8">
      <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="glass-card p-7">
          <p className="section-label">Stored Profile</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-white">Update your live money profile</h1>
          <p className="mt-4 leading-8 text-slate-300">
            Adjust the inputs FinPilot uses, then recompute your score, recommendations, tax view, and FIRE plan.
          </p>

          <div className="mt-8 grid gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Health score</p>
              <p className="mt-2 text-3xl font-bold text-white">{summary.profile.health_score.toFixed(1)}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Required SIP</p>
              <p className="mt-2 text-3xl font-bold text-white">{formatCurrency(summary.profile.required_sip)}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Emergency target</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {formatCurrency(summary.profile.emergency_required)}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="glass-card p-7">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="section-label">Edit Inputs</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">Recompute plan</h2>
            </div>
            <button
              type="submit"
              className="rounded-full bg-gradient-to-r from-teal to-coral px-6 py-3 font-semibold text-ink transition hover:opacity-90"
            >
              Recompute Plan
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {fields.map((field) => (
              <label key={field.key} className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-200">{field.label}</span>
                <input
                  type={field.type}
                  min={field.min}
                  step={field.step}
                  value={form[field.key]}
                  onChange={(event) => handleChange(field.key, event.target.value)}
                  className="field-shell w-full"
                />
              </label>
            ))}

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-200">Risk Level</span>
              <select
                value={form.risk_level}
                onChange={(event) => handleChange("risk_level", event.target.value)}
                className="field-shell w-full"
              >
                {["Low", "Medium", "High"].map((option) => (
                  <option key={option} value={option} className="bg-ink text-white">
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-200">Primary Goal</span>
              <select
                value={form.goal}
                onChange={(event) => handleChange("goal", event.target.value)}
                className="field-shell w-full"
              >
                {["Wealth", "House", "FIRE", "Travel"].map((option) => (
                  <option key={option} value={option} className="bg-ink text-white">
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
            {status || "Your edits remain local until you press Recompute Plan."}
          </div>
        </form>
      </section>
    </div>
  );
}

export default Profile;
