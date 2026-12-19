import type { Transition } from 'framer-motion';

/** Smooth "out-expo" easing shared by reveal/entrance animations. */
export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Soft spring for magnetic / pop micro-interactions. */
export const SPRING_SOFT: Transition = {
    type: 'spring',
    stiffness: 260,
    damping: 22,
    mass: 0.5,
};
