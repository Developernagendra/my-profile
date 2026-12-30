import { motion } from "framer-motion";

export const SplitTextReveal = ({ text, className = "", delay = 0.05, stagger = 0.018 }) => {
  const chars = Array.from(text || "");

  return (
    <motion.span
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
      aria-label={text}
      className={`inline-flex flex-wrap ${className}`}
    >
      {chars.map((ch, idx) => (
        <motion.span
          key={`${ch}-${idx}`}
          aria-hidden="true"
          variants={{
            hidden: { opacity: 0, y: 16 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          className="inline-block"
        >
          {ch === " " ? "\u00A0" : ch}
        </motion.span>
      ))}
    </motion.span>
  );
};
