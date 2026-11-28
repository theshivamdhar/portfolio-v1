import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence, MotionConfig, useReducedMotion } from 'framer-motion';
import { getLenis } from './lib/lenis';
import { PageLoader } from './components/ui/PageLoader';
import { CursorProvider } from './context/CursorContext';
import GrainOverlay from './components/layout/GrainOverlay';
import CustomCursor from './components/layout/CustomCursor';
import SmoothScroll from './components/layout/SmoothScroll';
import Navbar, { SECTIONS } from './components/layout/Navbar';
import ScrollIndicator from './components/layout/ScrollIndicator';
import Cover from './components/sections/Cover';
import DotTransition from './components/dots/DotTransition';
import Dot from './components/mascot/Dot';
import { goToSection } from './lib/navigate';
import Work from './components/sections/Work';
import About from './components/sections/About';
import CV from './components/sections/CV';
import Contact from './components/sections/Contact';

const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];

export default function App() {
  const [active, setActive] = useState('hero');
  const [progress, setProgress] = useState(0);

  // The opening plays on every load and reload
  const [showLoader, setShowLoader] = useState(true);
  const reducedMotion = useReducedMotion();
  const handleLoaderDone = useCallback(() => setShowLoader(false), []);
  // hold the page still while the opening plays, so you always arrive at the cover
  useEffect(() => {
    if (!showLoader) return;
    window.scrollTo(0, 0);
    document.documentElement.classList.add('is-loading');
    getLenis()?.stop();
    return () => {
      document.documentElement.classList.remove('is-loading');
      getLenis()?.start();
    };
  }, [showLoader]);

  // Konami easter egg
  const [konamiActive, setKonamiActive] = useState(false);
  const konamiSeq = useRef<string[]>([]);
  const konamiTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (konamiActive) return;
      konamiSeq.current = [...konamiSeq.current, e.key].slice(-KONAMI.length);
      if (konamiSeq.current.join(',') === KONAMI.join(',')) {
        setKonamiActive(true);
        konamiTimer.current = setTimeout(() => setKonamiActive(false), 3000);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (konamiTimer.current) clearTimeout(konamiTimer.current);
    };
  }, [konamiActive]);

  useEffect(() => {
    function onScroll() {
      const vh = window.innerHeight;
      const scrollY = window.scrollY;
      const docH = document.documentElement.scrollHeight - vh;
      setProgress(Math.min(1, Math.max(0, scrollY / Math.max(1, docH))));

      // Active = the last section whose top has crossed 40% of the viewport.
      // (Distance-to-centre misfires on tall sections like Work.)
      let bestId = SECTIONS[0].id;
      for (const s of SECTIONS) {
        const el = document.querySelector(`[data-section="${s.id}"]`);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= vh * 0.4) bestId = s.id;
      }
      setActive(bestId);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const activeIdx = useMemo(
    () => Math.max(0, SECTIONS.findIndex(s => s.id === active)),
    [active]
  );

  return (
    <MotionConfig reducedMotion="user">
    <CursorProvider>
      <a className="skip-link" href="#main">Skip to content</a>
      <SmoothScroll />
      <GrainOverlay />
      <CustomCursor />
      <Navbar active={active} onJump={goToSection} />
      <DotTransition />
      <Dot section={active} />
      <ScrollIndicator progress={progress} activeIdx={activeIdx} sections={SECTIONS} />

      {/* Page loader — full-viewport overlay, unmounts via AnimatePresence */}
      <AnimatePresence>
        {showLoader && (
          <motion.div
            key="page-loader"
            data-page-loader
            // the finished sheet lifts away; with reduced motion it simply fades
            exit={reducedMotion ? { opacity: 0 } : { y: '-104%' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            style={{
              position: 'fixed', inset: 0, zIndex: 10000,
              background: 'var(--paper)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <PageLoader onDone={handleLoaderDone} />
            <div className="loader-edge" aria-hidden="true" />
          </motion.div>
        )}
      </AnimatePresence>

      <main id="main">
        <Cover />
        <Work />
        <About />
        <CV />
        <Contact />
      </main>

      {/* Konami easter egg overlay — each element is a direct AnimatePresence child */}
      <AnimatePresence>
        {konamiActive && (
          <motion.div
            key="konami-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(13,11,8,0.4)', zIndex: 9998, pointerEvents: 'none' }}
          />
        )}
        {konamiActive && (
          <motion.div
            key="konami-stamp"
            className="approved-stamp"
            initial={{ x: '-50%', y: '-70%', scale: 1.4, opacity: 0, rotate: -20 }}
            animate={{ x: '-50%', y: '-50%', scale: 1, opacity: 0.88, rotate: -15 }}
            exit={{ x: '-50%', y: '-30%', scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 600, damping: 18 }}
            style={{ position: 'fixed', top: '50%', left: '50%', bottom: 'auto', right: 'auto', zIndex: 9999, pointerEvents: 'none' }}
          >
            APPROVED
            <span className="sub">IDENTITY CONFIRMED.</span>
          </motion.div>
        )}
        {konamiActive && (
          <motion.div
            key="konami-toast"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ delay: 0.12, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'fixed', top: 24, right: 24, zIndex: 9999,
              background: '#111009', color: '#F3ECDE',
              padding: '14px 20px', borderRadius: 4,
              boxShadow: '0 4px 24px rgba(0,0,0,0.45)',
              pointerEvents: 'none', lineHeight: 1.35,
            }}
          >
            <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 13, letterSpacing: '0.06em' }}>IDENTITY CONFIRMED.</div>
            <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, opacity: 0.45, marginTop: 5 }}>you found the void.</div>
          </motion.div>
        )}
      </AnimatePresence>
    </CursorProvider>
    </MotionConfig>
  );
}
