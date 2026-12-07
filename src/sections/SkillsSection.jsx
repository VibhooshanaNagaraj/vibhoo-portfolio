import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform
} from 'framer-motion';
import { RevealBlock, SectionHeader } from '../components/MotionPrimitives';
import { skillCategories, skillsData } from '../data/skills';

function SkillCard3D({ skill, idx }) {
  const cardRef = useRef(null);
  const reduced = useReducedMotion();

  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 240, damping: 24 });
  const sy = useSpring(my, { stiffness: 240, damping: 24 });

  const rotateX = useTransform(sy, [0, 1], [4, -4]);
  const rotateY = useTransform(sx, [0, 1], [-4, 4]);

  const handleMouseMove = (e) => {
    if (reduced || !cardRef.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.div
      ref={cardRef}
      layout
      initial={reduced ? false : { opacity: 0, y: 16, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.2 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={reduced ? undefined : { y: -5 }}
      transition={{ duration: 0.35, delay: Math.min(idx * 0.025, 0.2) }}
      style={
        reduced
          ? undefined
          : { rotateX, rotateY, transformPerspective: 900, transformStyle: 'preserve-3d' }
      }
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="luxe-glass-light group relative flex flex-col justify-between overflow-hidden rounded-2xl p-7 shadow-subtle transition-colors duration-300 hover:border-[#FF1744]/60 hover:shadow-red-glow sm:p-8"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#FF1744]/55 to-transparent"
      />

      <div style={reduced ? undefined : { transform: 'translateZ(12px)' }}>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F5F5]/65">
            {skill.categoryLabel}
          </span>
          <span className="rounded-full border border-[#FF1744]/35 bg-[#191919] px-2.5 py-0.5 font-mono text-[10px] text-[#FF1744]">
            {skill.tier}
          </span>
        </div>

        <h3 className="mt-4 font-serif text-2xl font-semibold text-[#F5F5F5] transition-colors group-hover:text-[#FF1744] sm:text-[1.7rem]">
          {skill.name}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[#F5F5F5]/72">
          {skill.focus}
        </p>
      </div>

      {/* Animated Segmented Depth Indicator (No Fake Percentages) */}
      <div className="mt-6" style={reduced ? undefined : { transform: 'translateZ(8px)' }}>
        <div
          aria-label={`${skill.name} experience indicator: ${skill.tier}`}
          className="grid grid-cols-5 gap-1.5"
        >
          {[1, 2, 3, 4, 5].map((step) => {
            const active = step <= (skill.segments || 4);
            return (
              <div
                key={step}
                className="h-2 overflow-hidden rounded-full bg-[#191919] shadow-[inset_0_1px_2px_rgba(0,0,0,0.65)]"
              >
                {active && (
                  <motion.div
                    initial={reduced ? false : { scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.08 + step * 0.07,
                      ease: [0.22, 1, 0.36, 1]
                    }}
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#FF1744]/75 via-[#FF1744] to-[#F5F5F5]/90"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

export default function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredSkills =
    activeCategory === 'all'
      ? skillsData
      : skillsData.filter((s) => s.category === activeCategory);

  return (
    <section
      id="skills"
      className="border-t border-[#F5F5F5]/12 bg-sec-light-bg py-28 backdrop-blur-[2px] transition-colors duration-300 sm:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeader
            eyebrow="03 · Skills & Technologies"
            title="Capabilities honed across AI, vision & software."
            subtitle="Organized across seven engineering disciplines—reflecting hands-on implementation from internships, projects, and hackathons."
          />

          {/* Interactive 7-Category Filter */}
          <RevealBlock className="mb-14 flex flex-wrap gap-2.5 lg:mb-20">
            {skillCategories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-all duration-200 ${
                    active
                      ? 'btn-luxe-primary'
                      : 'btn-luxe-silver'
                  }`}
                >
                  {cat.label}
                </motion.button>
              );
            })}
          </RevealBlock>
        </div>

        {/* Spacious 3-Column Interactive Skills Grid */}
        <motion.div layout className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill, idx) => (
              <SkillCard3D
                key={`${skill.category}-${skill.name}`}
                skill={skill}
                idx={idx}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
