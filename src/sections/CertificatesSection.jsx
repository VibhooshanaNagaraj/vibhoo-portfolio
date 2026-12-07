import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Award, Building2, Calendar, ShieldCheck } from 'lucide-react';
import { RevealBlock, SectionHeader } from '../components/MotionPrimitives';
import { certificateCategories, certificatesData } from '../data/certificates';

export default function CertificatesSection() {
  const [activeCategory, setActiveCategory] = useState('all');
  const reduced = useReducedMotion();

  const filtered =
    activeCategory === 'all'
      ? certificatesData
      : certificatesData.filter((c) => c.category === activeCategory);

  return (
    <section
      id="certificates"
      className="border-t border-[#F5F5F5]/12 bg-sec-light-bg py-28 backdrop-blur-[2px] transition-colors duration-300 sm:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeader
            eyebrow="06 · Certifications"
            title="Verified credentials & academic distinctions."
            subtitle="Authentic certifications from NPTEL, internship organizations, and technical programs."
          />

          <RevealBlock className="mb-14 flex flex-wrap gap-2.5 lg:mb-20">
            {certificateCategories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setActiveCategory(cat.id)}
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

        <motion.div layout className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-9">
          <AnimatePresence mode="popLayout">
            {filtered.map((cert, idx) => (
              <motion.article
                layout
                key={cert.id}
                initial={reduced ? false : { opacity: 0, y: 16, filter: 'blur(4px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, amount: 0.15 }}
                exit={{ opacity: 0, scale: 0.96 }}
                whileHover={reduced ? undefined : { y: -4 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.2) }}
                className="luxe-glass-light group relative flex flex-col justify-between overflow-hidden rounded-2xl p-8 shadow-subtle transition-all duration-300 hover:border-[#FF1744]/60 hover:shadow-red-glow sm:p-9"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#FF1744] via-[#FF1744] to-[#F5F5F5] transition-transform duration-500 group-hover:scale-x-100"
                />

                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full border border-[#FF1744]/35 bg-[#191919] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF1744]">
                      {cert.categoryLabel}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#F5F5F5]/15 bg-[#191919] text-[#FF1744] transition-colors group-hover:bg-[#FF1744] group-hover:text-[#F5F5F5]">
                      <Award className="h-4 w-4" />
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-2xl font-semibold leading-snug text-[#F5F5F5]">
                    {cert.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#F5F5F5]/72">
                    {cert.description}
                  </p>
                </div>

                <div className="mt-6 space-y-3 border-t border-[#F5F5F5]/15 pt-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#F5F5F5]/70">
                    <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-[#F5F5F5]">
                      <Building2 className="h-3.5 w-3.5 text-[#FF1744]" />
                      {cert.issuer}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="h-3 w-3 text-[#FF1744]" />
                      {cert.date}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 rounded-full border border-[#F5F5F5]/15 bg-[#191919] px-3.5 py-2 font-mono text-[11px] text-[#F5F5F5]">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#FF1744]" />
                    <span>{cert.score}</span>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
