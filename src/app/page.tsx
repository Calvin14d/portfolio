'use client';

import ScrollSequence from '@/components/ui/ScrollSequence';
import MatrixRain from '@/components/ui/MatrixRain';
import Particles from '@/components/ui/Particles';
import Navbar from '@/components/layout/Navbar';
import AboutCard from '@/components/sections/AboutCard';
import Skills from '@/components/sections/Skills';
import Projects from '@/components/sections/Projects';
import Certificates from '@/components/sections/Certificates';
import Contact from '@/components/sections/Contact';
import Reveal from '@/components/ui/Reveal';
import Magnetic from '@/components/ui/Magnetic';
import BootLoader from '@/components/ui/BootLoader';
import { useEffect, useMemo, useRef, useState } from 'react';
import Typed from 'typed.js';
import { useTheme } from 'next-themes';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from 'framer-motion';
import { useContent } from '@/lib/content';
import { triggerRipple } from '@/lib/ripple';
import { EASE_OUT_EXPO } from '@/lib/motion';
import { isPageScrolling, subscribeScrollActivity } from '@/lib/scrollActivity';

const isProd = process.env.NODE_ENV === 'production';
const base = isProd ? '/portfolio' : '';

// Generate the 51 image paths for Dark Mode
const darkFrameCount = 51;
const darkImages = Array.from({ length: darkFrameCount }, (_, i) => {
  const index = i + 1;
  const id = index.toString().padStart(3, '0');
  return `${base}/dark_animated_laptop/ezgif-frame-${id}.jpg`;
});

// Generate the 51 image paths for Light Mode
const lightFrameCount = 51;
const lightImages = Array.from({ length: lightFrameCount }, (_, i) => {
  const index = i + 1;
  const id = index.toString().padStart(3, '0');
  return `${base}/light_animated_laptop/ezgif-frame-${id}.jpg`;
});

// Hero entrance choreography
const heroContainer: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const heroItem: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT_EXPO } },
};

const heroName: Variants = {
  hidden: { opacity: 0, y: 26, filter: 'blur(10px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE_OUT_EXPO } },
};

const heroPhoto: Variants = {
  hidden: { opacity: 0, scale: 0.85, rotate: -3 },
  show: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { type: 'spring', stiffness: 170, damping: 20 },
  },
};

const socialRow: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
};

const socialItem: Variants = {
  hidden: { opacity: 0, scale: 0.5, y: 12 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 320, damping: 18 },
  },
};

