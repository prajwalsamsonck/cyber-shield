import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";

/** App shell: top bar + sidebar + animated main content */
export default function Layout() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-cyber-bg bg-grid-pattern bg-[length:48px_48px]">
      <Navbar />
      <div className="flex flex-1 flex-col gap-4 p-4 md:flex-row md:p-6">
        <Sidebar />
        <main className="glass-panel min-h-[60vh] flex-1 overflow-hidden border-cyan-500/10 p-4 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
