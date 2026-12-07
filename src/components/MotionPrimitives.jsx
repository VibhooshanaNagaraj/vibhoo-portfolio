import { motion, useReducedMotion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'left'
}) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={
        reduced
          ? false
          : { opacity: 0, y: 24, filter: 'blur(6px)' }
      }
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: EASE }}
      className={`mb-16 md:mb-20 ${align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-4xl'}`}
    >
      {eyebrow && (
        <div
          className={`mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#FF1744]/35 bg-[#191919]/85 px-4 py-1.5 text-[#F5F5F5] ${
            align === 'center' ? 'mx-auto' : ''
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF1744] shadow-[0_0_8px_#FF1744]" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#F5F5F5]/90">
            {eyebrow}
          </span>
        </div>
      )}
      <h2 className="font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-[#F5F5F5] sm:text-5xl md:text-6xl lg:text-[3.85rem]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-6 max-w-2xl text-base leading-[1.75] text-[#F5F5F5]/72 sm:text-xl">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

export function RevealBlock({ children, delay = 0, className = '' }) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={
        reduced
          ? false
          : { opacity: 0, y: 22, filter: 'blur(5px)' }
      }
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
