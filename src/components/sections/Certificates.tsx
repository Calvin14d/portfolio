'use client';

import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import styles from './Certificates.module.css';
import { useContent } from '@/lib/content';
import { sortByOrder } from '@/lib/normalize';
import { EASE_OUT_EXPO } from '@/lib/motion';

/** Shows up to `count` skills; when there are more, one chip swaps for the next skill every `intervalMs`. */
function SkillChips({ skills, count, intervalMs }: { skills: string[]; count: number; intervalMs: number }) {
    const reduceMotion = useReducedMotion();
    const [start, setStart] = useState(0);
    const rotates = skills.length > count;

    useEffect(() => {
        if (!rotates || reduceMotion) return;
        const id = window.setInterval(() => setStart((s) => (s + 1) % skills.length), intervalMs);
        return () => window.clearInterval(id);
    }, [rotates, reduceMotion, skills.length, intervalMs]);

    const shown = rotates
        ? Array.from({ length: count }, (_, i) => skills[(start + i) % skills.length])
        : skills;

    return (
        <ul className={styles.skills} aria-label={`Skills earned: ${skills.join(', ')}`}>
            {shown.map((skill, i) => (
                <li key={`${start}-${i}-${skill}`} className={styles.skill}>
                    {skill}
                </li>
            ))}
        </ul>
    );
}

export default function Certificates() {
    const { certificates, site } = useContent();
    const reduceMotion = useReducedMotion();
    const chips = site.display.certificateChips;
    const chipCount = Math.max(1, Math.round(chips.perCard));
    const chipIntervalMs = Math.max(500, chips.intervalSeconds * 1000);
    const visible = sortByOrder(certificates.filter((cert) => cert.visible));

    if (visible.length === 0) {
        return <p className="text-lg opacity-70 font-mono">No certificates to display yet.</p>;
    }

    return (
        <div className={styles.grid}>
            {visible.map((cert, index) => {
                const external = /^https?:\/\//i.test(cert.badgeUrl);
                return (
                    <motion.div
                        key={cert.id}
                        className={styles.card}
                        initial={reduceMotion ? false : { opacity: 0, y: 30 }}
                        whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                            duration: 0.55,
                            delay: Math.min(index * 0.1, 0.4),
                            ease: EASE_OUT_EXPO,
                        }}
                    >
                        <div className={styles.badgeWrap}>
                            {cert.imageUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={cert.imageUrl} alt={cert.title} className={styles.badge} />
                            ) : (
                                <div className={styles.badgeFallback}>
                                    <i className="bx bx-award"></i>
                                </div>
                            )}
                        </div>
                        <div className={styles.body}>
                            <h3 className={styles.title}>{cert.title}</h3>
                            {cert.issuer ? <p className={styles.issuer}>{cert.issuer}</p> : null}
                            {cert.issuedDate ? (
                                <p className={styles.date}>
                                    <i className="bx bx-calendar"></i>
                                    {cert.issuedDate}
                                </p>
                            ) : null}
                            {cert.skills.length > 0 ? <SkillChips skills={cert.skills} count={chipCount} intervalMs={chipIntervalMs} /> : null}
                            {cert.badgeUrl ? (
                                <a
                                    href={cert.badgeUrl}
                                    target={external ? '_blank' : undefined}
                                    rel={external ? 'noopener noreferrer' : undefined}
                                    className={styles.link}
                                >
                                    Verify on Credly <i className="bx bx-link-external"></i>
                                </a>
                            ) : null}
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}
