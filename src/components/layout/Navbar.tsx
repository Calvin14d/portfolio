'use client';

import Link from 'next/link';
import { AnimatePresence, motion, useScroll } from 'framer-motion';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Magnetic from '@/components/ui/Magnetic';
import { triggerRipple } from '@/lib/ripple';
import { useEffect, useMemo, useState } from 'react';
import { useContent } from '@/lib/content';

export default function Navbar() {
    const { site } = useContent();
    const { navbar } = site;
    // Guarantee the Certificates section is reachable even if the stored
    // navbar links predate the section.
    const links = useMemo(
        () =>
            navbar.links.some((link) => link.href === '#certificates')
                ? navbar.links
                : [...navbar.links, { href: '#certificates', label: 'Certificates' }],
        [navbar.links],
    );
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [activeHref, setActiveHref] = useState('#home');
    const { scrollYProgress } = useScroll();

    // Shrink the bar once the user leaves the top of the page.
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 28);
        const frame = requestAnimationFrame(onScroll);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
        };
    }, []);

    // Highlight the nav link for whichever section is crossing the viewport middle.
    useEffect(() => {
        const sections = links
            .filter((link) => link.href.startsWith('#'))
            .map((link) => document.getElementById(link.href.slice(1)))
            .filter((section): section is HTMLElement => section !== null);

        if (sections.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveHref(`#${entry.target.id}`);
                    }
                });
            },
            { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
        );

        sections.forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, [links]);

    return (
        <>
            {/* Scroll progress bar */}
            <motion.div
                style={{ scaleX: scrollYProgress }}
                className="fixed top-0 left-0 right-0 z-[60] h-[3px] origin-left bg-[var(--main-color)] shadow-[0_0_12px_var(--main-color)]"
            />

            <nav
                data-navbar
                className={`site-nav fixed top-0 left-0 w-full z-50 px-[9%] flex justify-between items-center bg-[var(--glass-bg)] backdrop-blur-[var(--glass-blur)] text-[var(--foreground)] border-b border-[var(--glass-border)] ${
                    scrolled
                        ? 'py-4 shadow-[0_8px_30px_rgba(0,0,0,0.25)]'
                        : 'py-8'
                }`}
            >
                <Link
                    href="#home"
                    className="text-3xl font-extrabold cursor-pointer text-gradient transition-transform duration-300 hover:scale-105 inline-block"
                >
                    {navbar.brand}
                </Link>

                {/* Desktop Nav Links */}
                <ul className="hidden md:flex">
                    {links.map((link) => {
                        const active = activeHref === link.href;
                        return (
                            <li key={link.href + link.label}>
                                <Link
                                    href={link.href}
                                    aria-current={active ? 'location' : undefined}
                                    className={`group relative inline-block text-xl font-medium ml-16 transition-all duration-300 ${
                                        active
                                            ? 'text-[var(--main-color)]'
                                            : 'hover:text-[var(--main-color)]'
                                    }`}
                                >
                                    {link.label}
                                    <span
                                        className={`absolute left-0 -bottom-1 h-[2px] rounded-full bg-[var(--main-color)] transition-all duration-300 ${
                                            active
                                                ? 'w-full shadow-[0_0_8px_var(--main-color)]'
                                                : 'w-0 group-hover:w-full'
                                        }`}
                                    />
                                </Link>
                            </li>
                        );
                    })}
                </ul>

                {/* Desktop CTA + Theme */}
                <div className="hidden md:flex items-center">
                    <Magnetic className="inline-block" strength={0.2}>
                        <Link
                            href="#contact"
                            onClick={triggerRipple}
                            className="btn-shine inline-block px-12 py-4 bg-transparent text-[var(--main-color)] border-2 border-[var(--main-color)] rounded-full text-xl font-semibold transition-all duration-300 hover:bg-[var(--main-color)] hover:text-[var(--background)] hover:shadow-[0_0_20px_var(--main-color)] hover:scale-105"
                        >
                            {navbar.ctaLabel}
                        </Link>
                    </Magnetic>
                    <ThemeToggle />
                </div>

                {/* Mobile Controls */}
                <div className="flex items-center md:hidden gap-4">
                    <ThemeToggle />
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="text-4xl text-[var(--main-color)] cursor-pointer transition-transform duration-300 active:scale-90"
                        aria-label="Toggle menu"
                        aria-expanded={isMenuOpen}
                        aria-controls="mobile-nav"
                    >
                        <i className={`bx ${isMenuOpen ? 'bx-x' : 'bx-menu'}`}></i>
                    </button>
                </div>

                {/* Mobile Dropdown Menu */}
                <AnimatePresence>
                    {isMenuOpen && (
                        <motion.div
                            id="mobile-nav"
                            initial={{ opacity: 0, height: 0, y: -8 }}
                            animate={{ opacity: 1, height: 'auto', y: 0 }}
                            exit={{ opacity: 0, height: 0, y: -8 }}
                            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                            className="absolute top-full left-0 w-full overflow-hidden bg-[var(--glass-bg)] backdrop-blur-[var(--glass-blur)] border-b border-[var(--glass-border)] md:hidden z-50"
                        >
                            <div className="flex flex-col items-center py-6 gap-6">
                                {links.map((link) => {
                                    const active = activeHref === link.href;
                                    return (
                                        <Link
                                            key={link.href + link.label}
                                            href={link.href}
                                            onClick={() => setIsMenuOpen(false)}
                                            className={`text-2xl font-medium transition-all duration-300 hover:text-[var(--main-color)] ${
                                                active ? 'text-[var(--main-color)]' : ''
                                            }`}
                                        >
                                            {link.label}
                                        </Link>
                                    );
                                })}
                                <Link
                                    href="#contact"
                                    onClick={(e) => {
                                        triggerRipple(e);
                                        setIsMenuOpen(false);
                                    }}
                                    className="btn-shine px-10 py-3 bg-[var(--main-color)] text-[var(--background)] rounded-full text-xl font-semibold"
                                >
                                    {navbar.ctaLabel}
                                </Link>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>
        </>
    );
}
