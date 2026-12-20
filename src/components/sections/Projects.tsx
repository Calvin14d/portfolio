'use client';

import React, { useCallback, useEffect, useRef, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import styles from './Projects.module.css';
import { useContent } from '@/lib/content';
import { sortByOrder } from '@/lib/normalize';
import ProjectModal from './ProjectModal';
import Reveal from '@/components/ui/Reveal';
import { useSpotlight } from '@/lib/useSpotlight';
import { triggerRipple } from '@/lib/ripple';
import { EASE_OUT_EXPO } from '@/lib/motion';

import type { Project } from '@/lib/types';

/**
 * Card width and gap (in px) for each CSS breakpoint in Projects.module.css.
 * Used to compute the carousel radius for any number of cards N:
 *   r = (cardWidth / 2 + gap) / sin(π / N)
 */
function getCardMetrics(viewportWidth: number): { cardWidth: number; gap: number } {
    if (viewportWidth < 480) return { cardWidth: 140, gap: 28 };
    if (viewportWidth < 768) return { cardWidth: 160, gap: 32 };
    if (viewportWidth < 1100) return { cardWidth: 190, gap: 36 };
    return { cardWidth: 220, gap: 40 };
}

function getRadius(count: number, viewportWidth: number): number {
    if (count <= 1) return 0;
    const { cardWidth, gap } = getCardMetrics(viewportWidth);
    return (cardWidth / 2 + gap) / Math.sin(Math.PI / count);
}

// Medium-feel carousel controls
const AUTO_SPIN = 0.14;   // degrees per frame when idle (~8°/s at 60 fps)
const FRICTION = 0.92;   // velocity decay multiplier on release
const DRAG_SENSITIVITY = 0.2; // swipe px → degrees

function ProjectImage({
    src,
    alt,
    layoutId,
}: {
    src: string;
    alt: string;
    layoutId?: string;
}) {
    const [loaded, setLoaded] = useState(false);
    if (!src) return null;

    const handleLoad = () => setLoaded(true);

    if (layoutId) {
        return (
            <motion.img
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                src={src}
                alt={alt}
                className={styles.projectImage}
                draggable={false}
                data-loaded={loaded ? 'true' : 'false'}
                onLoad={handleLoad}
                onError={handleLoad}
            />
        );
    }

    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={src}
            alt={alt}
            className={styles.projectImage}
            draggable={false}
            data-loaded={loaded ? 'true' : 'false'}
            onLoad={handleLoad}
            onError={handleLoad}
        />
    );
}

