'use client';

import React, { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT_EXPO } from '@/lib/motion';

interface WaveHeadingProps {
    /** Text to show. Each letter is a 3D extruded glyph. */
    text: string;
    /** Heading tag to render. */
    as?: 'h1' | 'h2' | 'h3';
    /** Extra class names applied to the heading element. */
    className?: string;
    /** Number of stacked layers that make up each letter's depth. */
    layers?: number;
    /** Total extrusion depth in px. */
    depth?: number;
}

/**
 * Section heading built from CSS 3D glyphs: each letter is a stack of layers pushed back
 * in Z (dark to light, giving the extrusion), with a chrome-gradient face on top. Letters
 * unfold in on first view, bob gently, and the whole word tilts toward the pointer.
 * Under `prefers-reduced-motion` it renders flat and still, with the same depth.
 */
export default function WaveHeading({ text, as = 'h1', className = '', layers = 14, depth = 40 }: WaveHeadingProps) {
    const reduceMotion = useReducedMotion();
    const rootRef = useRef<HTMLDivElement>(null);
    const tiltRef = useRef<HTMLDivElement>(null);
    const Tag = as;
    const letters = Array.from(text);
    const step = depth / Math.max(layers - 1, 1);

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (reduceMotion || event.pointerType === 'touch' || !tiltRef.current) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        tiltRef.current.style.setProperty('--tilt-x', `${(-y * 10).toFixed(2)}deg`);
        tiltRef.current.style.setProperty('--tilt-y', `${(x * 14).toFixed(2)}deg`);
    };

    const handlePointerLeave = () => {
        if (!tiltRef.current) return;
        tiltRef.current.style.setProperty('--tilt-x', '0deg');
        tiltRef.current.style.setProperty('--tilt-y', '0deg');
    };

    return (
        <motion.div
            ref={rootRef}
            className="pressure-glass"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
        >
            <div
                ref={tiltRef}
                className="title3d-tilt"
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
            >
                <Tag
                    className={`pressure-title title3d${className ? ` ${className}` : ''}`}
                    aria-label={text}
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        alignItems: 'baseline',
                        perspective: 900,
                    }}
                >
                    {letters.map((letter, i) => (
                        <motion.span
                            key={`${i}-${letter}`}
                            aria-hidden="true"
                            className="title3d-letter"
                            style={{ display: 'inline-block', position: 'relative', whiteSpace: 'pre' }}
                            initial={reduceMotion ? false : { opacity: 0, rotateX: -88, y: 60 }}
                            whileInView={reduceMotion ? undefined : { opacity: 1, rotateX: 0, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.9, delay: 0.3 + i * 0.07, ease: [0.2, 0.9, 0.25, 1.15] }}
                        >
                            <span
                                className={reduceMotion ? undefined : 'title3d-bob'}
                                style={{
                                    display: 'inline-block',
                                    transformStyle: 'preserve-3d',
                                    animationDelay: `${-i * 0.33}s`,
                                }}
                            >
                                <span
                                    className="title3d-stack"
                                    style={{ position: 'relative', display: 'inline-block', transformStyle: 'preserve-3d' }}
                                >
                                    {Array.from({ length: layers - 1 }, (_, k) => {
                                        const layer = layers - 1 - k; // back layer first
                                        const mix = 45 - (layer / Math.max(layers - 1, 1)) * 33; // 45% → 12% of the theme colour
                                        return (
                                            <span
                                                key={layer}
                                                className="title3d-layer"
                                                style={
                                                    {
                                                        '--z': `${-layer * step}px`,
                                                        color: `color-mix(in srgb, var(--main-color) ${mix.toFixed(1)}%, #000)`,
                                                    } as React.CSSProperties
                                                }
                                            >
                                                {letter}
                                            </span>
                                        );
                                    })}
                                    <span className="title3d-face">{letter}</span>
                                </span>
                            </span>
                        </motion.span>
                    ))}
                </Tag>
            </div>
        </motion.div>
    );
}
