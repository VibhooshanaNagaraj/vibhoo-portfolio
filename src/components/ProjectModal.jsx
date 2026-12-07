import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Github, Globe, X } from 'lucide-react';
import ProjectPreviewGraphic from './ProjectPreviewGraphic';

export default function ProjectModal({ project, onClose }) {
  const [activeShot, setActiveShot] = useState(0);

  useEffect(() => {
    setActiveShot(0);
  }, [project]);

  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0A0A]/85 p-4 backdrop-blur-md sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#F5F5F5]/20 bg-[#0A0A0A] shadow-editorial"
          >
            {/* Header Bar */}
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#F5F5F5]/15 bg-[#0A0A0A]/95 px-6 py-4 backdrop-blur-xl sm:px-8">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-[#FF1744]">{project.index}</span>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#F5F5F5]/70">
                  {project.categoryLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F5F5]/20 bg-[#191919] text-[#F5F5F5] transition-colors hover:border-[#FF1744] hover:bg-[#FF1744]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 lg:p-10">
              {/* Interactive Screenshot / Blueprint Preview */}
              <div className="overflow-hidden rounded-2xl border border-[#F5F5F5]/15 bg-[#191919]">
                <div className="aspect-[16/9] w-full">
                  <ProjectPreviewGraphic project={project} screenshotIndex={activeShot} />
                </div>
                {project.screenshots?.length > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F5F5F5]/15 bg-[#191919] px-4 py-3">
                    <p className="text-xs text-[#F5F5F5]/75">
                      {project.screenshots[activeShot]?.caption}
                    </p>
                    <div className="flex gap-2">
                      {project.screenshots.map((shot, idx) => (
                        <button
                          key={shot.title}
                          type="button"
                          onClick={() => setActiveShot(idx)}
                          className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                            activeShot === idx
                              ? 'border-[#FF1744] bg-[#FF1744] text-[#F5F5F5]'
                              : 'border-[#F5F5F5]/20 bg-[#0A0A0A] text-[#F5F5F5]/75 hover:border-[#FF1744] hover:text-[#F5F5F5]'
                          }`}
                        >
                          View 0{idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Title & Description */}
              <div className="mt-8">
                <h2
                  id="project-modal-title"
                  className="font-serif text-3xl font-semibold text-[#F5F5F5] sm:text-4xl"
                >
                  {project.title}
                </h2>
                <p className="mt-1 font-display text-lg text-[#FF1744]">
                  {project.subtitle}
                </p>
                <p className="mt-4 text-base leading-relaxed text-[#F5F5F5]/75">
                  {project.description}
                </p>
              </div>

              {/* Problem Statement & Solution Grid */}
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-[#F5F5F5]/15 bg-[#191919]/85 p-6">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF1744]">
                    Problem Statement
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#F5F5F5]/75">
                    {project.problemStatement}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#F5F5F5]/15 bg-[#191919]/85 p-6">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF1744]">
                    Engineering Solution
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#F5F5F5]/75">
                    {project.solution}
                  </p>
                </div>
              </div>

              {/* Key Highlights */}
              {project.highlights?.length > 0 && (
                <div className="mt-8 rounded-2xl border border-[#F5F5F5]/15 bg-[#191919]/65 p-6">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF1744]">
                    Key Highlights
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {project.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm text-[#F5F5F5]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF1744]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Technologies */}
              <div className="mt-8">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F5F5F5]/70">
                  Technologies Used
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[#F5F5F5]/20 bg-[#191919] px-3.5 py-1.5 font-mono text-xs text-[#F5F5F5]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Links */}
              <div className="mt-9 flex flex-wrap items-center gap-4 border-t border-[#F5F5F5]/15 pt-6">
                {project.githubUrl ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-luxe-primary inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] transition-all"
                  >
                    <Github className="h-4 w-4" />
                    <span>View Repository</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span
                    title="Configurable in src/data/projects.js once repository URL is published"
                    className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#F5F5F5]/25 bg-[#191919] px-5 py-3 text-xs uppercase tracking-[0.16em] text-[#F5F5F5]/70"
                  >
                    <Github className="h-4 w-4 text-[#FF1744]" />
                    <span>GitHub Link Configurable</span>
                  </span>
                )}

                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-luxe-silver inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
                  >
                    <Globe className="h-4 w-4 text-[#FF1744]" />
                    <span>Live Demo</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span
                    title="Configurable in src/data/projects.js once live deployment URL is published"
                    className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#F5F5F5]/25 bg-[#191919] px-5 py-3 text-xs uppercase tracking-[0.16em] text-[#F5F5F5]/70"
                  >
                    <Globe className="h-4 w-4 text-[#FF1744]" />
                    <span>Live Demo Configurable</span>
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
