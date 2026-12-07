import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Code2,
  Download,
  Github,
  Linkedin,
  Mail,
  Sparkles
} from 'lucide-react';
import { MagneticWrap } from '../components/MagneticWrap';
import RoleTypewriter from '../components/RoleTypewriter';
import { siteConfig } from '../data/siteConfig';

const EASE = [0.22, 1, 0.36, 1];

export default function HeroSection() {
  const reduced = useReducedMotion();

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="luxe-charcoal-bg relative overflow-hidden pb-28 pt-32 sm:pb-36 sm:pt-44 lg:flex lg:min-h-screen lg:items-center lg:pb-32 lg:pt-40"
    >
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-16 xl:px-20">
        {/* Editorial Masthead Bar */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.65, ease: EASE }}
          className="mb-14 flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F5F5]/15 pb-5 sm:mb-16"
        >
          <div className="inline-flex min-h-[36px] items-center gap-3 rounded-full border border-[#FF1744]/35 bg-[#191919]/85 px-4 py-1.5 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FF1744]" />
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#F5F5F5]/90">
              <RoleTypewriter />
            </span>
          </div>
          <div className="flex items-center gap-8 font-mono text-xs uppercase tracking-[0.2em] text-[#F5F5F5]/70">
            <span>{siteConfig.location}</span>
            <span className="hidden text-[#FF1744] sm:inline">AI · ML · Vision</span>
          </div>
        </motion.div>

        {/* Spacious Editorial Hero Grid */}
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
          {/* Left Column */}
          <div className="order-2 lg:order-1 lg:col-span-7">
            <motion.p
              initial={reduced ? false : { opacity: 0, y: 12, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
              className="mb-4 font-mono text-xs uppercase tracking-[0.28em] text-[#FF1744]"
            >
              {siteConfig.brandName} · {siteConfig.role}
            </motion.p>

            {/* Large Scale Display Name */}
            <h1 className="font-serif text-5xl font-semibold leading-[1.0] tracking-tight text-[#F5F5F5] drop-shadow-[0_14px_32px_rgba(0,0,0,0.85)] sm:text-7xl xl:text-[5.25rem]">
              <motion.span
                className="block bg-gradient-to-r from-[#F5F5F5] via-[#F5F5F5] to-[#FF1744] bg-clip-text text-transparent"
                initial={reduced ? false : { y: 26, opacity: 0, filter: 'blur(8px)' }}
                animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.8, delay: 0.14, ease: EASE }}
              >
                {siteConfig.fullName}
              </motion.span>
            </h1>

            {/* Editorial Tagline */}
            <motion.p
              initial={reduced ? false : { opacity: 0, y: 16, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.7, delay: 0.28, ease: EASE }}
              className="mt-6 font-display text-2xl font-medium leading-snug text-[#F5F5F5]/95 sm:text-3xl"
            >
              {siteConfig.headline}
            </motion.p>

            {/* Professional Introduction */}
            <motion.p
              initial={reduced ? false : { opacity: 0, y: 16, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.65, delay: 0.4, ease: EASE }}
              className="mt-7 max-w-2xl text-lg leading-[1.8] text-[#F5F5F5]/72 sm:text-xl"
            >
              {siteConfig.intro}
            </motion.p>

            {/* Spacious CTA Row */}
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.5, ease: EASE }}
              className="mt-11 flex flex-wrap items-center gap-4 sm:gap-5"
            >
              <MagneticWrap>
                <button
                  type="button"
                  onClick={() => scrollTo('projects')}
                  className="btn-luxe-primary group relative inline-flex items-center gap-3 overflow-hidden rounded-full px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-300"
                >
                  <span>Explore Projects</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
              </MagneticWrap>

              <MagneticWrap>
                <button
                  type="button"
                  onClick={() => scrollTo('contact')}
                  className="btn-luxe-silver inline-flex items-center gap-3 rounded-full px-7 py-4 text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-300"
                >
                  <Mail className="h-4 w-4 text-[#FF1744]" />
                  <span>Contact Me</span>
                </button>
              </MagneticWrap>

              <MagneticWrap strength={0.18}>
                <a
                  href={siteConfig.resumePath}
                  download={siteConfig.resumeDownloadName}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-4 text-xs font-medium uppercase tracking-[0.2em] text-[#F5F5F5]/80 underline decoration-[#FF1744]/70 underline-offset-8 transition-colors hover:text-[#F5F5F5]"
                >
                  <Download className="h-4 w-4 text-[#FF1744]" />
                  <span>Download Resume</span>
                </a>
              </MagneticWrap>
            </motion.div>

            {/* Social Links & Scroll Cue */}
            <motion.div
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.62 }}
              className="mt-14 flex flex-wrap items-center justify-between gap-6 border-t border-[#F5F5F5]/15 pt-8"
            >
              <div className="flex items-center gap-3.5">
                <span className="mr-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#F5F5F5]/65">
                  Connect
                </span>
                {[
                  {
                    href: siteConfig.socials.github,
                    label: 'GitHub Profile',
                    title: 'GitHub',
                    icon: Github,
                    external: true
                  },
                  {
                    href: siteConfig.socials.linkedin,
                    label: 'LinkedIn Profile',
                    title: 'LinkedIn',
                    icon: Linkedin,
                    external: true
                  },
                  {
                    href: siteConfig.socials.leetcode,
                    label: 'LeetCode Profile',
                    title: 'LeetCode',
                    icon: Code2,
                    external: true
                  },
                  {
                    href: siteConfig.socials.email,
                    label: 'Email Vibhooshana Nagaraj',
                    title: siteConfig.email,
                    icon: Mail,
                    external: false
                  }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <MagneticWrap key={item.title} strength={0.2}>
                      <a
                        href={item.href}
                        target={item.external ? '_blank' : undefined}
                        rel={item.external ? 'noopener noreferrer' : undefined}
                        aria-label={item.label}
                        title={item.title}
                        className="btn-luxe-silver flex h-11 w-11 items-center justify-center rounded-full text-[#F5F5F5] transition-all hover:text-[#FF1744]"
                      >
                        <Icon className="h-4 w-4" />
                      </a>
                    </MagneticWrap>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => scrollTo('about')}
                aria-label="Scroll to About section"
                className="group inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.22em] text-[#F5F5F5]/75 transition-colors hover:text-[#F5F5F5]"
              >
                <span>Scroll</span>
                <motion.span
                  animate={reduced ? undefined : { y: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                >
                  <ArrowDown className="h-4 w-4 text-[#FF1744]" />
                </motion.span>
              </button>
            </motion.div>
          </div>

          {/* Right Column: Static Perfectly Circular Portrait (Unchanged, Zero 3D Effects) */}
          <div className="order-1 flex justify-center lg:order-2 lg:col-span-5 lg:justify-end">
            <div className="relative flex flex-col items-center">
              <div
                className="relative aspect-square w-64 overflow-hidden rounded-full border-2 border-[#FF1744]/75 bg-[#191919] shadow-[0_0_45px_rgba(255,23,68,0.22)] sm:w-80 lg:w-[390px]"
                style={{ borderRadius: '50%' }}
              >
                <img
                  src={siteConfig.profileImage}
                  alt={`${siteConfig.fullName} — ${siteConfig.role}`}
                  decoding="async"
                  className="h-full w-full object-cover"
                  style={{
                    objectFit: 'cover',
                    objectPosition: '50% 54.3%',
                    transform: 'scale(1.5)'
                  }}
                />
              </div>

              <p className="relative mt-6 text-center font-mono text-xs uppercase tracking-[0.22em] text-[#F5F5F5]/75">
                {siteConfig.educationShort}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
