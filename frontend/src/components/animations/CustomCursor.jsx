import { useEffect, useState } from "react";
import { motion, useSpring } from "framer-motion";

export const CustomCursor = () => {
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  const dotX = useSpring(-100, { damping: 45, stiffness: 750 });
  const dotY = useSpring(-100, { damping: 45, stiffness: 750 });
  const ringX = useSpring(-100, { damping: 28, stiffness: 340, mass: 0.45 });
  const ringY = useSpring(-100, { damping: 28, stiffness: 340, mass: 0.45 });

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;

    setEnabled(true);
    document.body.classList.add("custom-cursor-active");

    const onMove = (e) => {
      setVisible(true);
      dotX.set(e.clientX);
      dotY.set(e.clientY);
      ringX.set(e.clientX);
      ringY.set(e.clientY);
      setHovering(Boolean(e.target?.closest?.("a, button, [role='button'], input, textarea, select")));
    };
    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [dotX, dotY, ringX, ringY]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] hidden md:block" aria-hidden="true">
      <motion.div
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        animate={{
          scale: hovering ? 1.55 : 1,
          opacity: visible ? 1 : 0,
          borderColor: hovering ? "rgba(167,139,250,0.8)" : "rgba(139,92,246,0.4)",
          backgroundColor: hovering ? "rgba(139,92,246,0.09)" : "rgba(139,92,246,0)",
        }}
        transition={{ duration: 0.16 }}
        className="fixed left-0 top-0 h-8 w-8 rounded-full border"
      />
      <motion.div
        style={{ x: dotX, y: dotY, translateX: "-50%", translateY: "-50%" }}
        animate={{ scale: hovering ? 0.5 : 1, opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.12 }}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-violet-300"
      />
    </div>
  );
};
