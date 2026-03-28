function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function EmergencyBar({ current, target }) {
  const progress = target > 0 ? Math.min((current / target) * 100, 100) : 0;

  return (
    <div className="glass-card p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="section-label">Emergency Fund</p>
          <h3 className="font-display text-2xl font-bold">Runway Cushion</h3>
        </div>
        <span className="rounded-full bg-white/10 px-4 py-2 text-sm text-slate-300">
          {progress.toFixed(0)}% funded
        </span>
      </div>

      <div className="mb-4 h-4 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-coral via-sand to-teal transition-all duration-700"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Current buffer</p>
          <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(current)}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Target buffer</p>
          <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(target)}</p>
        </div>
      </div>
    </div>
  );
}

export default EmergencyBar;
