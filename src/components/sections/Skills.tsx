'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import styles from './Skills.module.css';
import { useContent } from '@/lib/content';
import { sortByOrder } from '@/lib/normalize';
import { isLand } from '@/lib/worldMask';

/** Horizontal speed range of the skill pills, in px per second. */
const MIN_SPEED = 18;
const MAX_SPEED = 40;
/** How strongly pills drift back toward their home height, so they stay in a band. */
const LANE_PULL = 1.2;
const LANE_DAMPING = 0.96;
const EDGE_PAD = 6;
/** Number of skills on the globe at once. */
const VISIBLE_COUNT = 5;
/** A pill that has bounced off other pills this many times is swapped for a skill not shown yet. */
const REPLACE_AFTER_HITS = 3;
/** Degrees between dots on the globe. */
const DOT_STEP = 3;
/** Rotation speed of the binary globe, in radians per second. */
const GLOBE_SPEED = 0.12;
const FALLBACK_COLOR = '#64ffda';

/** Draws a rotating globe where only land is filled with alternating 1s and 0s. */
function drawGlobe(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, color: string) {
    ctx.clearRect(0, 0, width, height);
    const radius = Math.min(width, height) * 0.36;
    const cx = width / 2;
    const cy = height / 2;
    const rotation = time * GLOBE_SPEED;

    ctx.font = `${Math.max(7, radius * 0.07)}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;

    let row = 0;
    for (let lat = -87; lat <= 87; lat += DOT_STEP, row++) {
        const latRad = (lat * Math.PI) / 180;
        const cosLat = Math.cos(latRad);
        const y = Math.sin(latRad);
        // Spread dots evenly across the sphere: fewer per row near the poles.
        const count = Math.max(1, Math.round((360 * cosLat) / DOT_STEP));
        for (let k = 0; k < count; k++) {
            const angle = (k / count) * Math.PI * 2 + rotation;
            const x = cosLat * Math.sin(angle);
            const z = cosLat * Math.cos(angle);
            if (z < -0.05) continue; // back side of the globe is hidden
            const lonDeg = (((angle * 180) / Math.PI + 180) % 360 + 360) % 360 - 180;
            if (!isLand(lat, lonDeg)) continue;
            ctx.globalAlpha = 0.25 + 0.75 * Math.max(0, z);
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

interface SkillItem {
    key: string;
    name: string;
    iconUrl: string;
    /** Proficiency 0–100. Undefined for skills that only come from a certificate. */
    level?: number;
}

/** Physics state of one pill, in px relative to the stage. */
interface Body {
    x: number;
    y: number;
    vx: number;
    vy: number;
    w: number;
    h: number;
    laneY: number;
    /** Number of new pill-on-pill collisions since the last swap. */
    hits: number;
    /** Pills this one is currently overlapping (so one contact counts once). */
    contacts: Set<Body>;
    /** Frames to wait before re-measuring after this pill's skill changed. */
    remeasure: number;
}

/** Which skills are on the globe, and which have already been shown in this round. */
interface Rotation {
    source: SkillItem[];
    slots: SkillItem[];
    presented: string[];
}

function startRotation(source: SkillItem[]): Rotation {
    const slots = source.slice(0, VISIBLE_COUNT);
    return { source, slots, presented: slots.map((item) => item.key) };
}

/** Swaps one slot for a skill that has not been presented yet (starting a new round when all have). */
function replaceSlot(prev: Rotation, slotIndex: number): Rotation {
    const onScreen = new Set(prev.slots.filter((_, i) => i !== slotIndex).map((item) => item.key));
    let presented = new Set(prev.presented);
    let candidates = prev.source.filter((item) => !presented.has(item.key) && !onScreen.has(item.key));
    if (candidates.length === 0) {
        // Everyone has been shown: start a new round, keeping the pills still on screen out of the pool.
        presented = new Set(onScreen);
        candidates = prev.source.filter((item) => !onScreen.has(item.key));
    }
    if (candidates.length === 0) return prev;
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    presented.add(next.key);
    return {
        ...prev,
        slots: prev.slots.map((item, i) => (i === slotIndex ? next : item)),
        presented: Array.from(presented),
    };
}


export default function Skills() {
    const { skills, certificates } = useContent();
    const reduceMotion = useReducedMotion();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const elRefs = useRef<(HTMLDivElement | null)[]>([]);
    const bodiesRef = useRef<Body[]>([]);

    // Skills from the Skills collection, then any skill earned from a visible certificate
    // that isn't already listed (matched case-insensitively).
    const items = useMemo<SkillItem[]>(() => {
        const seen = new Set<string>();
        const result: SkillItem[] = [];

        for (const skill of sortByOrder(skills.filter((item) => item.visible))) {
            const key = skill.name.trim().toLowerCase();
            if (!key || seen.has(key)) continue;
            seen.add(key);
            result.push({ key, name: skill.name, iconUrl: skill.iconUrl, level: skill.level });
        }

        for (const cert of sortByOrder(certificates.filter((item) => item.visible))) {
            for (const name of cert.skills) {
                const key = name.trim().toLowerCase();
                if (!key || seen.has(key)) continue;
                seen.add(key);
                result.push({ key, name: name.trim(), iconUrl: '' });
            }
        }
        return result;
    }, [skills, certificates]);

    // Restart the rotation whenever the source skills change (adjusting state during render).
    const [rotation, setRotation] = useState<Rotation>(() => startRotation(items));
    let current = rotation;
    if (rotation.source !== items) {
        current = startRotation(items);
        setRotation(current);
    }
    const slots = current.slots;

    // The animation reads the current slots from a ref so swaps don't restart it.
    const slotsRef = useRef<SkillItem[]>(slots);
    useEffect(() => {
        slotsRef.current = slots;
    }, [slots]);

    const slotCount = slots.length;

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

        // Build bodies on first run; existing bodies keep their position and speed.
        const measureBodies = () => {
            const count = slotsRef.current.length;
            const previous = bodiesRef.current;
            bodiesRef.current = Array.from({ length: count }, (_, i) => {
                const el = elRefs.current[i];
                const w = el?.offsetWidth ?? 100;
                const h = el?.offsetHeight ?? 40;
                const laneY = height * (0.2 + 0.6 * ((i * 0.618) % 1));
                const old = previous[i];
                if (old) {
                    // Fill in fields missing from bodies created by an earlier version (e.g. during hot reload).
                    return {
                        ...old,
                        w,
                        h,
                        laneY,
                        hits: old.hits ?? 0,
                        contacts: old.contacts ?? new Set<Body>(),
                        remeasure: old.remeasure ?? 0,
                    };
                }
                const speed = MIN_SPEED + (((i * 37) % 100) / 100) * (MAX_SPEED - MIN_SPEED);
                return {
                    x: width * ((i + 0.5) / Math.max(count, 1)),
                    y: laneY,
                    vx: i % 2 === 0 ? speed : -speed,
                    vy: 0,
                    w,
                    h,
                    laneY,
                    hits: 0,
                    contacts: new Set<Body>(),
                    remeasure: 0,
                };
            });
        };

        const resize = () => {
            const rect = stage.getBoundingClientRect();
            const prevW = width;
            const prevH = height;
            width = rect.width;
            height = rect.height;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (prevW > 0 && prevH > 0) {
                for (const b of bodiesRef.current) {
                    b.x *= width / prevW;
                    b.y *= height / prevH;
                }
            }
            measureBodies();
        };
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(stage);

        const requestReplace = (slotIndex: number) => {
            setRotation((prev) => replaceSlot(prev, slotIndex));
        };

        const place = () => {
            bodiesRef.current.forEach((b, i) => {
                const el = elRefs.current[i];
                if (!el) return;
                if (b.remeasure > 0) {
                    b.remeasure -= 1;
                    if (b.remeasure === 0) {
                        b.w = el.offsetWidth;
                        b.h = el.offsetHeight;
                    }
                }
                el.style.transform = `translate3d(${b.x - b.w / 2}px, ${b.y - b.h / 2}px, 0)`;
                el.style.zIndex = `${Math.round(b.y)}`;
            });
        };

        const step = (dt: number) => {
            const bodies = bodiesRef.current;

            for (const b of bodies) {
                b.x += b.vx * dt;
                b.y += b.vy * dt;
                // Gentle spring back toward the home band, so pills stay around the globe's middle.
                b.vy += (b.laneY - b.y) * LANE_PULL * dt;
                b.vy *= LANE_DAMPING;

                const minX = b.w / 2 + EDGE_PAD;
                const maxX = width - b.w / 2 - EDGE_PAD;
                if (b.x < minX) {
                    b.x = minX;
                    b.vx = Math.abs(b.vx);
                } else if (b.x > maxX) {
                    b.x = Math.max(minX, maxX);
                    b.vx = -Math.abs(b.vx);
                }
                const minY = b.h / 2 + EDGE_PAD;
                const maxY = height - b.h / 2 - EDGE_PAD;
                if (b.y < minY) {
                    b.y = minY;
                    b.vy = Math.abs(b.vy);
                } else if (b.y > maxY) {
                    b.y = Math.max(minY, maxY);
                    b.vy = -Math.abs(b.vy);
                }
            }

            // Pill-on-pill bounces: resolve the box overlap along the shallower axis and swap velocities.
            for (let i = 0; i < bodies.length; i++) {
                for (let j = i + 1; j < bodies.length; j++) {
                    const a = bodies[i];
                    const c = bodies[j];
                    const dx = c.x - a.x;
                    const dy = c.y - a.y;
                    const overlapX = (a.w + c.w) / 2 - Math.abs(dx);
                    const overlapY = (a.h + c.h) / 2 - Math.abs(dy);
                    if (overlapX <= 0 || overlapY <= 0) {
                        a.contacts.delete(c);
                        c.contacts.delete(a);
                        continue;
                    }
                    if (!a.contacts.has(c)) {
                        a.contacts.add(c);
                        c.contacts.add(a);
                        a.hits += 1;
                        c.hits += 1;
                    }

                    if (overlapX < overlapY) {
                        const approaching = dx >= 0 ? a.vx > c.vx : a.vx < c.vx;
                        const push = overlapX / 2;
                        if (dx >= 0) {
                            a.x -= push;
                            c.x += push;
                        } else {
                            a.x += push;
                            c.x -= push;
                        }
                        if (approaching) {
                            const t = a.vx;
                            a.vx = c.vx;
                            c.vx = t;
                        }
                    } else {
                        const approaching = dy >= 0 ? a.vy > c.vy : a.vy < c.vy;
                        const push = overlapY / 2;
                        if (dy >= 0) {
                            a.y -= push;
                            c.y += push;
                        } else {
                            a.y += push;
                            c.y -= push;
                        }
                        if (approaching) {
                            const t = a.vy;
                            a.vy = c.vy;
                            c.vy = t;
                        }
                    }
                }
            }

            // After enough collisions, a pill is swapped for a skill that hasn't been shown yet.
            bodies.forEach((b, i) => {
                if (b.hits < REPLACE_AFTER_HITS) return;
                b.hits = 0;
                b.contacts.forEach((other) => other.contacts.delete(b));
                b.contacts.clear();
                b.remeasure = 2; // measure the new skill's pill once React has rendered it
                requestReplace(i);
            });
        };

        if (reduceMotion) {
            drawGlobe(ctx, width, height, 0, color);
            place();
            return () => observer.disconnect();
        }

        let elapsed = 0;
        let frame = 0;
        let last = performance.now();
        const render = (now: number) => {
            const dt = Math.min((now - last) / 1000, 0.05);
            last = now;
            elapsed += dt;
            step(dt);
            drawGlobe(ctx, width, height, elapsed, color);
            place();
            frame = requestAnimationFrame(render);
        };
        frame = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, [reduceMotion, slotCount]);

    if (slots.length === 0) {
        return <p className="text-lg opacity-70 font-mono">No skills to display yet.</p>;
    }

    return (
        <div className={styles.wrapper}>
            <div ref={stageRef} className={styles.stage}>
                <canvas ref={canvasRef} className={styles.globe} aria-hidden="true" />
                {slots.map((item, index) => (
                    <div
                        key={index}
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
