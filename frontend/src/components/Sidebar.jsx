import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";

const links = [
  { to: "/", label: "Dashboard", icon: "D" },
  { to: "/dataset", label: "Upload Dataset", icon: "U" },
  { to: "/trivy", label: "Image assessment", icon: "S" },
  { to: "/ml", label: "Model details", icon: "M" },
  { to: "/reports", label: "Reports", icon: "R" },
];

export default function Sidebar() {
  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="glass-panel flex w-full shrink-0 flex-col border-cyan-500/10 md:w-56 lg:w-64"
    >
      <div className="border-b border-white/5 p-5">
        <p className="font-display text-[10px] font-bold uppercase tracking-[0.35em] text-cyan-400/80">
          DevSecOps
        </p>
        <p className="mt-1 text-xs text-slate-500">Enterprise console</p>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/"}
            className={({ isActive }) =>
              [
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-cyan-500/15 text-cyan-200 shadow-glow ring-1 ring-cyan-500/25"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200",
              ].join(" ")
            }
          >
            <span className="flex h-6 w-6 items-center justify-center rounded bg-cyan-500/10 text-xs text-cyan-400">
              {link.icon}
            </span>
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/5 p-4 text-[10px] leading-relaxed text-slate-600">
        Live Flask API, Trivy scanner, SQLite history, and Random Forest model.
      </div>
    </motion.aside>
  );
}
