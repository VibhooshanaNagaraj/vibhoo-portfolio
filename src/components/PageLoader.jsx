import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { siteConfig } from '../data/siteConfig';

/**
 * Short, elegant Black + Electric Red intro transition (~700ms).
 */
export default function PageLoader() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(() => !reduced);

  useEffect(() => {
    if (reduced) {
      setVisible(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setVisible(false), 700);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0A0A0A]"
        >
          <div className="relative flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, filter: 'blur(6px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-3xl font-semibold tracking-[0.2em] text-[#F5F5F5] sm:text-4xl"
            >
              {siteConfig.brandName}
            </motion.div>

            <div className="mt-4 h-[2px] w-40 overflow-hidden rounded-full bg-[#191919]">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-gradient-to-r from-[#FF1744] via-[#FF1744] to-[#F5F5F5]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
