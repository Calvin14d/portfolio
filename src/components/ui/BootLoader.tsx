'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import styles from './BootLoader.module.css';

interface BootLoaderProps {
    /** Fired as soon as the overlay starts fading away, so the page can animate in. */
    onComplete: () => void;
}

const BINARY_ROWS = [
    '10101010 01100011 10100101 01001111 11010010 00110101 10101010 01100011',
    '01010101 10011100 01011010 10110000 00101101 11001010 01010101 10011100',
    '11001010 00110101 10101010 01100011 01010101 10011100 01011010 10110000',
    '00110101 10101010 01010101 10011100 01100011 10100101 11001010 00110101',
    '10100101 01001111 11010010 00110101 01010101 10011100 10101010 01100011',
    '01100011 10100101 01001111 11010010 00110101 10101010 01010101 10011100',
    '10011100 01011010 10110000 00101101 11001010 10101010 01100011 10100101',
];

const FLIP_DURATION_MS = 700; // keep in sync with the leaving transition
const BOOT_DURATION_MS = 2800; // measured from the loader's first paint

export default function BootLoader({ onComplete }: BootLoaderProps) {
    const [leaving, setLeaving] = useState(false);
    const [gone, setGone] = useState(false);
    const finishRef = useRef<() => void>(() => {});
    const onCompleteRef = useRef(onComplete);

    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {
        let removeTimer: ReturnType<typeof setTimeout> | undefined;
        let finished = false;
        const prevOverflow = document.body.style.overflow;

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion) {
            const frame = requestAnimationFrame(() => {
                onCompleteRef.current();
                setGone(true);
            });
            return () => cancelAnimationFrame(frame);
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') finish();
        };

        function finish() {
            if (finished) return;
            finished = true;
            window.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = prevOverflow;
            onCompleteRef.current();
            setLeaving(true);
            removeTimer = setTimeout(() => setGone(true), FLIP_DURATION_MS);
            finishRef.current = () => {};
        }

        finishRef.current = finish;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKeyDown);
        // The CSS boot starts at the loader's first paint; align the JS timer
        // with how far the animation already got while the bundle hydrated.
        const fcp = performance
            .getEntriesByType('paint')
            .find((entry) => entry.name === 'first-contentful-paint');
        const paintStart = fcp?.startTime ?? 0;
        const elapsed = Math.min(Math.max(0, performance.now() - paintStart), BOOT_DURATION_MS);
        const remaining = Math.max(350, BOOT_DURATION_MS - elapsed);
        const bootTimer = setTimeout(finish, remaining);

        return () => {
            clearTimeout(bootTimer);
            clearTimeout(removeTimer);
            window.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = prevOverflow;
        };
    }, []);

    if (gone) return null;

    return (
        <div
            className={styles.loader}
            data-boot-loader
            data-leaving={leaving ? 'true' : 'false'}
            role="status"
            aria-live="polite"
            aria-label="Booting the Code Monarch terminal"
        >
            <div className={styles.grid} aria-hidden="true" />
            <div className={styles.scanlines} aria-hidden="true" />

            <div className={styles.window}>
                <div className={styles.titlebar}>
                    <span className={styles.dots} aria-hidden="true">
                        <span className={`${styles.dot} ${styles.dotRed}`} />
                        <span className={`${styles.dot} ${styles.dotYellow}`} />
                        <span className={`${styles.dot} ${styles.dotGreen}`} />
                    </span>
                    <span className={styles.title}>visitor@code-monarch: ~ — boot sequence</span>
                </div>

                <div className={styles.body}>
                    <p className={`${styles.line} ${styles.line1}`}>
                        <span className={styles.prompt}>visitor@code-monarch:~$</span>{' '}
                        <span className={`${styles.command} ${styles.cmd1}`}>open terminal</span>
                    </p>

                    <p className={`${styles.line} ${styles.line2}`}>
                        <span className={styles.ok}>[ ok ]</span> terminal session opened — tty0
                        connected
                    </p>

                    <p className={`${styles.line} ${styles.line3}`}>
                        <span className={styles.prompt}>visitor@code-monarch:~$</span>{' '}
                        <span className={`${styles.command} ${styles.cmd2}`}>
                            search &quot;code monarch&quot;
                        </span>
                    </p>

                    <p className={`${styles.line} ${styles.line4}`}>
                        <span className={styles.accent}>➜</span> found:{' '}
                        <span className={styles.highlight}>code_monarch</span> — Calvin Karuga
                    </p>

                    <p className={`${styles.line} ${styles.line5}`}>
                        <span className={styles.net}>[ net ]</span> routing packet 10101010 →
                        server 0x7F ...
                    </p>

                    <div className={styles.transfer} aria-hidden="true">
                        <div className={styles.binary}>
                            {BINARY_ROWS.map((row, index) => (
                                <div
                                    key={index}
                                    className={styles.binaryRow}
                                    style={{ '--i': index } as CSSProperties}
                                >
                                    {row}&nbsp;&nbsp;{row}
                                </div>
                            ))}
                        </div>

                        <div className={styles.server}>
                            <div className={styles.rack}>
                                <span className={styles.unit} />
                                <span className={styles.unit} />
                                <span className={styles.unit} />
                            </div>
                            <span className={styles.serverLabel}>SERVER · 0x7F</span>
                        </div>
                    </div>

                    <div className={styles.progressRow}>
                        <span className={styles.uplink}>uplink</span>
                        <span className={styles.progress}>
                            <span className={styles.progressFill} />
                        </span>
                        <span className={styles.status}>200 OK</span>
                    </div>

                    <p className={`${styles.line} ${styles.done}`}>
                        <span className={styles.accent}>➜</span> ACCESS GRANTED · welcome to Code
                        Monarch
                        <span className={styles.doneCursor} aria-hidden="true" />
                    </p>
                </div>
            </div>

            <button
                type="button"
                className={styles.skip}
                onClick={() => finishRef.current()}
            >
                Skip intro <kbd>esc</kbd>
            </button>
        </div>
    );
}
