'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { EASE_OUT_EXPO } from '@/lib/motion';

/** Terminal-flavoured glyphs used while the heading is being decoded. */
const CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&<>/\\|+-=*';

interface PressureScrambleHeadingProps {
    /** Text to scramble into place on first view. */
    text: string;
    /** Heading tag to render. */
    as?: 'h1' | 'h2' | 'h3';
    /** Extra class names applied to the heading element. */
    className?: string;
    /** How long the scramble takes to decode, in ms. */
    scrambleDuration?: number;
}

/** Randomises every non-space character after the reveal frontier. */
function scrambleText(text: string, progress: number): string {
    const reveal = Math.floor(progress * text.length);
    let out = '';
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === ' ' || i < reveal) {
            out += ch;
        } else {
            out += CHARSET[(Math.random() * CHARSET.length) | 0];
        }
    }
    return out;
}

interface ScrambleState {
    text: string;
    done: boolean;
}

/**
 * Section heading that decodes itself with a scramble animation the first
 * time it scrolls into view, then settles into a glassmorphism panel with a
 * looping squash-and-stretch "pressure" pulse on the text.
 *
 * Honours `prefers-reduced-motion`: the scramble is skipped and the resting
 * text is shown without the pressure pulse.
 */
export default function PressureScrambleHeading({
    text,
    as = 'h1',
    className = '',
    scrambleDuration = 1600,
}: PressureScrambleHeadingProps) {
    const reduceMotion = useReducedMotion();
    const rootRef = useRef<HTMLDivElement>(null);
    const inView = useInView(rootRef, { once: true, amount: 0.35 });
    const [scramble, setScramble] = useState<ScrambleState | null>(null);

    // Keep the latest text available to the scramble loop without making the
    // loop restart when Firestore content arrives after the built-in defaults.
    const textRef = useRef(text);
    useEffect(() => {
        textRef.current = text;
    }, [text]);

    const shouldScramble = inView && !reduceMotion;

    useEffect(() => {
        if (!shouldScramble) return;

        const target = textRef.current;
        let raf = 0;
        const start = performance.now();
        const tick = (now: number) => {
            const progress = Math.min((now - start) / scrambleDuration, 1);
            if (progress < 1) {
                setScramble({ text: scrambleText(target, progress), done: false });
                raf = requestAnimationFrame(tick);
            } else {
                setScramble({ text: target, done: true });
            }
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [shouldScramble, scrambleDuration]);

    // While decoding, show the scrambled glyphs; once settled, always render
    // the live text so late-loading content is reflected.
    const shown = scramble && !scramble.done ? scramble.text : text;
    const live = Boolean(scramble?.done);
    const Tag = as;

    return (
        <motion.div
            ref={rootRef}
            className={`pressure-glass${live ? ' is-live' : ''}`}
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
        >
            <Tag
                className={`pressure-title text-shimmer${live ? ' is-live' : ''}${className ? ` ${className}` : ''}`}
            >
                {shown}
            </Tag>
        </motion.div>
    );
}
