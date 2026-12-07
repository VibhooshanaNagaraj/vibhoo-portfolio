import { Award, Flame, Mic, Sparkles, Terminal, Trophy } from 'lucide-react';
import { RevealBlock, SectionHeader } from '../components/MotionPrimitives';
import { achievementsData } from '../data/achievements';

const ICON_MAP = {
  'nscet-nexora': Trophy,
  'naukri-young-turks': Award,
  'nexhack-2': Sparkles,
  'nexverse-iitm': Flame,
  'leetcode-30-day': Terminal,
  'department-inauguration': Mic
};

export default function AchievementsSection() {
  return (
    <section
      id="achievements"
      className="border-t border-[#F5F5F5]/12 bg-[#191919]/50 py-28 backdrop-blur-[2px] sm:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16 xl:px-20">
        <SectionHeader
          eyebrow="05 · Honors & Achievements"
          title="Recognized across hackathons, merit assessments & leadership."
          subtitle="Milestones earned through collaborative engineering, competitive problem solving, and campus leadership."
        />

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-9">
          {achievementsData.map((item, idx) => {
            const Icon = ICON_MAP[item.id] || Award;
            const isFeatured = idx === 0 || idx === 1;

            return (
              <RevealBlock
                key={item.id}
                delay={idx * 0.06}
                className={`group flex flex-col justify-between rounded-2xl border p-8 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#FF1744]/65 hover:shadow-red-glow sm:p-9 ${
                  isFeatured
                    ? 'border-[#FF1744]/40 bg-gradient-to-br from-[#191919]/95 to-[#0A0A0A]/95 shadow-editorial'
                    : 'luxe-glass-dark'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF1744]">
                      {item.category}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5F5F5]/20 bg-[#0A0A0A] text-[#FF1744] transition-colors group-hover:bg-[#FF1744] group-hover:text-[#F5F5F5]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-2xl font-semibold leading-snug text-[#F5F5F5]">
                    {item.title}
                  </h3>

                  <p className="mt-2 font-mono text-xs text-[#FF1744]">
                    {item.highlight}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-[#F5F5F5]/72">
                    {item.description}
                  </p>
                </div>

                {(item.team || item.project) && (
                  <div className="mt-6 border-t border-[#F5F5F5]/15 pt-4 text-xs text-[#F5F5F5]/70">
                    {item.team && (
                      <p>
                        <span className="font-mono uppercase tracking-wider text-[#F5F5F5]">
                          Team / Org:{' '}
                        </span>
                        {item.team}
                      </p>
                    )}
                    {item.project && (
                      <p className="mt-1">
                        <span className="font-mono uppercase tracking-wider text-[#F5F5F5]">
                          Focus:{' '}
                        </span>
                        {item.project}
                      </p>
                    )}
                  </div>
                )}
              </RevealBlock>
            );
          })}
        </div>
      </div>
    </section>
  );
}
