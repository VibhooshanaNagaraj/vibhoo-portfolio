import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const ROLES = [
  'AI & Machine Learning Developer',
  'Computer Vision & YOLOv8 Builder',
  'NLP & Civic AI Engineer',
  'Full-Stack Web Developer'
];

/**
 * Isolated role typewriter component so character ticks only re-render this inline text.
 */
export default function RoleTypewriter() {
  const reduced = useReducedMotion();
  const [roleIdx, setRoleIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(ROLES[0].length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduced) return undefined;

    const current = ROLES[roleIdx];
    let delay = deleting ? 36 : 62;

    if (!deleting && charIdx === current.length) {
      delay = 1900;
    } else if (deleting && charIdx === 0) {
      delay = 280;
    }

    const timer = window.setTimeout(() => {
      if (!deleting) {
        if (charIdx < current.length) {
          setCharIdx((c) => c + 1);
        } else {
          setDeleting(true);
        }
      } else if (charIdx > 0) {
        setCharIdx((c) => c - 1);
      } else {
        setDeleting(false);
        setRoleIdx((i) => (i + 1) % ROLES.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charIdx, deleting, roleIdx, reduced]);

  if (reduced) {
    return <span>{ROLES[0]}</span>;
  }

  const text = ROLES[roleIdx].slice(0, charIdx);

  return (
    <span className="inline-flex items-center">
      <span>{text}</span>
      <span
        aria-hidden="true"
        className="ml-1 inline-block h-3.5 w-[2px] animate-pulse bg-[#FF1744]"
      />
    </span>
  );
}

