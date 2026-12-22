"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";

/** Snappy enter-only fade on navigation — avoids the sluggish exit-wait delay
 *  of AnimatePresence mode="wait" while keeping route changes feeling fluid. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
