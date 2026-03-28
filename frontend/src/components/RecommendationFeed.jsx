const priorityClassMap = {
  High: "border-coral/40 bg-coral/10 text-coral",
  Medium: "border-sand/40 bg-sand/10 text-sand",
  Low: "border-teal/40 bg-teal/10 text-teal",
};

function RecommendationFeed({ recommendations }) {
  return (
    <div className="glass-card p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="section-label">AI Mentor Feed</p>
          <h3 className="font-display text-2xl font-bold">Next Best Actions</h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-sm text-slate-300">
          {recommendations.length} nudges
        </span>
      </div>

      <div className="max-h-[28rem] space-y-4 overflow-y-auto pr-1">
        {recommendations.map((item, index) => (
          <article key={`${item.title}-${index}`} className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="mb-3 flex items-center justify-between gap-4">
              <h4 className="text-lg font-semibold text-white">{item.title}</h4>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] ${
                  priorityClassMap[item.priority] || priorityClassMap.Low
                }`}
              >
                {item.priority}
              </span>
            </div>
            <p className="text-sm leading-7 text-slate-300">{item.description}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export default RecommendationFeed;
