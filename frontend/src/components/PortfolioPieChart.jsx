import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js";
import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

function PortfolioPieChart({ allocation }) {
  const labels = ["Equity", "Debt", "Gold", "Cash"];
  const values = [
    allocation?.equity || 0,
    allocation?.debt || 0,
    allocation?.gold || 0,
    allocation?.cash || 0,
  ];

  return (
    <div className="glass-card p-6">
      <div className="mb-6">
        <p className="section-label">Allocation View</p>
        <h3 className="font-display text-2xl font-bold text-white">Portfolio Mix</h3>
      </div>

      <div className="h-80">
        <Pie
          data={{
            labels,
            datasets: [
              {
                data: values,
                backgroundColor: ["#33d1c6", "#ffcf72", "#ff8a5b", "#7dd3fc"],
                borderWidth: 0,
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: "bottom",
                labels: { color: "#cbd5e1" },
              },
            },
          }}
        />
      </div>
    </div>
  );
}

export default PortfolioPieChart;

