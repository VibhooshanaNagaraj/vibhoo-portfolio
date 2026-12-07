import { Award, Briefcase, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { RevealBlock, SectionHeader } from '../components/MotionPrimitives';
import { internshipsData } from '../data/experience';

export default function ExperienceSection() {
  return (
    <section
      id="experience"
      className="luxe-charcoal-bg border-t border-[#F5F5F5]/12 py-28 sm:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16 xl:px-20">
        <SectionHeader
          eyebrow="04 · Experience & Internships"
          title="Applied experience across ML, AI & web engineering."
          subtitle="An honest chronology distinguishing completed offline and remote internships from selected program tracks."
        />

        <div className="relative space-y-8 before:absolute before:bottom-4 before:left-5 before:top-4 before:hidden before:w-px before:bg-gradient-to-b before:from-[#FF1744]/80 before:via-[#F5F5F5]/25 before:to-transparent md:before:block">
          {internshipsData.map((item, idx) => {
            const isCompleted = item.statusTone === 'completed';
            return (
              <RevealBlock
                key={item.id}
                delay={idx * 0.08}
                className="relative md:pl-14"
              >
                {/* Timeline Node */}
                <span
                  aria-hidden="true"
                  className={`absolute left-[13px] top-8 hidden h-3.5 w-3.5 rounded-full border-2 md:block ${
                    isCompleted
                      ? 'border-[#F5F5F5] bg-[#FF1744] shadow-[0_0_16px_#FF1744]'
                      : 'border-[#FF1744]/60 bg-[#0A0A0A]'
                  }`}
                />

                <div className="luxe-glass-dark rounded-2xl p-8 transition-all duration-300 hover:border-[#FF1744]/60 hover:shadow-red-glow sm:p-10">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] ${
                            isCompleted
                              ? 'border-[#FF1744]/50 bg-[#FF1744]/20 text-[#F5F5F5]'
                              : 'border-[#F5F5F5]/20 bg-[#0A0A0A]/80 text-[#F5F5F5]/75'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-3 w-3 text-[#FF1744]" />
                          ) : (
                            <Clock className="h-3 w-3 text-[#FF1744]" />
                          )}
                          {item.status}
                        </span>
                        <span className="font-mono text-xs text-[#F5F5F5]/65">{item.mode}</span>
                      </div>

                      <h3 className="mt-4 font-serif text-3xl font-semibold text-[#F5F5F5]">
                        {item.organization}
                      </h3>
                      <p className="mt-1 flex items-center gap-2 text-sm font-medium text-[#FF1744]">
                        <Briefcase className="h-3.5 w-3.5 text-[#FF1744]" />
                        <span>{item.role}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-full border border-[#F5F5F5]/20 bg-[#0A0A0A]/80 px-4 py-2 font-mono text-xs text-[#F5F5F5]/80">
                      <Calendar className="h-3.5 w-3.5 text-[#FF1744]" />
                      <span>{item.duration}</span>
                    </div>
                  </div>

                  <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#F5F5F5]/75 sm:text-base">
                    {item.description}
                  </p>

                  {item.certificateAvailable && (
                    <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#F5F5F5]/20 bg-[#0A0A0A]/80 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F5F5F5]/90">
                      <Award className="h-3.5 w-3.5 text-[#FF1744]" />
                      <span>Completion Certificate Issued</span>
                    </div>
                  )}
                </div>
              </RevealBlock>
            );
          })}
        </div>
      </div>
    </section>
  );
}
