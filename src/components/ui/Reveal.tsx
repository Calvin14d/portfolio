'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { EASE_OUT_EXPO } from '@/lib/motion';

interface RevealProps {
    children: ReactNode;
    className?: string;
    /** Delay before the reveal starts (seconds). */
    delay?: number;
    /** Vertical slide distance in px. */
    y?: number;
    /** Fraction of the element that must be visible to trigger. */
    amount?: number;
}

/** Fades + slides content in the first time it scrolls into view. */
export default function Reveal({
    children,
    className,
    delay = 0,
    y = 28,
    amount = 0.2,
}: RevealProps) {
    const reduceMotion = useReducedMotion();

    return (
        <motion.div
            className={className}
            initial={reduceMotion ? false : { opacity: 0, y }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount }}
            transition={{ duration: 0.65, delay, ease: EASE_OUT_EXPO }}
        >
            {children}
        </motion.div>
    );
}
