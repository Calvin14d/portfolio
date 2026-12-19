'use client';

import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useRef, type PointerEvent, type ReactNode } from 'react';

interface MagneticProps {
    children: ReactNode;
    className?: string;
    /** How strongly the element follows the pointer (0–1). */
    strength?: number;
}

/** Wraps content so it subtly pulls toward the pointer on hover. */
export default function Magnetic({ children, className, strength = 0.25 }: MagneticProps) {
    const ref = useRef<HTMLDivElement>(null);
    const reduceMotion = useReducedMotion();
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
    const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (reduceMotion || event.pointerType === 'touch') return;
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
        y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
    };

    const reset = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={ref}
            className={className}
            style={reduceMotion ? undefined : { x: springX, y: springY }}
            onPointerMove={handlePointerMove}
            onPointerLeave={reset}
        >
            {children}
        </motion.div>
    );
}
