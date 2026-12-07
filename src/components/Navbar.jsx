import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';

const NAV_ITEMS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' }
];

const SECTION_TO_NAV = {
  hero: 'hero',
  about: 'about',
  projects: 'projects',
  skills: 'skills',
  experience: 'experience',
  achievements: 'achievements',
  certificates: 'achievements',
  education: 'achievements',
  profiles: 'achievements',
  'linkedin-updates': 'achievements',
  contact: 'contact'
};

export default function Navbar({ activeSection, onNavigate }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  const resolvedNavId = SECTION_TO_NAV[activeSection] || 'hero';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleLinkClick = (id) => {
    setMobileOpen(false);
    if (onNavigate) {
      onNavigate(id);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#F5F5F5]/15 bg-[#0A0A0A]/85 shadow-subtle backdrop-blur-xl'
            : 'bg-[#0A0A0A]/45 backdrop-blur-md'
        }`}
      >
        {/* Top Electric Red Scroll Progress */}
        <motion.div
          aria-hidden="true"
          style={reduced ? undefined : { scaleX }}
          className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-[#FF1744] via-[#FF1744] to-[#F5F5F5] ${
            reduced ? 'hidden' : ''
          }`}
        />

        <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between px-6 py-4 sm:h-24 sm:px-10 lg:px-16 xl:px-20">
          {/* Brand Logo */}
          <motion.a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('hero');
            }}
            whileHover={reduced ? undefined : { y: -1 }}
            whileTap={reduced ? undefined : { scale: 0.97 }}
            aria-label="VIBHOOSHANA — Back to top"
            className="group flex items-baseline gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1744]"
          >
            <span className="font-serif text-xl font-semibold tracking-[0.12em] text-[#F5F5F5] transition-colors group-hover:text-[#F5F5F5] sm:text-2xl">
              {siteConfig.brandName}
            </span>
          </motion.a>

          {/* Sticky Glassmorphic Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 rounded-full border border-[#F5F5F5]/15 bg-[#191919]/85 px-2 py-1.5 backdrop-blur-xl lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = resolvedNavId === item.id;
              return (
                <motion.a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  whileHover={reduced ? undefined : { y: -1 }}
                  whileTap={reduced ? undefined : { scale: 0.96 }}
                  className={`relative rounded-full px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors xl:px-4 ${
                    isActive ? 'text-[#F5F5F5]' : 'text-[#F5F5F5]/70 hover:text-[#F5F5F5]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[#FF1744] shadow-[0_0_20px_rgba(255,23,68,0.5)]"
                    />
                  )}
                  {item.label}
                </motion.a>
              );
            })}
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex items-center lg:hidden">
            <motion.button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              whileTap={reduced ? undefined : { scale: 0.94 }}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F5F5F5]/20 bg-[#191919]/90 text-[#F5F5F5] backdrop-blur-md transition-colors hover:border-[#FF1744]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </motion.button>
          </div>
        </div>
      </header>

      {/* Mobile Animated Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-2xl lg:hidden"
          >
            <motion.nav
              aria-label="Mobile navigation"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 12, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full flex-col justify-between px-6 pb-10 pt-24"
            >
              <div className="space-y-1">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = resolvedNavId === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleLinkClick(item.id);
                      }}
                      className={`flex items-baseline justify-between border-b border-[#F5F5F5]/15 py-3.5 transition-colors ${
                        isActive ? 'text-[#FF1744]' : 'text-[#F5F5F5]/75 hover:text-[#F5F5F5]'
                      }`}
                    >
                      <span className="font-serif text-3xl font-medium">{item.label}</span>
                      <span className="font-mono text-xs text-[#FF1744]">
                        0{idx + 1}
                      </span>
                    </a>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-[#F5F5F5]/15 bg-[#191919]/90 p-4 text-xs text-[#F5F5F5]/75">
                <p className="font-mono uppercase tracking-[0.2em] text-[#FF1744]">
                  {siteConfig.fullName}
                </p>
                <p className="mt-1 text-[#F5F5F5]">{siteConfig.role}</p>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
