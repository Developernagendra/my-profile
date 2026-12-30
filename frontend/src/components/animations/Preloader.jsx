import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export const Preloader = () => {
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    return !sessionStorage.getItem("portfolio_preloaded_clean");
  });

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("portfolio_preloaded_clean", "1");
    }, 780);
    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: "easeOut" } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#06060b]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/35 bg-[#0e0e1a] shadow-[0_0_35px_-10px_rgba(139,92,246,0.6)]"
          >
            <span className="font-display text-2xl font-bold text-gradient-vivid">NS</span>
          </motion.div>
          <div className="mt-5 h-[2px] w-32 overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "0%" }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full bg-gradient-to-r from-violet-500 to-blue-400"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
