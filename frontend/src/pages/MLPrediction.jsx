import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchMLPrediction } from "../api/api.js";
import RiskBadge from "../components/RiskBadge.jsx";

function RiskMeter({ score }) {
  const clamped = Math.min(100, Math.max(0, score));
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs text-slate-500">
        <span>Risk score</span>
        <span className="font-mono text-cyan-300">{clamped} / 100</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-900 ring-1 ring-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-amber-500 to-rose-600"
        />
      </div>
    </div>
  );
}

export default function MLPrediction() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMLPrediction()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-slate-500">
        <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }}>
          Loading model output...
        </motion.span>
      </div>
    );
  }

  if (error || !data) {
    return <p className="text-center text-rose-400">{error || "No prediction is available."}</p>;
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-auto max-w-xl space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-100">Model details</h2>
        <p className="text-sm text-slate-500">
          Random Forest output and the exact feature vector from the latest Trivy scan.
        </p>
        <p className="mt-2 text-xs text-slate-600">
          {data.model}
          {data.confidence != null ? ` | confidence ${(data.confidence * 100).toFixed(0)}%` : ""}
        </p>
      </div>

      <div className="glass-panel space-y-6 p-6">
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-slate-400">Predicted class</span>
          <RiskBadge level={data.predictedRisk} />
        </div>
        <RiskMeter score={data.riskScore} />
        <div className="rounded-lg border border-white/5 bg-slate-950/40 p-4">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Feature vector</p>
          <ul className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs text-slate-300">
            {Object.entries(data.features).map(([key, value]) => (
              <li key={key} className="flex justify-between gap-2 rounded bg-white/[0.03] px-2 py-1">
                <span className="text-slate-500">{key}</span>
                <span>{value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
