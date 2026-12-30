import { motion } from "framer-motion";

export const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } }}
    exit={{ opacity: 0, transition: { duration: 0.16, ease: "easeIn" } }}
  >
    {children}
  </motion.div>
);
