import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

/**
 * Interactive 3D magnetic CTA wrapper using MotionValues (zero React re-renders).
 * Adds subtle pointer attraction + micro 3D tilt + tactile press feedback.
 * Gracefully degrades to static positioning on touch devices & reduced motion.
 */
export function MagneticWrap({ children, strength = 0.24, className = '' }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.3 });
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.3 });

  const rotateY = useTransform(springX, [-9, 9], [-4, 4]);
  const rotateX = useTransform(springY, [-9, 9], [4, -4]);

  const handleMouseMove = (e) => {
    if (reduced || !ref.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const offsetY = (e.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(Math.max(-9, Math.min(9, offsetX)));
    y.set(Math.max(-9, Math.min(9, offsetY)));
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={
        reduced
          ? undefined
          : { x: springX, y: springY, rotateX, rotateY, transformPerspective: 600 }
      }
      whileHover={reduced ? undefined : { y: -2 }}
      whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
