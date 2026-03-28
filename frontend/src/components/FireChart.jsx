import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

function FireChart({ projectionData, targetCorpus, title = "FIRE Journey" }) {
  const labels = projectionData.map((point) => `Y${point.year}`);
  const values = projectionData.map((point) => point.corpus);
  const targets = projectionData.map(() => targetCorpus);

  return (
    <div className="glass-card p-6">
      <div className="mb-6">
        <p className="section-label">FIRE Planner</p>
        <h3 className="font-display text-2xl font-bold">{title}</h3>
      </div>

      <div className="h-80">
        <Line
          data={{
            labels,
            datasets: [
              {
                label: "Projected Corpus",
                data: values,
                borderColor: "#33d1c6",
                backgroundColor: "rgba(51, 209, 198, 0.16)",
                fill: true,
                borderWidth: 3,
                pointRadius: 0,
                tension: 0.28,
              },
              {
                label: "Target Corpus",
                data: targets,
                borderColor: "#ffcf72",
                borderWidth: 2,
                borderDash: [8, 8],
                pointRadius: 0,
                tension: 0,
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
              mode: "index",
              intersect: false,
            },
            plugins: {
              legend: {
                labels: {
                  color: "#cbd5e1",
                },
              },
            },
            scales: {
              x: {
                ticks: { color: "#94a3b8" },
                grid: { color: "rgba(255,255,255,0.06)" },
              },
              y: {
                ticks: {
                  color: "#94a3b8",
                  callback: (value) =>
                    new Intl.NumberFormat("en-IN", {
                      notation: "compact",
                      maximumFractionDigits: 1,
                    }).format(value),
                },
                grid: { color: "rgba(255,255,255,0.06)" },
              },
            },
          }}
        />
      </div>
    </div>
  );
}

export default FireChart;

