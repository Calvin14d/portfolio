'use client';

/**
 * Lightweight, shared scroll-activity tracker.
 *
 * While the page is actively scrolling it:
 *  - sets `data-scrolling="true"` on <html>, so CSS can pause ambient
 *    animations and expensive backdrop blur while frames are moving;
 *  - notifies JS subscribers (e.g. Typed.js instances) so they can pause
 *    DOM-mutating loops until scrolling settles.
 */
type ScrollListener = (scrolling: boolean) => void;

const IDLE_DELAY_MS = 150;

const listeners = new Set<ScrollListener>();
let scrolling = false;
let idleTimer: number | null = null;
let listening = false;

function setScrolling(next: boolean) {
    if (scrolling === next) return;
    scrolling = next;
    if (next) {
        document.documentElement.dataset.scrolling = 'true';
    } else {
        delete document.documentElement.dataset.scrolling;
    }
    listeners.forEach((listener) => listener(next));
}

function handleScroll() {
    setScrolling(true);
    if (idleTimer !== null) window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
        idleTimer = null;
        setScrolling(false);
    }, IDLE_DELAY_MS);
}

function startListening() {
    if (listening || typeof window === 'undefined') return;
    listening = true;
    window.addEventListener('scroll', handleScroll, { passive: true });
}

function stopListening() {
    if (!listening) return;
    listening = false;
    window.removeEventListener('scroll', handleScroll);
    if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
        idleTimer = null;
    }
    setScrolling(false);
}

/** Subscribe to scroll start/stop. Returns an unsubscribe function. */
export function subscribeScrollActivity(listener: ScrollListener): () => void {
    startListening();
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
        if (listeners.size === 0) stopListening();
    };
}

/** Synchronous snapshot for effects that run between scroll events. */
export function isPageScrolling(): boolean {
    return scrolling;
}
