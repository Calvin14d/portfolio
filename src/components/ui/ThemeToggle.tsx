'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

type ViewTransition = {
    ready: Promise<void>;
    finished: Promise<void>;
    updateCallbackDone: Promise<void>;
    skipTransition: () => void;
};

type DocumentWithViewTransition = Document & {
    startViewTransition?: (callback: () => void) => ViewTransition;
};

export default function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only mount check for theme toggle
        setMounted(true);
    }, []);

    if (!mounted) return null;

    const toggleTheme = (event: React.MouseEvent<HTMLButtonElement>) => {
        const nextTheme = theme === 'dark' ? 'light' : 'dark';
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const doc = document as DocumentWithViewTransition;

        if (!doc.startViewTransition || reduceMotion) {
            setTheme(nextTheme);
            return;
        }

        // Circular reveal expanding from the toggle button.
        const rect = event.currentTarget.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const radius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y),
        );

        const transition = doc.startViewTransition(() => {
            flushSync(() => setTheme(nextTheme));
        });

        transition.ready
            .then(() => {
                document.documentElement.animate(
                    {
                        clipPath: [
                            `circle(0px at ${x}px ${y}px)`,
                            `circle(${radius}px at ${x}px ${y}px)`,
                        ],
                    },
                    {
                        duration: 550,
                        easing: 'ease-in-out',
                        pseudoElement: '::view-transition-new(root)',
                    },
                );
            })
            .catch(() => {
                // Transition was skipped by the browser; theme already changed.
            });
    };

    return (
        <button
            onClick={toggleTheme}
            className="ml-8 text-3xl text-[var(--main-color)] border-2 border-[var(--main-color)] rounded-full w-12 h-12 flex items-center justify-center transition-all duration-300 hover:bg-[var(--main-color)] hover:text-[var(--background)] hover:shadow-[0_0_15px_var(--main-color)] hover:scale-105 active:scale-95"
            aria-label="Toggle Theme"
        >
            <i
                className={`bx ${theme === 'dark' ? 'bx-sun' : 'bx-moon'} transition-transform duration-500`}
            ></i>
        </button>
    );
}