export default function Projects() {
    const { site, projects } = useContent();
    const reduceMotion = useReducedMotion();
    const spotlight = useSpotlight<HTMLDivElement>();

    const topProjects = useMemo<Project[]>(
        () => sortByOrder(projects.filter((p) => p.category === 'top' && p.visible)),
        [projects],
    );
    const otherProjects = useMemo<Project[]>(
        () => sortByOrder(projects.filter((p) => p.category === 'other' && p.visible)),
        [projects],
    );

    const quantity = topProjects.length;

    const carouselContainerRef = useRef<HTMLDivElement>(null);
    const carouselRef = useRef<HTMLDivElement>(null);
    const rotationRef = useRef(0);       // current Y rotation in degrees
    const lastRotationRef = useRef(0);   // last rotation written to the DOM
    const velocityRef = useRef(0);       // momentum after drag release
    const isDraggingRef = useRef(false);
    const isHoveredRef = useRef(false);
    const modalOpenRef = useRef(false);
    const isVisibleRef = useRef(true);   // pause the loop when scrolled offscreen
    const lastXRef = useRef(0);       // last pointer/touch X position
    const [viewportWidth, setViewportWidth] = useState<number | null>(null);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);

    const applyTransform = useCallback(() => {
        const el = carouselRef.current;
        if (!el || rotationRef.current === lastRotationRef.current) return;
        lastRotationRef.current = rotationRef.current;
        el.style.transform =
            `translate(-50%, -50%) rotateX(-10deg) rotateY(${rotationRef.current}deg)`;
    }, []);

    // Stop animating the 3D carousel while it is outside the viewport.
    useEffect(() => {
        const el = carouselContainerRef.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                isVisibleRef.current = entry.isIntersecting;
            },
            { rootMargin: '120px 0px' },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    // Track viewport width so the carousel radius can react to both resizes
    // and changes in the number of projects. The rAF call avoids a synchronous
    // state update inside the effect during hydration.
    useEffect(() => {
        const update = () => setViewportWidth(window.innerWidth);
        const frame = requestAnimationFrame(update);
        window.addEventListener('resize', update);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('resize', update);
        };
    }, []);

    // Pause the idle spin while a project popup is open.
    useEffect(() => {
        modalOpenRef.current = Boolean(selectedProject);
    }, [selectedProject]);

    const radius = viewportWidth === null ? 490 : getRadius(quantity, viewportWidth);

    /* Main animation loop — JS-driven, replaces CSS animation */
    useEffect(() => {
        let rafId = 0;
        let lastTick = 0;
        const FRAME_MS = 1000 / 30; // 30 FPS is smooth for a slow orbit and leaves
        // the main thread free while scrolling.

        const step = (now: number) => {
            rafId = requestAnimationFrame(step);

            if (document.hidden || !isVisibleRef.current) {
                lastTick = now;
                return;
            }
            if (now - lastTick < FRAME_MS) return;

            // Scale motion by real elapsed time so speed is identical at any FPS.
            const delta = Math.min(now - lastTick, 100) / (1000 / 60);
            lastTick = now;

            if (!isDraggingRef.current) {
                if (Math.abs(velocityRef.current) > 0.05) {
                    // Coast with momentum after release
                    rotationRef.current += velocityRef.current * delta;
                    velocityRef.current *= Math.pow(FRICTION, delta);
                } else {
                    // Auto-spin (paused on hover or while the modal is open)
                    velocityRef.current = 0;
                    if (!isHoveredRef.current && !modalOpenRef.current) {
                        rotationRef.current += AUTO_SPIN * delta;
                    }
                }
            }

            applyTransform();
        };

        rafId = requestAnimationFrame(step);
        return () => cancelAnimationFrame(rafId);
    }, [applyTransform]);

    /* ── Pointer events (covers mouse + touch via pointer events API) ── */
    const onPointerDown = (e: React.PointerEvent) => {
        isDraggingRef.current = true;
        velocityRef.current = 0;
        lastXRef.current = e.clientX;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: React.PointerEvent) => {
        if (!isDraggingRef.current) return;
        const dx = e.clientX - lastXRef.current;
        velocityRef.current = dx * DRAG_SENSITIVITY;   // keep last velocity for momentum
        rotationRef.current += dx * DRAG_SENSITIVITY;
        lastXRef.current = e.clientX;
        applyTransform();
    };

    const onPointerUp = () => {
        isDraggingRef.current = false;
        // velocityRef keeps its last value → momentum coast kicks in
    };

    return (
        <section className={styles.container}>
            <div className="text-center mb-16">
                <motion.p
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                    className="font-mono text-base md:text-lg text-[var(--main-color)] opacity-75 tracking-[0.2em] mb-4"
                >
                    $ projects --top
                </motion.p>
                {(() => {
                    const title = site.headings.projectsTitle.trim();
                    const cut = title.lastIndexOf(' ');
                    const prefix = cut > 0 ? title.slice(0, cut) : '';
                    const highlight = cut > 0 ? title.slice(cut + 1) : title;
                    return (
                        <motion.h2
                            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
                            className="text-6xl font-bold text-center"
                        >
                            {prefix && <>{prefix}{' '}</>}
                            <span
                                className="text-shimmer"
                                style={{
                                    backgroundImage: `linear-gradient(100deg, ${site.titleEffect.faceStart} 0%, ${site.titleEffect.faceEnd} 50%, ${site.titleEffect.faceStart} 100%)`,
                                }}
                            >
                                {highlight}
                            </span>
                        </motion.h2>
                    );
                })()}
                <motion.div
                    initial={reduceMotion ? false : { scaleX: 0 }}
                    whileInView={reduceMotion ? undefined : { scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.15, ease: EASE_OUT_EXPO }}
                    className="h-[3px] w-40 mx-auto mt-5 rounded-full bg-[var(--main-color)] shadow-[0_0_12px_var(--main-color)] origin-left"
                />
                <p className={styles.dragHint}>
                    <i className='bx bx-hand-left'></i> Drag or swipe to spin
                </p>
            </div>

            {/* ===== 3D Carousel — all screen sizes ===== */}
            <div
                ref={carouselContainerRef}
                className={styles.carouselContainer}
                onMouseEnter={() => {
                    isHoveredRef.current = true;
                }}
                onMouseLeave={() => {
                    isHoveredRef.current = false;
                }}
            >
                {quantity === 0 ? (
                    <p className="absolute inset-0 flex items-center justify-center opacity-70 font-mono">
                        No projects to display yet.
                    </p>
                ) : (
                    <div
                        ref={carouselRef}
                        className={styles.carousel}
                        onPointerDown={onPointerDown}
                        onPointerMove={onPointerMove}
                        onPointerUp={onPointerUp}
                        onPointerCancel={onPointerUp}
                    >
                        {topProjects.map((p, i) => {
                            const angle = (360 / quantity) * i;
                            return (
                                <div
                                    key={p.id}
                                    className={styles.card}
                                    data-angle={angle}
                                    style={{ transform: `rotateY(${angle}deg) translateZ(${radius}px)` }}
                                >
                                    <div className={styles.imageContainer}>
                                        <ProjectImage key={p.imageUrl} src={p.imageUrl} alt={p.title} />
                                    </div>
                                    <div className={styles.cardContent}>
                                        <h3>{p.title}</h3>
                                        <p>{p.description}</p>
                                        <p className={styles.stack}>{p.stack}</p>
                                        <button
                                            type="button"
                                            className={`${styles.projectLink} btn-shine`}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                triggerRipple(e);
                                                setSelectedProject(p);
                                            }}
                                        >
                                            View Project
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ===== Other Projects grid ===== */}
            <div className={styles.bottomProjects}>
                <Reveal>
                    <div className={styles.noteBlock}>
                        <h2>{site.headings.otherProjectsTitle}</h2>
                        <p>{site.headings.otherProjectsDescription}</p>
                    </div>
                </Reveal>

                {otherProjects.length === 0 ? (
                    <p className="text-center opacity-70 font-mono">No other projects yet.</p>
                ) : (
                    <div className={styles.grid}>
                        {otherProjects.map((p, index) => (
                            <motion.div
                                key={p.id}
                                className={styles.gridItem}
                                initial={reduceMotion ? false : { opacity: 0, y: 30 }}
                                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{
                                    duration: 0.55,
                                    delay: Math.min(index * 0.08, 0.5),
                                    ease: EASE_OUT_EXPO,
                                }}
                            >
                                <div className={styles.gridCard} {...spotlight}>
                                    <div className={styles.gridImageContainer}>
                                        <ProjectImage
                                            key={p.imageUrl}
                                            src={p.imageUrl}
                                            alt={p.title}
                                            layoutId={`project-img-${p.id}`}
                                        />
                                    </div>
                                    <h3>{p.title}</h3>
                                    <p>{p.description}</p>
                                    <p className={styles.stack}>{p.stack}</p>
                                    <button
                                        type="button"
                                        className={`${styles.projectLink} btn-shine`}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            triggerRipple(e);
                                            setSelectedProject(p);
                                        }}
                                    >
                                        View Project
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            <AnimatePresence>
                {selectedProject ? (
                    <ProjectModal
                        project={selectedProject}
                        onClose={() => setSelectedProject(null)}
                    />
                ) : null}
            </AnimatePresence>
        </section>
    );
}
