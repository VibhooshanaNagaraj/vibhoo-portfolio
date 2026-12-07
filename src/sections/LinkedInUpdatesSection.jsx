import { useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Linkedin,
  Radio
} from 'lucide-react';
import { motion } from 'framer-motion';
import { RevealBlock, SectionHeader } from '../components/MotionPrimitives';
import { siteConfig } from '../data/siteConfig';
import { usePortfolioSync } from '../hooks/usePortfolioSync';
import { formatDateShort, formatDateTime } from '../services/portfolioSyncService';

export default function LinkedInUpdatesSection() {
  const { data, loading } = usePortfolioSync();
  const [activeCategory, setActiveCategory] = useState('All');

  const linkedin = data?.linkedin || null;
  const allUpdates = Array.isArray(linkedin?.updates) ? linkedin.updates : [];
  const profileUrl = linkedin?.profileUrl || siteConfig.socials.linkedin;

  const categories = [
    'All',
    ...Array.from(new Set(allUpdates.map((u) => u.category).filter(Boolean)))
  ];

  const visibleUpdates =
    activeCategory === 'All'
      ? allUpdates
      : allUpdates.filter((u) => u.category === activeCategory);

  return (
    <section
      id="linkedin-updates"
      className="border-t border-[#F5F5F5]/12 bg-[#0A0A0A]/45 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            eyebrow="Professional Activity · LinkedIn"
            title="Latest LinkedIn Updates."
            subtitle="Recent technical posts, internship milestones, hackathon honors, and verified certifications."
          />

          <RevealBlock className="mb-14 flex flex-wrap items-center gap-3 lg:mb-20">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F5F5F5]/15 bg-[#191919]/85 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F5F5]/75">
              <Radio
                className={`h-3 w-3 ${
                  linkedin?.apiConnected ? 'text-[#FF1744]' : 'text-[#F5F5F5]/65'
                }`}
              />
              {linkedin?.apiConnected
                ? `Live LinkedIn API · ${formatDateTime(linkedin.lastUpdated)}`
                : `API Auth Required · Structured Fallback · ${formatDateTime(linkedin?.lastUpdated)}`}
            </span>

            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-luxe-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-all"
            >
              <Linkedin className="h-3.5 w-3.5" />
              <span>View LinkedIn Profile</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </RevealBlock>
        </div>

        {!linkedin?.apiConnected && (
          <p className="mb-8 rounded-xl border border-[#F5F5F5]/12 bg-[#191919]/60 px-4 py-2.5 font-mono text-[11px] text-[#F5F5F5]/70">
            <span className="text-[#FF1744]">LinkedIn Sync Notice:</span> Automatic LinkedIn post
            synchronization requires official LinkedIn REST API authorization. Displaying verified
            structured career updates below.
          </p>
        )}

        {/* Category Filter Strip */}
        {categories.length > 2 && (
          <RevealBlock className="mb-8 flex flex-wrap gap-2.5">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-all ${
                    isActive ? 'btn-luxe-primary' : 'btn-luxe-silver'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </RevealBlock>
        )}

        {loading && allUpdates.length === 0 ? (
          <div className="rounded-2xl border border-[#F5F5F5]/15 bg-[#191919]/70 py-12 text-center font-mono text-xs uppercase tracking-[0.2em] text-[#F5F5F5]/70">
            Loading LinkedIn updates...
          </div>
        ) : visibleUpdates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#F5F5F5]/20 bg-[#191919]/60 p-10 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#F5F5F5]/70">
              No LinkedIn updates match this filter yet.
            </p>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#FF1744] underline"
            >
              <span>Visit LinkedIn Profile</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleUpdates.map((item, idx) => (
              <RevealBlock key={item.id || idx} delay={idx * 0.05}>
                <motion.article
                  whileHover={{ y: -4 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="luxe-glass-dark group flex h-full flex-col justify-between rounded-2xl p-6 transition-all duration-300 hover:border-[#FF1744]/55 hover:shadow-red-glow"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full border border-[#FF1744]/40 bg-[#0A0A0A] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#FF1744]">
                        {item.category}
                      </span>
                      {item.date && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#F5F5F5]/60">
                          <Calendar className="h-3 w-3 text-[#FF1744]" />
                          {formatDateShort(item.date)}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3.5 font-serif text-xl font-semibold leading-snug text-[#F5F5F5] transition-colors group-hover:text-[#FF1744]">
                      {item.title}
                    </h3>

                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#F5F5F5]/75">
                      {item.summary}
                    </p>

                    {item.embedUrl ? (
                      <div className="mt-4 overflow-hidden rounded-xl border border-[#F5F5F5]/15 bg-[#0A0A0A]">
                        <iframe
                          src={item.embedUrl}
                          title={item.title}
                          loading="lazy"
                          className="h-56 w-full border-0"
                        />
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-5 border-t border-[#F5F5F5]/12 pt-4">
                    {Array.isArray(item.tags) && item.tags.length > 0 && (
                      <div className="mb-3.5 flex flex-wrap gap-1.5">
                        {item.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-[#F5F5F5]/12 bg-[#0A0A0A]/80 px-2.5 py-0.5 font-mono text-[10px] text-[#F5F5F5]/75"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <a
                      href={item.postUrl || profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F5F5F5] transition-colors hover:text-[#FF1744]"
                    >
                      <span>View on LinkedIn</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#FF1744]" />
                    </a>
                  </div>
                </motion.article>
              </RevealBlock>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

