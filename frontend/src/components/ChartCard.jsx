import { motion } from "framer-motion";

/** Wrap Chart.js content in a consistent dashboard panel. */
export default function ChartCard({ title, subtitle, children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass-panel flex h-full min-h-[280px] flex-col p-5"
    >
      <div className="mb-4 border-b border-white/5 pb-3">
        <h3 className="font-display text-sm font-semibold uppercase tracking-widest text-cyan-400/90">
          {title}
        </h3>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className="relative flex flex-1 items-center justify-center">{children}</div>
    </motion.div>
  );
}
