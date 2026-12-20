'use client';

import React, { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT_EXPO } from '@/lib/motion';
import { defaultTitleEffect } from '@/lib/defaults';
import type { TitleEffect } from '@/lib/types';

interface WaveHeadingProps {
    /** Text to show. Each letter is a 3D extruded glyph. */
    text: string;
    /** Heading tag to render. */
    as?: 'h1' | 'h2' | 'h3';
    /** Extra class names applied to the heading element. */
    className?: string;
    /** Look settings from the site content (editable in /admin). Missing values use the defaults. */
    effect?: Partial<TitleEffect>;
}

const HEX = /^#[0-9a-fA-F]{6}$/;
const colour = (value: string | undefined, fallback: string) => (value && HEX.test(value) ? value : fallback);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Section heading built from CSS 3D glyphs: each letter is a stack of layers pushed back
 * in Z (the extrusion), with a gradient face on top. Layers, depth, colours and the bob,
 * tilt and unfold effects all come from the site content. Under `prefers-reduced-motion`
 * the title renders flat and still, with the same depth.
 */
export default function WaveHeading({ text, as = 'h1', className = '', effect }: WaveHeadingProps) {
    const reduceMotion = useReducedMotion();
    const rootRef = useRef<HTMLDivElement>(null);
    const tiltRef = useRef<HTMLDivElement>(null);
    const Tag = as;

    const e = { ...defaultTitleEffect, ...effect };
    const layers = clamp(Math.round(e.layers), 2, 30);
    const depth = clamp(e.depth, 0, 150);
    const step = depth / Math.max(layers - 1, 1);
    const bob = e.bob && !reduceMotion;
    const tilt = e.tilt && !reduceMotion;
    const unfold = e.unfold && !reduceMotion;
    const letters = Array.from(text);

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (!tilt || event.pointerType === 'touch' || !tiltRef.current) return;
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

    const titleVars = {
        '--title-highlight': colour(e.highlight, defaultTitleEffect.highlight),
        '--title-face-start': colour(e.faceStart, defaultTitleEffect.faceStart),
        '--title-face-end': colour(e.faceEnd, defaultTitleEffect.faceEnd),
        '--title-depth': colour(e.depthColor, defaultTitleEffect.depthColor),
        perspective: 900,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'baseline',
    } as React.CSSProperties;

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
                onPointerMove={tilt ? handlePointerMove : undefined}
                onPointerLeave={tilt ? handlePointerLeave : undefined}
            >
                <Tag
                    className={`pressure-title title3d${className ? ` ${className}` : ''}`}
                    aria-label={text}
                    style={titleVars}
                >
                    {letters.map((letter, i) => (
                        <motion.span
                            key={`${i}-${letter}`}
                            aria-hidden="true"
                            className="title3d-letter"
                            style={{ display: 'inline-block', position: 'relative', whiteSpace: 'pre' }}
                            initial={unfold ? { opacity: 0, rotateX: -88, y: 60 } : false}
                            whileInView={unfold ? { opacity: 1, rotateX: 0, y: 0 } : undefined}
                            viewport={{ once: true }}
                            transition={{ duration: 0.9, delay: 0.3 + i * 0.07, ease: [0.2, 0.9, 0.25, 1.15] }}
                        >
                            <span
                                className={bob ? 'title3d-bob' : undefined}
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
                                        const mix = 45 - (layer / Math.max(layers - 1, 1)) * 33; // 45% → 12% of the depth colour
                                        return (
                                            <span
                                                key={layer}
                                                className="title3d-layer"
                                                style={
                                                    {
                                                        '--z': `${-layer * step}px`,
                                                        color: `color-mix(in srgb, var(--title-depth) ${mix.toFixed(1)}%, #000)`,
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
