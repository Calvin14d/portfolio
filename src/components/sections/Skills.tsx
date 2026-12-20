'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import styles from './Skills.module.css';
import { useContent } from '@/lib/content';
import { sortByOrder } from '@/lib/normalize';

/** Angular speed of the orbiting skills, in radians per second. */
const ORBIT_SPEED = 0.35;
/** Rotation speed of the binary globe, in radians per second. */
const GLOBE_SPEED = 0.12;
const FALLBACK_COLOR = '#64ffda';

interface OrbitItem {
    key: string;
    name: string;
    iconUrl: string;
    /** Proficiency 0–100. Undefined for skills that only come from a certificate. */
    level?: number;
    ring: 0 | 1;
    phase: number;
    direction: 1 | -1;
}

/** Draws a rotating sphere made of alternating 1s and 0s on the canvas. */
function drawGlobe(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, color: string) {
    ctx.clearRect(0, 0, width, height);
    const radius = Math.min(width, height) * 0.36;
    const cx = width / 2;
    const cy = height / 2;
    const rotation = time * GLOBE_SPEED;
    const latStep = 9;
    const lonStep = 8;

    ctx.font = `${Math.max(9, radius * 0.075)}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;

    let row = 0;
    for (let lat = -80; lat <= 80; lat += latStep, row++) {
        const latRad = (lat * Math.PI) / 180;
        const cosLat = Math.cos(latRad);
        const y = Math.sin(latRad);
        const count = Math.max(4, Math.round((360 * cosLat) / lonStep));
        for (let k = 0; k < count; k++) {
            const lon = (k / count) * Math.PI * 2 + rotation;
            const x = cosLat * Math.sin(lon);
            const z = cosLat * Math.cos(lon);
            if (z < -0.05) continue; // back side of the globe is hidden
            ctx.globalAlpha = 0.2 + 0.8 * Math.max(0, z);
            const digit = (row + k) % 2 === 0 ? '1' : '0';
            ctx.fillText(digit, cx + x * radius, cy - y * radius);
        }
    }

    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
}

export default function Skills() {
    const { skills, certificates } = useContent();
    const reduceMotion = useReducedMotion();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const elRefs = useRef<(HTMLDivElement | null)[]>([]);
    const itemsRef = useRef<OrbitItem[]>([]);

    // Skills from the Skills collection, then any skill earned from a visible certificate
    // that isn't already listed (matched case-insensitively).
    const items = useMemo<OrbitItem[]>(() => {
        const seen = new Set<string>();
        const entries: Array<Pick<OrbitItem, 'name' | 'iconUrl' | 'level'>> = [];

        for (const skill of sortByOrder(skills.filter((item) => item.visible))) {
            const key = skill.name.trim().toLowerCase();
            if (!key || seen.has(key)) continue;
            seen.add(key);
            entries.push({ name: skill.name, iconUrl: skill.iconUrl, level: skill.level });
        }

        for (const cert of sortByOrder(certificates.filter((item) => item.visible))) {
            for (const name of cert.skills) {
                const key = name.trim().toLowerCase();
                if (!key || seen.has(key)) continue;
                seen.add(key);
                entries.push({ name: name.trim(), iconUrl: '' });
            }
        }

        const count = Math.max(entries.length, 1);
        return entries.map((entry, index) => ({
            ...entry,
            key: entry.name.toLowerCase(),
            // Alternate between an inner and an outer orbit so pills don't pile up.
            ring: (index % 2) as 0 | 1,
            phase: (index / count) * Math.PI * 2 + (index % 2) * 0.5,
            direction: index % 4 < 2 ? 1 : -1,
        }));
    }, [skills, certificates]);

    useEffect(() => {
        itemsRef.current = items;
    }, [items]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const stage = stageRef.current;
        if (!canvas || !stage) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const color =
            getComputedStyle(document.documentElement).getPropertyValue('--main-color').trim() || FALLBACK_COLOR;
        const dpr = window.devicePixelRatio || 1;
        let width = 0;
        let height = 0;

        const resize = () => {
            const rect = stage.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(stage);

        let elapsed = 0;
        let frame = 0;
        let last = performance.now();

        const placeItems = () => {
            itemsRef.current.forEach((item, index) => {
                const el = elRefs.current[index];
                if (!el) return;
                const angle = item.phase + elapsed * ORBIT_SPEED * item.direction;
                const rx = item.ring === 0 ? 38 : 47;
                const ry = item.ring === 0 ? 30 : 39;
                const x = 50 + rx * Math.cos(angle);
                const y = 50 + ry * Math.sin(angle);
                // sin > 0 means the pill is in front of the globe.
                const depth = (Math.sin(angle) + 1) / 2;
                el.style.left = `${x}%`;
                el.style.top = `${y}%`;
                el.style.opacity = `${0.35 + 0.65 * depth}`;
                el.style.zIndex = `${Math.round(depth * 100)}`;
                el.style.transform = `translate(-50%, -50%) scale(${0.78 + 0.32 * depth})`;
            });
        };

        const render = (now: number) => {
            const dt = (now - last) / 1000;
            last = now;
            elapsed += dt;
            drawGlobe(ctx, width, height, elapsed, color);
            placeItems();
            frame = requestAnimationFrame(render);
        };

        if (reduceMotion) {
            drawGlobe(ctx, width, height, 0, color);
            placeItems();
        } else {
            frame = requestAnimationFrame(render);
        }

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, [reduceMotion, items]);

    if (items.length === 0) {
        return <p className="text-lg opacity-70 font-mono">No skills to display yet.</p>;
    }

    return (
        <div className={styles.wrapper}>
            <div ref={stageRef} className={styles.stage}>
                <canvas ref={canvasRef} className={styles.globe} aria-hidden="true" />
                {items.map((item, index) => (
                    <div
                        key={item.key}
                        ref={(el) => {
                            elRefs.current[index] = el;
                        }}
                        className={styles.pill}
                        title={item.level !== undefined ? `${item.name} · ${item.level}%` : item.name}
                    >
                        {item.iconUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.iconUrl} alt="" className={styles.pillIcon} />
                        ) : (
                            <span className={styles.pillFallback} aria-hidden="true">
                                ⚡
                            </span>
                        )}
                        <span className={styles.pillName}>{item.name}</span>
                        {item.level !== undefined ? (
                            <>
                                <span className={styles.pillLevel}>{item.level}%</span>
                                <span className={styles.pillBar} aria-hidden="true">
                                    <span className={styles.pillBarFill} style={{ width: `${item.level}%` }} />
                                </span>
                            </>
                        ) : (
                            <span className={styles.pillLevel}>Certified</span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
