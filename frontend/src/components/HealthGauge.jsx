import { ArcElement, Chart as ChartJS, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip);

function HealthGauge({ score, breakdown }) {
  const color =
    score >= 80 ? "#33d1c6" : score >= 60 ? "#ffcf72" : score >= 40 ? "#ff8a5b" : "#ff6b6b";

  const chartData = {
    labels: ["Health Score", "Balance"],
    datasets: [
      {
        data: [score, Math.max(100 - score, 0)],
        backgroundColor: [color, "rgba(255, 255, 255, 0.08)"],
        borderWidth: 0,
        cutout: "78%",
        rotation: 225,
        circumference: 270,
      },
    ],
  };

  return (
    <div className="glass-card p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="section-label">Money Health</p>
          <h3 className="font-display text-2xl font-bold">Scorecard</h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-xs uppercase tracking-[0.24em] text-slate-300">
          Out of 100
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr] lg:items-center">
        <div className="relative mx-auto h-56 w-56">
          <Doughnut
            data={chartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
                tooltip: { enabled: false },
              },
            }}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-5xl font-bold text-white">{score.toFixed(1)}</span>
            <span className="mt-1 text-sm uppercase tracking-[0.24em] text-slate-400">Healthy money</span>
          </div>
        </div>

        <div className="grid gap-3">
          {breakdown.map((item) => (
            <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-white">{item.label}</span>
                <span className="text-sm text-slate-300">
                  {item.score.toFixed(1)} / {item.max_score}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal to-sand"
                  style={{ width: `${(item.score / item.max_score) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default HealthGauge;
