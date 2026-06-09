import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchReports } from "../api/api.js";
import RiskBadge from "../components/RiskBadge.jsx";

export default function Reports() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReports().then(setRows).catch((e) => setError(e.message));
  }, []);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-100">Reports</h2>
        <p className="text-sm text-slate-500">Persisted Trivy assessments from SQLite.</p>
      </div>

      {error && <p className="text-rose-400">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-white/5">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/5 bg-slate-950/60 text-xs uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Image</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Findings</th>
              <th className="px-4 py-3">Risk</th>
              <th className="px-4 py-3">Raw JSON</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((report) => (
              <tr key={report.id} className="border-b border-white/5 hover:bg-cyan-500/5">
                <td className="px-4 py-3 font-mono text-slate-200">{report.image}</td>
                <td className="px-4 py-3 text-slate-400">
                  {new Date(report.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3 font-mono text-slate-400">
                  C:{report.critical} H:{report.high} M:{report.medium} L:{report.low}
                </td>
                <td className="px-4 py-3">
                  <RiskBadge level={report.predictedRisk} />
                </td>
                <td className="px-4 py-3">
                  <a
                    href={`/api/reports/${report.id}/raw`}
                    className="text-cyan-300 hover:text-cyan-200"
                  >
                    Download
                  </a>
                </td>
              </tr>
            ))}
            {!error && rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  No scans yet. Run an image assessment first.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
