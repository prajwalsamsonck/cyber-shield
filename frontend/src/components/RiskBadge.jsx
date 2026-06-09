import { motion } from "framer-motion";

/** Color-coded risk level indicator. */
const styles = {
  Low: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  Medium: "bg-amber-500/20 text-amber-200 border-amber-500/40",
  High: "bg-orange-500/20 text-orange-200 border-orange-500/40",
  Critical: "bg-rose-600/25 text-rose-200 border-rose-500/50",
};

export default function RiskBadge({ level, size = "md" }) {
  const cls = styles[level] || styles.Medium;
  const padding = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";

  return (
    <motion.span
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`inline-flex items-center rounded-md border font-semibold tracking-wide ${cls} ${padding}`}
    >
      {level}
    </motion.span>
  );
}
