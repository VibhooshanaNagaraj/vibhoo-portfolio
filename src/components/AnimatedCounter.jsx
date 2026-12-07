import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

/**
 * Smooth count-up animation for real numeric values when entering the viewport.
 * Renders `fallback` directly when value is null/undefined/non-numeric (never fabricates numbers).
 */
export default function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  formatLocale = false,
  duration = 1.1,
  fallback = '—'
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const isValid = typeof value === 'number' && Number.isFinite(value);
  const [display, setDisplay] = useState(isValid ? (reduced ? value : 0) : 0);

  useEffect(() => {
    if (!isValid) return undefined;
    if (reduced) {
      setDisplay(value);
      return undefined;
    }
    if (!inView) return undefined;

    const controls = animate(0, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest))
    });

    return () => controls.stop();
  }, [value, isValid, inView, reduced, duration]);

  if (!isValid) {
    return <span ref={ref}>{fallback}</span>;
  }

  const formatted = formatLocale ? display.toLocaleString() : String(display);

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

