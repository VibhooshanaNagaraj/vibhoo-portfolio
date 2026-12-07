import { BrainCircuit, Compass, Eye, GraduationCap, Layers, Sparkles } from 'lucide-react';
import { RevealBlock, SectionHeader } from '../components/MotionPrimitives';
import { siteConfig } from '../data/siteConfig';

const FOCUS_PILLARS = [
  {
    icon: BrainCircuit,
    title: 'Artificial Intelligence & ML',
    detail:
      'Building supervised classification models, clean data preprocessing pipelines, and reliable predictive systems grounded in real-world needs.'
  },
  {
    icon: Eye,
    title: 'Deep Learning & Vision',
    detail:
      'Developing automated visual inspection pipelines with YOLOv8 and OpenCV—bridging neural inference with industrial quality assurance.'
  },
  {
    icon: Sparkles,
    title: 'NLP & Web Engineering',
    detail:
      'Combining speech-to-text, NLP classification, Python/Flask, and modern React interfaces so intelligent tools stay intuitive.'
  },
  {
    icon: Compass,
    title: 'Career Goals',
    detail:
      'Growing from applied academic AI projects and hackathons into engineering dependable, human-centered intelligent software at scale.'
  }
];

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative border-t border-[#F5F5F5]/12 bg-sec-light-bg py-28 backdrop-blur-[2px] transition-colors duration-300 sm:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16 xl:px-20">
        <SectionHeader
          eyebrow="01 · About Me"
          title="Analytical rigor paired with thoughtful software craft."
          subtitle="Aspiring AI & Machine Learning Developer focused on computer vision, natural language processing, and refined web engineering."
        />

        <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
          {/* Editorial Narrative & Education */}
          <RevealBlock className="lg:col-span-5">
            <div className="space-y-6 text-lg leading-[1.8] text-[#F5F5F5]/75">
              <p className="font-medium text-[#F5F5F5]">
                I am <span className="font-serif text-3xl italic text-[#FF1744]">{siteConfig.fullName}</span>, an
                undergraduate pursuing{' '}
                <span className="underline decoration-[#FF1744]/80 underline-offset-4">
                  {siteConfig.educationShort}
                </span>{' '}
                at {siteConfig.institution}.
              </p>
              <p>
                My technical interests center on Artificial Intelligence, Machine Learning, Deep
                Learning, and Computer Vision—understanding how raw visual and textual signals
                transform into dependable, interpretable software decisions.
              </p>
              <p>
                Alongside model development, I enjoy full-stack web engineering and daily algorithmic
                problem solving—turning ideas like YOLOv8 textile defect inspection, offline-first
                healthcare triage, and multilingual learning into accessible digital systems.
              </p>
            </div>

            {/* Education Highlight Card */}
            <div className="mt-10 rounded-2xl border border-[#FF1744]/30 bg-[#0A0A0A]/85 p-8 text-[#F5F5F5] shadow-editorial">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#FF1744]">
                  <GraduationCap className="h-4 w-4" />
                  <span>Education</span>
                </div>
                <span className="font-mono text-xs text-[#F5F5F5]/70">2024 – 2028</span>
              </div>
              <p className="mt-4 font-serif text-3xl font-semibold text-[#F5F5F5]">
                {siteConfig.educationShort}
              </p>
              <p className="mt-2 text-base text-[#F5F5F5]/75">{siteConfig.institution}</p>
              <div className="mt-5 flex items-center gap-2.5 border-t border-[#F5F5F5]/15 pt-4 font-mono text-xs text-[#FF1744]">
                <Layers className="h-4 w-4" />
                <span>CGPA: 7.9 / 10 (Up to 4th Semester)</span>
              </div>
            </div>
          </RevealBlock>

          {/* Four Editorial Pillar Cards */}
          <div className="grid gap-7 sm:grid-cols-2 lg:col-span-7">
            {FOCUS_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <RevealBlock
                  key={item.title}
                  delay={idx * 0.08}
                  className="luxe-glass-light group rounded-2xl p-8 shadow-subtle transition-all duration-300 hover:-translate-y-1 hover:border-[#FF1744]/60 hover:shadow-red-glow sm:p-9"
                >
                  <div className="mb-6 flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#FF1744]/35 bg-[#191919] text-[#FF1744] transition-colors group-hover:bg-[#FF1744] group-hover:text-[#F5F5F5]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs text-[#F5F5F5]/55">0{idx + 1}</span>
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#F5F5F5] sm:text-[1.7rem]">
                    {item.title}
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-[#F5F5F5]/72">
                    {item.detail}
                  </p>
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
