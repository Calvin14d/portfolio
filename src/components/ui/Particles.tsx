'use client';

import { useEffect, useRef } from 'react';

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
}

export default function Particles() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Read the main theme color from CSS variables once and refresh it when
        // the theme class changes (avoids getComputedStyle on every frame).
        const readMainColor = () =>
            getComputedStyle(document.documentElement)
                .getPropertyValue('--main-color')
                .trim() || '#00ff41';

        let mainColor = readMainColor();
        const themeObserver = new MutationObserver(() => {
            mainColor = readMainColor();
        });
        themeObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class', 'style'],
        });

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const isSmall = window.innerWidth < 768;
        const particleCount = isSmall ? 36 : 60;
        const connectionDistance = isSmall ? 110 : 145;
        const maxDistanceSq = connectionDistance * connectionDistance;
        const particles: Particle[] = [];

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 1,
                vy: (Math.random() - 0.5) * 1,
                size: Math.random() * 2 + 1,
            });
        }

        // Pause the ambient layers while the page is actively scrolling so
        // the scroll sequence canvas gets the whole frame budget.
        let lastScrollAt = -Infinity;
        const markScroll = () => {
            lastScrollAt = performance.now();
        };
        window.addEventListener('scroll', markScroll, { passive: true });

        let animId = 0;
        let lastFrame = 0;
        const frameInterval = 1000 / 24; // Ambient dots look fine at 24 FPS.

        const draw = (timestamp: number) => {
            animId = requestAnimationFrame(draw);

            if (document.hidden) return;
            if (timestamp - lastFrame < frameInterval) return;
            if (timestamp - lastScrollAt < 140) return;
            lastFrame = timestamp;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Update positions and batch all dots into a single fill pass.
            ctx.beginPath();
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

                ctx.moveTo(p.x + p.size, p.y);
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            }
            ctx.fillStyle = mainColor;
            ctx.fill();

            ctx.lineWidth = 0.5;
            ctx.strokeStyle = mainColor;
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dx = p.x - p2.x;
                    const dy = p.y - p2.y;
                    if (Math.abs(dx) > connectionDistance || Math.abs(dy) > connectionDistance) {
                        continue;
                    }
                    const distSq = dx * dx + dy * dy;
                    if (distSq < maxDistanceSq) {
                        const distance = Math.sqrt(distSq);
                        ctx.globalAlpha = 1 - distance / connectionDistance;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.stroke();
                    }
                }
            }
            ctx.globalAlpha = 1;
        };

        animId = requestAnimationFrame(draw);

        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener('resize', resizeCanvas);
            window.removeEventListener('scroll', markScroll);
            themeObserver.disconnect();
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 z-0 pointer-events-none"
        />
    );
}