export default function Home() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [booted, setBooted] = useState(false);
  const [heroActive, setHeroActive] = useState(true);
  const el = useRef(null);
  const heroRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { site } = useContent();
  const { hero, headings } = site;
  const heroReveal = reduceMotion || booted ? 'show' : 'hidden';

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- detect mounted state for theme-dependent frames
    setMounted(true);
  }, []);

  // Choose images based on theme (default to dark if not mounted or undefined)
  const currentImages = (mounted && resolvedTheme === 'light') ? lightImages : darkImages;

  const rolesKey = useMemo(() => hero.roles.join('\n'), [hero.roles]);
  const isExternalResume = /^https?:\/\//i.test(hero.resumeUrl);

  // Subtle hero parallax as the visitor scrolls toward Skills.
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroY = useTransform(heroScroll, [0, 1], [0, 110]);
  const heroOpacity = useTransform(heroScroll, [0, 0.8], [1, 0]);

  // Pause hero-only CSS animations (border morph, glow pulse, name shimmer)
  // while the hero is scrolled out of view.
  useEffect(() => {
    const section = heroRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroActive(entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = el.current as HTMLSpanElement | null;
    if (!booted || !node) return;
    const roles = rolesKey ? rolesKey.split('\n') : [];
    if (roles.length === 0) return;

    if (reduceMotion) {
      node.textContent = roles[0];
      return;
    }

    let typed: Typed | null = null;
    let inView = false;
    let scrolling = isPageScrolling();
    const section = heroRef.current;

    const createTyped = () => {
      typed = new Typed(node, {
        strings: roles,
        typeSpeed: 80,
        backSpeed: 80,
        backDelay: 1200,
        loop: true,
        contentType: 'text',
      });
    };

    // Only type while the hero is on screen AND the page is not scrolling.
    const sync = () => {
      const shouldRun = inView && !scrolling;
      if (shouldRun) {
        if (!typed) createTyped();
        else typed.start();
      } else if (typed) {
        typed.stop();
      }
    };

    let observer: IntersectionObserver | null = null;
    if (!section || typeof IntersectionObserver === 'undefined') {
      inView = true;
    } else {
      observer = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          sync();
        },
        { threshold: 0.05 },
      );
      observer.observe(section);
    }

    const unsubscribeScroll = subscribeScrollActivity((next) => {
      scrolling = next;
      sync();
    });

    sync();

    return () => {
      unsubscribeScroll();
      observer?.disconnect();
      typed?.destroy();
    };
  }, [rolesKey, booted, reduceMotion]);

  return (
    <main className="relative min-h-screen font-sans antialiased overflow-x-hidden bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">

      {/* Terminal boot screen */}
      <BootLoader onComplete={() => setBooted(true)} />

      {/* Visual Background Layers */}
      <div className="fixed inset-0 z-0 opacity-40">
        <ScrollSequence images={currentImages} />
      </div>

      <div className="fixed inset-0 z-[5]">
        <Particles />
      </div>

      <div className="fixed inset-0 z-[10] opacity-20 pointer-events-none">
        <MatrixRain />
      </div>

      {/* Navigation */}
      <Navbar />

      {/* Content Overlay */}
      <div className="relative z-20 w-full">

        {/* Section 1: Hero */}
        <section
          id="home"
          ref={heroRef}
          className="min-h-screen flex flex-col md:flex-row items-center justify-center px-[9%] gap-20 pt-32"
        >
          <motion.div
            style={reduceMotion ? undefined : { y: heroY, opacity: heroOpacity }}
            className="flex flex-col md:flex-row items-center justify-center gap-20 w-full"
          >
            {/* Content */}
            <motion.div
              variants={heroContainer}
              initial={reduceMotion ? false : 'hidden'}
              animate={heroReveal}
              className="flex-1 max-w-2xl"
            >
              <motion.h3 variants={heroItem} className="text-4xl font-bold mb-4">
                {hero.welcome}
              </motion.h3>
              <motion.h1
                variants={heroName}
                className="text-7xl font-bold leading-tight mb-4 text-shimmer"
                style={{ animationPlayState: heroActive ? 'running' : 'paused' }}
              >
                {hero.name}
              </motion.h1>
              <motion.h3 variants={heroItem} className="text-4xl font-bold mb-8">
                I&apos;m a <span ref={el} className="text-[var(--main-color)]"></span>
              </motion.h3>

              <motion.p
                variants={heroItem}
                className="text-xl leading-relaxed mb-12 text-[var(--foreground)]"
              >
                {hero.bio}
              </motion.p>

              <motion.div variants={socialRow} className="flex gap-6 mb-12">
                {hero.socials.map((social, i) => {
                  const isExternal = social.url.startsWith('http');
                  return (
                    <motion.div key={i} variants={socialItem}>
                      <a
                        href={social.url}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        aria-label={social.label || social.icon}
                        className="w-16 h-16 flex items-center justify-center border-2 border-[var(--main-color)] rounded-full text-[var(--main-color)] text-3xl transition-all duration-300 hover:bg-[var(--main-color)] hover:text-[var(--background)] hover:shadow-[0_0_20px_var(--main-color)] hover:-translate-y-2"
                      >
                        <i className={`bx ${social.icon}`}></i>
                      </a>
                    </motion.div>
                  );
                })}
              </motion.div>

              {hero.resumeUrl ? (
                <motion.div variants={heroItem}>
                  <Magnetic className="inline-block" strength={0.22}>
                    <a
                      href={hero.resumeUrl}
                      target={isExternalResume ? '_blank' : undefined}
                      rel={isExternalResume ? 'noopener noreferrer' : undefined}
                      download={isExternalResume ? undefined : true}
                      onClick={triggerRipple}
                      className="btn-shine inline-block px-12 py-4 bg-[var(--main-color)] text-[var(--background)] border-2 border-[var(--main-color)] rounded-full text-xl font-semibold transition-all duration-300 hover:shadow-[0_0_24px_var(--main-color)] hover:scale-[1.03]"
                    >
                      Resume
                    </a>
                  </Magnetic>
                </motion.div>
              ) : null}
            </motion.div>

            {/* Image */}
            <motion.div
              variants={heroContainer}
              initial={reduceMotion ? false : 'hidden'}
              animate={heroReveal}
              className="flex-1 flex justify-center items-center"
            >
              <motion.div
                variants={heroPhoto}
                className="w-[25vw] h-[30vw] min-w-[220px] min-h-[220px] bg-[var(--second-bg-color)]/50 overflow-hidden relative animate-morph animate-glow-pulse border-4 border-[var(--main-color)] flex items-center justify-center"
                style={{ animationPlayState: heroActive ? 'running' : 'paused' }}
              >
                {hero.profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={hero.profileImage}
                    alt={`${hero.name} Profile`}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                  />
                ) : null}
              </motion.div>
            </motion.div>
          </motion.div>
        </section>

        <section id="skills" className="py-24 px-[9%] min-h-screen flex flex-col items-center justify-center">
          <div className="text-center mb-24">
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              className="font-mono text-base md:text-lg text-[var(--main-color)] opacity-75 tracking-[0.2em] mb-4"
            >
              $ skills --list
            </motion.p>
            <motion.h2
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
              className="text-6xl font-bold text-center"
            >
              {headings.skillsPrefix}{' '}
              <span className="text-shimmer">{headings.skillsHighlight}</span>
            </motion.h2>
            <motion.div
              initial={reduceMotion ? false : { scaleX: 0 }}
              whileInView={reduceMotion ? undefined : { scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.15, ease: EASE_OUT_EXPO }}
              className="h-[3px] w-40 mx-auto mt-5 rounded-full bg-[var(--main-color)] shadow-[0_0_12px_var(--main-color)] origin-left"
            />
          </div>
          <Skills />
        </section>

        {/* Section 2: Projects - Split Grid to reveal center */}
        <section id="projects" className="py-24 px-[9%] min-h-screen">
          <Projects />
        </section>

        {/* Section 3: Certificates */}
        <section id="certificates" className="py-24 px-[9%] flex flex-col items-center justify-center">
          <div className="text-center mb-24">
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              className="font-mono text-base md:text-lg text-[var(--main-color)] opacity-75 tracking-[0.2em] mb-4"
            >
              $ certs --list
            </motion.p>
            <motion.h2
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
              className="text-6xl font-bold text-center"
            >
              {headings.certificatesPrefix}{' '}
              <span className="text-shimmer">{headings.certificatesHighlight}</span>
            </motion.h2>
            <motion.div
              initial={reduceMotion ? false : { scaleX: 0 }}
              whileInView={reduceMotion ? undefined : { scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.15, ease: EASE_OUT_EXPO }}
              className="h-[3px] w-40 mx-auto mt-5 rounded-full bg-[var(--main-color)] shadow-[0_0_12px_var(--main-color)] origin-left"
            />
          </div>
          <Certificates />
        </section>

        {/* Section 4: About */}
        <section id="about" className="py-24 px-4 md:px-[9%] text-center relative flex items-center justify-center min-h-screen lg:min-h-[1000px]">
          <Reveal className="w-full">
            <AboutCard />
          </Reveal>
        </section>

        {/* Section 4: Contact */}
        <section id="contact" className="py-24 px-[9%] pb-40">
          <Contact />
        </section>

        <footer className="relative w-full py-6 text-center text-xl text-[var(--foreground)]/70 bg-[var(--second-bg-color)] z-50 border-t border-[var(--main-color)]">
          {site.footerText}
        </footer>
      </div>
    </main>
  );
}
