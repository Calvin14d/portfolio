'use client';

import { useCallback, type PointerEvent } from 'react';

/**
 * Tracks the pointer position inside an element and exposes it as `--mx` / `--my`
 * CSS custom properties, used by spotlight/glow effects in CSS.
 */
export function useSpotlight<T extends HTMLElement = HTMLDivElement>() {
    const onPointerMove = useCallback((event: PointerEvent<T>) => {
        if (event.pointerType === 'touch') return;
        const el = event.currentTarget;
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        el.style.setProperty('--my', `${event.clientY - rect.top}px`);
    }, []);

    return { onPointerMove };
}
