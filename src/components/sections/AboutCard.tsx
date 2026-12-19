'use client';

import React, { useState, useEffect, useRef } from 'react';
import Typed from 'typed.js';
import { motion, useReducedMotion } from 'framer-motion';
import { useContent } from '@/lib/content';
import { EASE_OUT_EXPO } from '@/lib/motion';
import { isPageScrolling, subscribeScrollActivity } from '@/lib/scrollActivity';

export default function AboutCard() {
    const { site } = useContent();
    const { about } = site;
    const [isFlipped, setIsFlipped] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);
    const typingRef = useRef<HTMLSpanElement>(null);
    const reduceMotion = useReducedMotion();

    // Re-create the typing animation whenever the editable lines change.
    const typedLinesKey = about.typedLines.join('\n');

    useEffect(() => {
        const node = typingRef.current;
        if (!node) return;
        const lines = typedLinesKey ? typedLinesKey.split('\n') : [];
        if (lines.length === 0) return;

        if (reduceMotion) {
            node.textContent = lines[0];
            return () => {
                node.textContent = '';
            };
        }

        let typed: Typed | null = null;
        let inView = false;
        let scrolling = isPageScrolling();

        const createTyped = () => {
            typed = new Typed(node, {
                strings: lines,
                typeSpeed: 40,
                backSpeed: 20,
                backDelay: 1500,
                loop: true,
                showCursor: false,
                contentType: 'text',
            });
        };

        // Create/run the typing loop only while the card is on screen and
        // the page is not actively scrolling. Repainting typed characters
        // during a scroll competes with the scroll itself.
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
        if (typeof IntersectionObserver === 'undefined') {
            inView = true;
        } else {
            observer = new IntersectionObserver(
                ([entry]) => {
                    inView = entry.isIntersecting;
                    sync();
                },
                { threshold: 0.05 },
            );
            observer.observe(cardRef.current ?? node);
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
    }, [typedLinesKey, reduceMotion]);

    const handleFlip = () => {
        setIsFlipped(!isFlipped);
    };

    useEffect(() => {
        if (cardRef.current) {
            cardRef.current.style.transform = '';
        }
    }, [isFlipped]);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!cardRef.current || isFlipped) return;
        const { left, top, width, height } = cardRef.current.getBoundingClientRect();
        const localX = e.clientX - left;
        const localY = e.clientY - top;
        const x = (localX - width / 2) / 25;
        const y = (localY - height / 2) / 25;
        cardRef.current.style.setProperty('--mx', `${localX}px`);
        cardRef.current.style.setProperty('--my', `${localY}px`);
        cardRef.current.style.transform = `rotateY(${x}deg) rotateX(${-y}deg)`;
    };

    const handleMouseLeave = () => {
        if (!cardRef.current || isFlipped) return;
        cardRef.current.style.transform = 'rotateX(5deg) rotateY(-5deg)';
    };

    return (
        <div className="relative w-full max-w-5xl h-[75vh] lg:h-[350px] perspective-1400 mx-auto">
            {/* Background Glows (cheap static radial gradients — no blur filter/animation) */}
            <div
                aria-hidden
                className="pointer-events-none absolute -top-16 left-[6%] w-[62%] h-[85%] rounded-full opacity-35"
                style={{
                    background:
                        'radial-gradient(circle, color-mix(in srgb, var(--main-color) 24%, transparent) 0%, transparent 68%)',
                }}
            />
            <div
                aria-hidden
                className="pointer-events-none absolute -bottom-16 right-[6%] w-[62%] h-[85%] rounded-full opacity-30"
                style={{
                    background:
                        'radial-gradient(circle, color-mix(in srgb, var(--main-color) 22%, transparent) 0%, transparent 68%)',
                }}
            />

            {/* Card Container */}
            <div
                ref={cardRef}
                onClick={handleFlip}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className={`relative w-full h-full transition-transform duration-700 transform-style-3d cursor-pointer ${isFlipped ? 'rotate-y-180' : 'rotate-x-5 -rotate-y-5'}`}
            >
                {/* Front Face */}
                <div className="group absolute inset-0 backface-hidden bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-3xl p-8 md:p-14 shadow-[0_10px_30px_rgba(0,0,0,0.35)] overflow-hidden flex flex-col justify-between">
                    <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(circle_at_center,var(--foreground)_1px,transparent_1px)] bg-[length:24px_24px]"></div>
                    <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        style={{
                            background:
                                'radial-gradient(circle 260px at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--main-color) 20%, transparent), transparent 70%)',
                        }}
                    ></div>

                    <div className="relative z-10">
                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-[4px] font-mono mb-8 relative inline-block text-[var(--foreground)]">
                            {about.headingPrefix}{' '}
                            <span
                                className="text-[var(--main-color)]"
                                style={{ textShadow: '0 0 15px var(--main-color)' }}
                            >
                                {about.headingHighlight}
                            </span>
                            <motion.div
                                initial={reduceMotion ? false : { scaleX: 0 }}
                                whileInView={reduceMotion ? undefined : { scaleX: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8, delay: 0.25, ease: EASE_OUT_EXPO }}
                                className="absolute -bottom-2 left-0 w-full h-[4px] origin-left bg-[var(--main-color)] rounded-full"
                            />
                        </h1>

                        <div
                            className="mt-4 min-h-[100px] p-6 bg-[var(--background)]/40 rounded-xl border-l-4 border-[var(--main-color)] shadow-inner"
                            style={{ contain: 'layout paint' }}
                        >
                            <span ref={typingRef} className="text-xl md:text-2xl font-light leading-relaxed text-[var(--foreground)]"></span>
                        </div>
                    </div>

                    <div className="relative z-10 flex items-center justify-between mt-8">
                        <div className="flex items-center gap-3 text-sm md:text-base font-mono tracking-widest text-[var(--main-color)]">
                            <div className="w-3 h-3 bg-[var(--main-color)] rounded-full shadow-[0_0_10px_var(--main-color)] animate-pulse"></div>
                            {about.statusText}
                        </div>
                        <div className="text-xs md:text-sm text-[var(--foreground)]/60 tracking-[2px] font-mono">CLICK TO FLIP</div>
                    </div>
                </div>

                {/* Back Face */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-3xl p-8 md:p-14 shadow-[0_10px_30px_rgba(0,0,0,0.35)] overflow-hidden flex flex-col justify-center items-center h-full">
                    <div className="text-4xl md:text-6xl font-extrabold tracking-[3px] font-mono mb-10 relative inline-block text-[var(--foreground)]">
                        {about.backHeadingPrefix}{' '}
                        <span
                            className="text-[var(--main-color)]"
                            style={{ textShadow: '0 0 15px var(--main-color)' }}
                        >
                            {about.backHeadingHighlight}
                        </span>
                        <div className="absolute -bottom-2 left-0 w-full h-[4px] bg-[var(--main-color)] rounded-full"></div>
                    </div>

                    <div className="grid gap-6 w-full max-w-2xl px-4">
                        {about.links.map((item, i) => (
                            <a
                                key={i}
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex items-center gap-6 p-6 bg-[var(--background)]/60 rounded-xl border border-[var(--foreground)]/10 transition-all duration-300 hover:-translate-y-1 hover:bg-[var(--background)] hover:border-[var(--main-color)] hover:shadow-[0_0_20px_rgba(0,255,65,0.2)] relative overflow-hidden"
                            >
                                <i
                                    className={`bx ${item.icon} text-[var(--main-color)] text-3xl w-10 text-center`}
                                    style={{ textShadow: '0 0 10px var(--main-color)' }}
                                ></i>
                                <div className="font-mono text-xl text-[var(--foreground)] tracking-wider">
                                    {item.label} ▸ <span className="text-[var(--main-color)] font-semibold ml-2">{item.value}</span>
                                </div>
                            </a>
                        ))}
                    </div>

                    <div className="absolute bottom-8 text-xs md:text-sm text-[var(--foreground)]/60 tracking-[2px] font-mono">CLICK TO FLIP BACK</div>
                </div>
            </div>
        </div>
    );
}
