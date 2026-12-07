import { ArrowUp, Code2, Github, Linkedin, Mail } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#F5F5F5]/15 bg-[#0A0A0A]/80 py-16 backdrop-blur-sm sm:py-20">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-md">
            <p className="font-serif text-3xl font-semibold tracking-[0.12em] text-[#F5F5F5]">
              {siteConfig.brandName}
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-[#F5F5F5]/70">
              {siteConfig.fullName} — Aspiring AI &amp; Machine Learning Engineer crafting
              thoughtful computer vision, NLP, and digital experiences.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {[
              { href: siteConfig.socials.github, label: 'GitHub', icon: Github, ext: true },
              { href: siteConfig.socials.linkedin, label: 'LinkedIn', icon: Linkedin, ext: true },
              { href: siteConfig.socials.leetcode, label: 'LeetCode', icon: Code2, ext: true },
              { href: siteConfig.socials.email, label: 'Email', icon: Mail, ext: false }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.ext ? '_blank' : undefined}
                  rel={item.ext ? 'noopener noreferrer' : undefined}
                  aria-label={item.label}
                  className="btn-luxe-silver flex h-10 w-10 items-center justify-center rounded-full text-[#F5F5F5] transition-all hover:-translate-y-0.5 hover:text-[#FF1744]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="btn-luxe-primary ml-2 inline-flex h-10 items-center gap-2 rounded-full px-4 font-mono text-[11px] uppercase tracking-[0.18em] transition-all"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[#F5F5F5]/15 pt-6 text-xs text-[#F5F5F5]/65 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {siteConfig.fullName}. All rights reserved.</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF1744]">
            AI &amp; Machine Learning Portfolio
          </p>
        </div>
      </div>
    </footer>
  );
}
