import { motion } from "framer-motion";

/** Summary metric card. */
export default function StatCard({ title, value, subtitle, accent = "cyan", delay = 0 }) {
  const accentRing = {
    cyan: "from-cyan-500/30 to-transparent",
    rose: "from-rose-500/30 to-transparent",
    amber: "from-amber-500/30 to-transparent",
    violet: "from-violet-500/30 to-transparent",
    emerald: "from-emerald-500/30 to-transparent",
  }[accent] || "from-cyan-500/30 to-transparent";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="glass-panel relative overflow-hidden p-5"
    >
      <div
        className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${accentRing} blur-2xl`}
      />
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</p>
      <p className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-100">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </motion.div>
  );
}
