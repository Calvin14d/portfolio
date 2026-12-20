'use client';

import React, { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT_EXPO } from '@/lib/motion';

interface WaveHeadingProps {
    /** Text to show. Each letter rides the wave in turn. */
    text: string;
    /** Heading tag to render. */
    as?: 'h1' | 'h2' | 'h3';
    /** Extra class names applied to the heading element. */
    className?: string;
    /** Height of the wave in px. */
    amplitude?: number;
    /** Time for one full wave cycle, in seconds. */
    cycle?: number;
    /** Delay between neighbouring letters, in seconds. */
    stagger?: number;
}

/**
 * Section heading in the same glass panel as PressureScrambleHeading, where each
 * letter rises and falls in turn, like a ripple moving across the word. The letters
 * drop in on first view. Honours `prefers-reduced-motion` by rendering static text.
 */
export default function WaveHeading({
    text,
    as = 'h1',
    className = '',
    amplitude = 10,
    cycle = 1.8,
    stagger = 0.09,
}: WaveHeadingProps) {
    const reduceMotion = useReducedMotion();
    const rootRef = useRef<HTMLDivElement>(null);
    const Tag = as;
    const letters = Array.from(text);

    return (
        <motion.div
            ref={rootRef}
            className="pressure-glass"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
        >
            <Tag
                className={`pressure-title${className ? ` ${className}` : ''}${reduceMotion ? '' : ' hover-fill'}`}
                aria-label={text}
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    alignItems: 'baseline',
                    perspective: 700,
                }}
            >
                {letters.map((letter, i) => (
                    <motion.span
                        key={`${i}-${letter}`}
                        aria-hidden="true"
                        style={{ position: 'relative', display: 'inline-block', whiteSpace: 'pre' }}
                        initial={reduceMotion ? false : { opacity: 0, rotateX: -95, y: 18, filter: 'blur(10px)' }}
                        whileInView={reduceMotion ? undefined : { opacity: 1, rotateX: 0, y: 0, filter: 'blur(0px)' }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, delay: 0.1 + i * 0.07, ease: EASE_OUT_EXPO }}
                    >
                        <motion.span
                            style={{
                                position: 'relative',
                                display: 'inline-block',
                                whiteSpace: 'pre',
                                color: 'transparent',
                                WebkitTextFillColor: 'transparent',
                            }}
                            animate={reduceMotion || letter === ' ' ? undefined : { y: [0, -amplitude, 0] }}
                            transition={{
                                duration: cycle,
                                delay: 0.8 + i * stagger,
                                repeat: Infinity,
                                ease: 'easeInOut',
                            }}
                        >
                            {letter}
                            {/* Gradient fill, revealed on hover by a circular clip-path (see .letter-fill in globals.css). */}
                            <span
                                aria-hidden="true"
                                className="letter-fill"
                                style={
                                    {
                                        position: 'absolute',
                                        inset: 0,
                                        background:
                                            'linear-gradient(100deg, var(--main-color) 0%, var(--gradient-second) 50%, var(--main-color) 100%)',
                                        backgroundSize: '300% 100%',
                                        backgroundClip: 'text',
                                        WebkitBackgroundClip: 'text',
                                        color: 'transparent',
                                        WebkitTextFillColor: 'transparent',
                                        pointerEvents: 'none',
                                        '--fill-delay': `${i * 0.05}s`,
                                        ...(reduceMotion ? { clipPath: 'none' } : {}),
                                    } as React.CSSProperties
                                }
                            >
                                {letter}
                            </span>
                            {/* Thin outline drawn over the same letter, like the reference's layered title. */}
                            <motion.span
                                aria-hidden="true"
                                initial={reduceMotion ? false : { clipPath: 'inset(0 100% 0 0)' }}
                                whileInView={reduceMotion ? undefined : { clipPath: 'inset(0 0% 0 0)' }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: 0.3 + i * 0.07, ease: 'easeOut' }}
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    color: 'transparent',
                                    WebkitTextFillColor: 'transparent',
                                    WebkitTextStroke: '1.5px var(--foreground)',
                                    pointerEvents: 'none',
                                }}
                            >
                                {letter}
                            </motion.span>
                        </motion.span>
                    </motion.span>
                ))}
            </Tag>
        </motion.div>
    );
}
