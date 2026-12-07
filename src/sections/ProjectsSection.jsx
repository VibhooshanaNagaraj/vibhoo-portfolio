import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform
} from 'framer-motion';
import { ArrowUpRight, Eye, Github, Globe } from 'lucide-react';
import { MagneticWrap } from '../components/MagneticWrap';
import { RevealBlock, SectionHeader } from '../components/MotionPrimitives';
import ProjectModal from '../components/ProjectModal';
import ProjectPreviewGraphic from '../components/ProjectPreviewGraphic';
import { projectCategories, projectsData } from '../data/projects';

function TiltProjectCard({ project, idx, onSelect }) {
  const cardRef = useRef(null);
  const reduced = useReducedMotion();

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const glareOpacity = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 200, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 200, damping: 24 });
  const smoothGlare = useSpring(glareOpacity, { stiffness: 220, damping: 26 });

  const rotateX = useTransform(smoothY, [0, 1], [4.5, -4.5]);
  const rotateY = useTransform(smoothX, [0, 1], [-4.5, 4.5]);
  const glareX = useTransform(smoothX, [0, 1], [0, 100]);
  const glareY = useTransform(smoothY, [0, 1], [0, 100]);
  const glareBg = useMotionTemplate`radial-gradient(circle 280px at ${glareX}% ${glareY}%, rgba(255, 23, 68, 0.14), rgba(245, 245, 245, 0.04) 48%, transparent 76%)`;

  const handleMouseMove = (e) => {
    if (reduced || !cardRef.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
    glareOpacity.set(1);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    glareOpacity.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      layout
      initial={reduced ? false : { opacity: 0, y: 22, filter: 'blur(5px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.12 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileHover={reduced ? undefined : { y: -7 }}
      transition={{ duration: 0.42, delay: Math.min(idx * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
      style={
        reduced
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 1100,
              transformStyle: 'preserve-3d'
            }
      }
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="luxe-glass-dark group relative flex flex-col justify-between overflow-hidden rounded-2xl shadow-editorial transition-[border-color,box-shadow] duration-300 hover:border-[#FF1744]/60 hover:shadow-red-glow"
    >
      {/* Dynamic Electric Red Glare Overlay */}
      {!reduced && (
        <motion.div
          aria-hidden="true"
          style={{ background: glareBg, opacity: smoothGlare }}
          className="pointer-events-none absolute inset-0 z-10"
        />
      )}

      {/* Animated Electric Red Top Highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#FF1744] via-[#FF1744] to-[#F5F5F5] transition-transform duration-500 group-hover:scale-x-100"
      />

      {/* Visual Preview */}
      <button
        type="button"
        onClick={() => onSelect(project)}
        aria-label={`Inspect ${project.title} details`}
        style={reduced ? undefined : { transform: 'translateZ(14px)' }}
        className="relative z-10 block w-full overflow-hidden border-b border-[#F5F5F5]/15 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1744]"
      >
        <div className="aspect-[16/9] w-full overflow-hidden">
          <ProjectPreviewGraphic project={project} />
        </div>
      </button>

      {/* Card Content */}
      <div
        className="relative z-10 flex flex-1 flex-col justify-between p-5 sm:p-6"
        style={reduced ? undefined : { transform: 'translateZ(20px)' }}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF1744]">
              {project.index} · {project.categoryLabel}
            </span>
            <span className="font-mono text-xs text-[#F5F5F5]/65">{project.year}</span>
          </div>

          <h3 className="mt-2.5 font-serif text-2xl font-semibold text-[#F5F5F5] transition-colors group-hover:text-[#FF1744] sm:text-[1.75rem]">
            {project.title}
          </h3>
          <p className="mt-1 font-display text-sm font-medium text-[#F5F5F5]/90">
            {project.subtitle}
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#F5F5F5]/72">
            {project.description}
          </p>

          {/* Tech Tags */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 5).map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 px-2.5 py-1 font-mono text-[11px] text-[#F5F5F5]/80 transition-colors group-hover:border-[#FF1744]/45 group-hover:text-[#F5F5F5]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Footer Action Row */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5F5F5]/15 pt-4">
          <MagneticWrap strength={0.18}>
            <button
              type="button"
              onClick={() => onSelect(project)}
              className="btn-luxe-primary inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>View Details</span>
            </button>
          </MagneticWrap>

          <div className="flex items-center gap-2">
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub repository`}
                className="btn-luxe-silver inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] uppercase tracking-wider transition-all active:scale-95"
              >
                <Github className="h-3.5 w-3.5 text-[#FF1744]" />
                <span>Code</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onSelect(project)}
                title="Open project details for configurable GitHub status"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-dashed border-[#F5F5F5]/25 px-3 font-mono text-[10px] uppercase tracking-wider text-[#F5F5F5]/70 transition-colors hover:border-[#FF1744] hover:text-[#F5F5F5] active:scale-95"
              >
                <Github className="h-3.5 w-3.5" />
                <span>Repo Soon</span>
              </button>
            )}

            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} live demo`}
                className="btn-luxe-silver inline-flex h-8 items-center gap-1 rounded-full px-3 font-mono text-[11px] uppercase tracking-wider transition-all active:scale-95"
              >
                <Globe className="h-3.5 w-3.5 text-[#FF1744]" />
                <span>Live</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onSelect(project)}
                title="Open project details for configurable live demo status"
                className="inline-flex h-8 items-center gap-1 rounded-full border border-dashed border-[#F5F5F5]/25 px-3 font-mono text-[10px] uppercase tracking-wider text-[#F5F5F5]/70 transition-colors hover:border-[#FF1744] hover:text-[#F5F5F5] active:scale-95"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Demo Soon</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function ProjectsSection() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedProject, setSelectedProject] = useState(null);

  const visibleProjects =
    activeFilter === 'all'
      ? projectsData
      : projectsData.filter((p) => p.category === activeFilter);

  return (
    <section
      id="projects"
      className="luxe-charcoal-bg relative border-t border-[#F5F5F5]/12 py-28 sm:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeader
            eyebrow="02 · Featured Projects"
            title="Intelligent systems crafted with precision."
            subtitle="Explore six flagship projects spanning computer vision, NLP, healthcare resilience, agri-intelligence, and web billing."
          />

          {/* Category Filters */}
          <RevealBlock className="mb-14 flex flex-wrap gap-3 lg:mb-20">
            {projectCategories.map((cat) => {
              const active = activeFilter === cat.id;
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setActiveFilter(cat.id)}
                  className={`rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-all ${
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

        {/* Compact Balanced 3-Column Project Grid */}
        <motion.div layout className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, idx) => (
              <TiltProjectCard
                key={project.id}
                project={project}
                idx={idx}
                onSelect={setSelectedProject}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
