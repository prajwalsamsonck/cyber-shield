import { useState } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { postTrivyScan } from "../api/api.js";
import { useAssessment } from "../context/AssessmentContext.jsx";

export default function TrivyScan() {
  const navigate = useNavigate();
  const { recordScan } = useAssessment();
  const [image, setImage] = useState("alpine:3.19");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function runScan() {
    setError(null);
    setLoading(true);
    try {
      const data = await postTrivyScan(image.trim());
      flushSync(() => recordScan(data));
      navigate("/", { replace: true });
    } catch (scanError) {
      setError(scanError.message || "Scan failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-100">Image assessment</h2>
        <p className="text-sm text-slate-500">
          Run Trivy and the trained risk classifier in one step.
        </p>
      </div>

      <div className="glass-panel space-y-4 p-6">
        <label htmlFor="image-reference" className="block text-xs font-medium uppercase tracking-wider text-slate-500">
          Docker / OCI image
        </label>
        <input
          id="image-reference"
          value={image}
          onChange={(event) => setImage(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !loading && image.trim()) runScan();
          }}
          className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-4 py-3 font-mono text-sm text-slate-200 outline-none ring-cyan-500/30 placeholder:text-slate-600 focus:border-cyan-500/40 focus:ring-2"
          placeholder="nginx:latest"
        />
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={loading || !image.trim()}
          onClick={runScan}
          className="w-full rounded-lg bg-gradient-to-r from-cyan-600 to-cyan-500 py-3 text-sm font-semibold text-slate-950 shadow-glow disabled:opacity-40"
        >
          {loading ? "Running scan and risk model..." : "Get full assessment"}
        </motion.button>
      </div>

      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="glass-panel flex flex-col items-center justify-center gap-4 py-12"
          >
            <motion.div
              className="h-12 w-12 rounded-full border-2 border-cyan-500/30 border-t-cyan-400"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
            />
            <p className="px-4 text-center font-mono text-sm text-cyan-200/90">
              Trivy is scanning. The first run can take several minutes.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {error && <p className="text-center text-sm text-rose-400">{error}</p>}
    </motion.div>
  );
}
