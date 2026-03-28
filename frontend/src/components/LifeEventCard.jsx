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

function LifeEventCard({ label, percentage, amount }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-white/5 p-5">
      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
      <p className="mt-3 font-display text-3xl font-bold text-white">{percentage}%</p>
      <p className="mt-2 text-sm text-slate-300">
        {formatCurrency(amount) || "Amount appears when you add an event value"}
      </p>
    </article>
  );
}

export default LifeEventCard;

