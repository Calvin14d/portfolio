'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import styles from './Certificates.module.css';
import { useContent } from '@/lib/content';
import { sortByOrder } from '@/lib/normalize';
import { EASE_OUT_EXPO } from '@/lib/motion';

export default function Certificates() {
    const { certificates } = useContent();
    const reduceMotion = useReducedMotion();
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
                            {cert.skills.length > 0 ? (
                                <ul className={styles.skills} aria-label="Skills earned">
                                    {cert.skills.map((skill) => (
                                        <li key={skill} className={styles.skill}>
                                            {skill}
                                        </li>
                                    ))}
                                </ul>
                            ) : null}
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
