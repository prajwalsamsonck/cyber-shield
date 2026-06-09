import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchHealth } from "../api/api.js";

export default function Navbar({ title = "Security Operations" }) {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetchHealth().then(setHealth).catch(() => setHealth({ status: "offline" }));
  }, []);

  const ready = health?.status === "ok";

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel flex items-center justify-between gap-4 border-b border-cyan-500/10 px-6 py-3"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500/20 to-slate-800 ring-1 ring-cyan-500/30">
          <span className="font-display text-xs font-bold text-cyan-300">CS</span>
        </div>
        <div>
          <h1 className="font-display text-sm font-semibold tracking-wide text-slate-100 md:text-base">
            Cyber Shield
          </h1>
          <p className="hidden text-[10px] uppercase tracking-[0.2em] text-slate-500 sm:block">
            {title}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="relative flex h-2 w-2">
          {ready && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
          )}
          <span
            className={`relative inline-flex h-2 w-2 rounded-full ${
              ready ? "bg-emerald-400" : "bg-rose-400"
            }`}
          />
        </span>
        <span className="text-xs text-slate-400">
          {health == null
            ? "Checking services..."
            : ready
              ? "Live services ready"
              : "Service unavailable"}
        </span>
      </div>
    </motion.header>
  );
}
