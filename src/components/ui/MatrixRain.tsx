'use client';

import { useEffect, useRef } from 'react';

const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%^&*()';
const palette = ['#00ff41', '#17ff55', '#2dff68', '#46ff7c', '#60ff90', '#7affa4'];

// Rendered at half resolution and scaled up by CSS — this layer is only 20%
// visible behind the content, so it looks the same but costs a fraction of
// the fill-rate.
const RENDER_SCALE = 0.5;

export default function MatrixRain() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const fontSize = 9; // internal px (~18 CSS px after the 0.5 scale-up)
        let drops: number[] = [];
        let columns = 0;

        const resizeCanvas = () => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            canvas.width = Math.max(1, Math.round(width * RENDER_SCALE));
            canvas.height = Math.max(1, Math.round(height * RENDER_SCALE));
            columns = Math.ceil(canvas.width / fontSize);
            drops = Array.from({ length: columns }, () => Math.random() * (canvas.height / fontSize));
            ctx.font = `${fontSize}px monospace`;
            ctx.textBaseline = 'top';
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        let lastScrollAt = -Infinity;
        const markScroll = () => {
            lastScrollAt = performance.now();
        };
        window.addEventListener('scroll', markScroll, { passive: true });

        const draw = () => {
            if (document.hidden) return;
            if (performance.now() - lastScrollAt < 140) return;

            // Semi-transparent black to create fade effect
            ctx.fillStyle = 'rgba(0, 0, 0, 0.07)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            for (let i = 0; i < drops.length; i++) {
                const text = characters.charAt(Math.floor(Math.random() * characters.length));
                ctx.fillStyle = palette[(Math.random() * palette.length) | 0];
                ctx.fillText(text, i * fontSize, drops[i] * fontSize);

                if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                    drops[i] = 0;
                }
                drops[i]++;
            }
        };

        const interval = setInterval(draw, 50); // 20 FPS is plenty for ambient rain

        return () => {
            clearInterval(interval);
            window.removeEventListener('resize', resizeCanvas);
            window.removeEventListener('scroll', markScroll);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 z-10 pointer-events-none opacity-80 w-full h-full"
        />
    );
}
