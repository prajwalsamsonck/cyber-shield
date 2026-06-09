import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Pie, Bar } from "react-chartjs-2";
import StatCard from "../components/StatCard.jsx";
import ChartCard from "../components/ChartCard.jsx";
import RiskBadge from "../components/RiskBadge.jsx";
import { useAssessment } from "../context/AssessmentContext.jsx";
import { useDataset } from "../context/DatasetContext.jsx";

const chartText = "#94a3b8";
const gridColor = "rgba(148, 163, 184, 0.08)";

export default function Dashboard() {
  const { dataset } = useDataset();
  const { summary, hydrate } = useAssessment();
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    hydrate().catch((e) => {
      if (!cancelled) setError(e.message);
    });
    return () => {
      cancelled = true;
    };
  }, [hydrate]);

  const data = summary;

  const pieData = useMemo(
    () =>
      data
        ? {
            labels: ["Critical", "High", "Medium", "Low", "Secrets", "Misconfigs"],
            datasets: [
              {
                data: [
                  data.critical,
                  data.high,
                  data.medium,
                  data.low,
                  data.secrets,
                  data.misconfigs,
                ],
                backgroundColor: [
                  "rgba(244, 63, 94, 0.85)",
                  "rgba(251, 146, 60, 0.85)",
                  "rgba(251, 191, 36, 0.85)",
                  "rgba(52, 211, 153, 0.85)",
                  "rgba(139, 92, 246, 0.85)",
                  "rgba(34, 211, 238, 0.85)",
                ],
                borderColor: "rgba(15, 23, 42, 0.9)",
                borderWidth: 2,
              },
            ],
          }
        : null,
    [data]
  );

  const barData = useMemo(
    () =>
      data
        ? {
            labels: data.scanHistory.map((s) => s.label),
            datasets: [
              {
                label: "Critical",
                data: data.scanHistory.map((s) => s.critical),
                backgroundColor: "rgba(244, 63, 94, 0.75)",
                borderRadius: 4,
              },
              {
                label: "High",
                data: data.scanHistory.map((s) => s.high),
                backgroundColor: "rgba(251, 146, 60, 0.75)",
                borderRadius: 4,
              },
              {
                label: "Medium",
                data: data.scanHistory.map((s) => s.medium),
                backgroundColor: "rgba(251, 191, 36, 0.75)",
                borderRadius: 4,
              },
            ],
          }
        : null,
    [data]
  );

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: chartText, font: { family: "JetBrains Mono", size: 11 } },
      },
    },
    scales:
      barData != null
        ? {
            x: {
              stacked: true,
              ticks: { color: chartText },
              grid: { color: gridColor },
            },
            y: {
              stacked: true,
              ticks: { color: chartText },
              grid: { color: gridColor },
            },
          }
        : undefined,
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right",
        labels: { color: chartText, font: { family: "JetBrains Mono", size: 10 } },
      },
    },
  };

  if (error) {
    return <p className="text-rose-400">{error}</p>;
  }

  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-500">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
          className="font-mono text-sm"
        >
          Loading telemetry...
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-100 md:text-2xl">Dashboard</h2>
          <p className="text-sm text-slate-500">
            {data.assessedImage ? (
              <>
                Last image: <span className="font-mono text-slate-300">{data.assessedImage}</span>
                {" | "}
              </>
            ) : null}
            Updated {new Date(data.lastUpdated).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Model risk</span>
          <RiskBadge level={data.predictedRisk} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <StatCard title="Critical" value={data.critical} accent="rose" delay={0.05} />
        <StatCard title="High" value={data.high} accent="amber" delay={0.08} />
        <StatCard title="Medium" value={data.medium} accent="amber" delay={0.11} />
        <StatCard title="Low" value={data.low} accent="emerald" delay={0.14} />
        <StatCard title="Secrets" value={data.secrets} accent="violet" delay={0.17} />
        <StatCard title="Misconfigs" value={data.misconfigs} accent="violet" delay={0.2} />
        <StatCard
          title="Predicted risk"
          value={data.predictedRisk}
          subtitle={`Score ${data.riskScore}/100`}
          accent="violet"
          delay={0.23}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard
          title="Finding mix"
          subtitle={
            data.assessedImage
              ? "From your latest assessment"
              : "Run an image assessment to populate this chart"
          }
          delay={0.15}
        >
          {pieData && (
            <div className="h-64 w-full max-w-md">
              <Pie data={pieData} options={pieOptions} />
            </div>
          )}
        </ChartCard>
        <ChartCard
          title="Scan history"
          subtitle="Stacked severities; latest runs appended after each assessment"
          delay={0.2}
        >
          {barData && (
            <div className="h-64 w-full">
              <Bar data={barData} options={chartOptions} />
            </div>
          )}
        </ChartCard>
      </div>

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="glass-panel overflow-hidden rounded-xl border border-white/5"
      >
        <div className="border-b border-white/5 px-4 py-3">
          <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-cyan-400/90">
            Dataset preview
          </h3>
          <p className="text-xs text-slate-500">
            {dataset.fileName
              ? dataset.fileName
              : "No file uploaded yet - use Upload Dataset"}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-slate-950/50 text-xs uppercase tracking-wider text-slate-500">
                {dataset.headers.length > 0 ? (
                  dataset.headers.map((h) => (
                    <th key={h} className="px-4 py-3 font-medium">
                      {h}
                    </th>
                  ))
                ) : (
                  <>
                    <th className="px-4 py-3">critical</th>
                    <th className="px-4 py-3">high</th>
                    <th className="px-4 py-3">medium</th>
                    <th className="px-4 py-3">low</th>
                    <th className="px-4 py-3">risk_label</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {dataset.rows.length > 0 ? (
                dataset.rows.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-white/5 transition-colors hover:bg-cyan-500/5"
                  >
                    {row.map((cell, j) => (
                      <td key={j} className="px-4 py-2.5 font-mono text-slate-300">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    Upload a CSV on the Upload Dataset page to populate this table.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.section>
    </motion.div>
  );
}
