'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import styles from './Skills.module.css';
import { useContent } from '@/lib/content';
import { EASE_OUT_EXPO } from '@/lib/motion';

export default function Skills() {
    const { skills } = useContent();
    const visibleSkills = skills.filter((skill) => skill.visible);
    const reduceMotion = useReducedMotion();

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'touch') return;
        const el = event.currentTarget;
        const rect = el.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;

        el.style.setProperty('--mx', `${px * 100}%`);
        el.style.setProperty('--my', `${py * 100}%`);
        el.style.setProperty('--ry', `${(px - 0.5) * 16}deg`);
        el.style.setProperty('--rx', `${(0.5 - py) * 16}deg`);
    };

    const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
        const el = event.currentTarget;
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
    };

    return (
        <div className="flex justify-center items-center w-full">
            {visibleSkills.length === 0 ? (
                <p className="text-lg opacity-70 font-mono">No skills to display yet.</p>
            ) : (
                <div className={styles.dashboard}>
                    {visibleSkills.map((skill, index) => (
                        <motion.div
                            key={skill.id}
                            className={styles.tileWrap}
                            initial={reduceMotion ? false : { opacity: 0, y: 26, scale: 0.9 }}
                            whileInView={
                                reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }
                            }
                            viewport={{ once: true, amount: 0.35 }}
                            transition={{
                                duration: 0.45,
                                delay: Math.min(index * 0.06, 0.55),
                                ease: EASE_OUT_EXPO,
                            }}
                        >
                            <div
                                className={styles.tile}
                                data-terminal={skill.terminalText}
                                onPointerMove={handlePointerMove}
                                onPointerLeave={handlePointerLeave}
                            >
                                {skill.iconUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={skill.iconUrl} alt={skill.name} />
                                ) : (
                                    <div className={`text-4xl mb-2 ${styles.fallbackIcon}`}>⚡</div>
                                )}
                                <span>{skill.name}</span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
