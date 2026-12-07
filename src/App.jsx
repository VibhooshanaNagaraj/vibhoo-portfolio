import { lazy, Suspense, useCallback, useMemo } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AmbientBackground from './components/AmbientBackground';
import BackToTop from './components/BackToTop';
import FireCursor from './components/FireCursor';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import PageLoader from './components/PageLoader';
import { useActiveSection } from './hooks/useActiveSection';
import HeroSection from './sections/HeroSection';

// Lazy-load below-the-fold sections for optimal initial load performance
const AboutSection = lazy(() => import('./sections/AboutSection'));
const ProjectsSection = lazy(() => import('./sections/ProjectsSection'));
const SkillsSection = lazy(() => import('./sections/SkillsSection'));
const ExperienceSection = lazy(() => import('./sections/ExperienceSection'));
const AchievementsSection = lazy(() => import('./sections/AchievementsSection'));
const CertificatesSection = lazy(() => import('./sections/CertificatesSection'));
const EducationSection = lazy(() => import('./sections/EducationSection'));
const ProfilesSection = lazy(() => import('./sections/ProfilesSection'));
const LinkedInUpdatesSection = lazy(() => import('./sections/LinkedInUpdatesSection'));
const ContactSection = lazy(() => import('./sections/ContactSection'));

function SectionFallback() {
  return (
    <div className="border-t border-[#F5F5F5]/15 bg-[#0A0A0A] py-24 text-center font-mono text-xs uppercase tracking-[0.22em] text-[#F5F5F5]/70">
      Loading section...
    </div>
  );
}

function PortfolioHome() {
  const sectionIds = useMemo(
    () => [
      'hero',
      'about',
      'projects',
      'skills',
      'experience',
      'achievements',
      'certificates',
      'education',
      'profiles',
      'linkedin-updates',
      'contact'
    ],
    []
  );

  const activeSection = useActiveSection(sectionIds);

  const handleNavigate = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0A0A0A] text-[#F5F5F5]">
      <PageLoader />
      <AmbientBackground />
      <FireCursor />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[#FF1744] focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-widest focus:text-[#F5F5F5]"
      >
        Skip to content
      </a>

      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      <main id="main-content" className="relative z-[2]">
        <HeroSection />

        <Suspense fallback={<SectionFallback />}>
          <AboutSection />
          <ProjectsSection />
          <SkillsSection />
          <ExperienceSection />
          <AchievementsSection />
          <CertificatesSection />
          <EducationSection />
          <ProfilesSection />
          <LinkedInUpdatesSection />
          <ContactSection />
        </Suspense>
      </main>

      <div className="relative z-[2]">
        <Footer />
      </div>
      <BackToTop />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PortfolioHome />} />
          <Route path="*" element={<PortfolioHome />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
