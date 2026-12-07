import { CheckCircle2, GraduationCap, MapPin } from 'lucide-react';
import { RevealBlock, SectionHeader } from '../components/MotionPrimitives';
import { educationData } from '../data/education';

export default function EducationSection() {
  return (
    <section
      id="education"
      className="border-t border-[#F5F5F5]/12 bg-sec-light-bg py-28 backdrop-blur-[2px] transition-colors duration-300 sm:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16 xl:px-20">
        <SectionHeader
          eyebrow="07 · Academic Foundation"
          title="Undergraduate study in AI & Machine Learning."
          subtitle="Structured engineering study paired with campus leadership and applied hackathon execution."
        />

        <div className="space-y-6">
          {educationData.map((edu, idx) => (
            <RevealBlock
              key={edu.id}
              delay={idx * 0.08}
              className="luxe-glass-light rounded-2xl p-8 shadow-subtle transition-all duration-300 hover:border-[#FF1744]/55 hover:shadow-red-glow sm:p-12"
            >
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-4 lg:border-r lg:border-[#F5F5F5]/15 lg:pr-8">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#FF1744]/40 bg-[#191919] px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF1744]">
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>{edu.status}</span>
                  </div>
                  <p className="mt-4 font-mono text-sm text-[#F5F5F5]">{edu.period}</p>
                  <p className="mt-2 font-mono text-xs text-[#FF1744]">{edu.grade}</p>
                  <p className="mt-4 flex items-center gap-1.5 text-xs text-[#F5F5F5]/70">
                    <MapPin className="h-3.5 w-3.5 text-[#FF1744]" />
                    <span>{edu.location}</span>
                  </p>
                </div>

                <div className="lg:col-span-8">
                  <h3 className="font-serif text-3xl font-semibold text-[#F5F5F5] sm:text-4xl">
                    {edu.degree}
                  </h3>
                  <p className="mt-2 font-display text-lg font-medium text-[#FF1744]">
                    {edu.institution}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-[#F5F5F5]/15 pt-6">
                    {edu.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-3 text-sm text-[#F5F5F5]/75 sm:text-base">
                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#FF1744]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
