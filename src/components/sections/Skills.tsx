'use client';

import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import styles from './Skills.module.css';
import { useContent } from '@/lib/content';
import { sortByOrder } from '@/lib/normalize';
import { EASE_OUT_EXPO } from '@/lib/motion';
import type { Skill } from '@/lib/types';

interface SkillGroup {
    category: string;
    skills: Skill[];
}

export default function Skills() {
    const { skills } = useContent();
    const reduceMotion = useReducedMotion();

    // Group visible skills by category, keeping the order skills appear in.
    const groups = useMemo<SkillGroup[]>(() => {
        const visible = sortByOrder(skills.filter((skill) => skill.visible));
        const byCategory = new Map<string, Skill[]>();
        for (const skill of visible) {
            const list = byCategory.get(skill.category) ?? [];
            list.push(skill);
            byCategory.set(skill.category, list);
        }
        return Array.from(byCategory, ([category, items]) => ({ category, skills: items }));
    }, [skills]);

    const marqueeSkills = useMemo(
        () => sortByOrder(skills.filter((skill) => skill.visible)),
        [skills],
    );

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'touch') return;
        const el = event.currentTarget;
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
        el.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`);
    };

    const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
        const el = event.currentTarget;
        el.style.setProperty('--mx', '50%');
        el.style.setProperty('--my', '50%');
    };

    if (groups.length === 0) {
        return <p className="text-lg opacity-70 font-mono">No skills to display yet.</p>;
    }

    return (
        <div className={styles.wrapper}>
            <div className={styles.grid}>
                {groups.map((group, groupIndex) => (
                    <motion.div
                        key={group.category}
                        className={styles.card}
                        onPointerMove={handlePointerMove}
                        onPointerLeave={handlePointerLeave}
                        initial={reduceMotion ? false : { opacity: 0, y: 30 }}
                        whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                            duration: 0.55,
                            delay: Math.min(groupIndex * 0.1, 0.4),
                            ease: EASE_OUT_EXPO,
                        }}
                    >
                        <h3 className={styles.cardTitle}>{group.category}</h3>
                        <div className={styles.skillList}>
                            {group.skills.map((skill, index) => (
                                <div key={skill.id} className={styles.skillRow}>
                                    <div className={styles.skillHeading}>
                                        {skill.iconUrl ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={skill.iconUrl}
                                                alt={skill.name}
                                                className={styles.skillIcon}
                                            />
                                        ) : (
                                            <span className={styles.skillIconFallback}>⚡</span>
                                        )}
                                        <span className={styles.skillName}>{skill.name}</span>
                                        <span className={styles.skillLevel}>{skill.level}%</span>
                                    </div>
                                    <div
                                        className={styles.barTrack}
                                        role="img"
                                        aria-label={`${skill.name} proficiency ${skill.level} percent`}
                                    >
                                        <motion.div
                                            className={styles.barFill}
                                            initial={{ width: 0 }}
                                            whileInView={{ width: `${skill.level}%` }}
                                            viewport={{ once: true, amount: 0.4 }}
                                            transition={{
                                                duration: reduceMotion ? 0 : 1,
                                                delay: reduceMotion ? 0 : 0.2 + index * 0.1,
                                                ease: EASE_OUT_EXPO,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Infinite marquee of every visible skill */}
            <div className={styles.marquee} aria-hidden="true">
                <div className={styles.marqueeTrack}>
                    {[0, 1].map((copy) => (
                        <div key={copy} className={styles.marqueeChunk}>
                            {marqueeSkills.map((skill) => (
                                <span key={`${copy}-${skill.id}`} className={styles.marqueeItem}>
                                    {skill.iconUrl ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={skill.iconUrl} alt="" className={styles.marqueeIcon} />
                                    ) : null}
                                    {skill.name}
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
