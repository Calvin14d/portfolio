import type { MouseEvent } from 'react';

/**
 * Spawns a material-style ripple inside the clicked element (requires a
 * `position: relative; overflow: hidden` container such as `.btn-shine`).
 */
export function triggerRipple(event: MouseEvent<HTMLElement>) {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;

    const span = document.createElement('span');
    span.className = 'ripple';
    span.style.width = `${size}px`;
    span.style.height = `${size}px`;
    span.style.left = `${event.clientX - rect.left - size / 2}px`;
    span.style.top = `${event.clientY - rect.top - size / 2}px`;

    el.appendChild(span);
    span.addEventListener('animationend', () => span.remove(), { once: true });
}
