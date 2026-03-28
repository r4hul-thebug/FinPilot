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

function NetWorthChart({ projection }) {
  return (
    <div className="glass-card p-6">
      <div className="mb-6">
        <p className="section-label">Projection Curve</p>
        <h3 className="font-display text-2xl font-bold text-white">Net Worth Growth</h3>
      </div>

      <div className="h-80">
        <Line
          data={{
            labels: projection.map((point) => `Year ${point.year}`),
            datasets: [
              {
                label: "Projected Net Worth",
                data: projection.map((point) => point.networth),
                borderColor: "#33d1c6",
                backgroundColor: "rgba(51, 209, 198, 0.15)",
                fill: true,
                borderWidth: 3,
                pointRadius: 3,
                tension: 0.28,
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                labels: { color: "#cbd5e1" },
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

export default NetWorthChart;

