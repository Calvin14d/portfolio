'use client';

import { useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';

// The background sits under dimmed overlays at 40% opacity, so we render the
// canvas at a reduced internal resolution and cap it at 30 FPS. This keeps
// scrolling smooth on high-DPI screens while looking identical once scaled up.
const MAX_RENDER_WIDTH = 1024;
const FRAME_INTERVAL = 1000 / 24;

interface ScrollSequenceProps {
    images: string[];
}

export default function ScrollSequence({ images }: ScrollSequenceProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [loadedImages, setLoadedImages] = useState<(HTMLImageElement | null)[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const currentIndexRef = useRef(0);
    const lastDrawnFrameRef = useRef(-1);
    const lastDrawAtRef = useRef(0);
    const rafRef = useRef<number | null>(null);

    const { scrollYProgress } = useScroll();

    const currentIndex = useTransform(
        scrollYProgress,
        [0, 1],
        [0, Math.max(0, images.length - 1)],
    );

    // Preload (and asynchronously decode) every frame up front so scrolling
    // never has to wait on image decoding.
    useEffect(() => {
        let cancelled = false;

        const loadImages = async () => {
            const promises = images.map((src) => {
                return new Promise<HTMLImageElement | null>((resolve) => {
                    const img = new Image();
                    const finish = () => resolve(img);
                    img.onload = () => {
                        if (typeof img.decode === 'function') {
                            img.decode().then(finish, finish);
                        } else {
                            finish();
                        }
                    };
                    img.onerror = () => resolve(null);
                    img.src = src;
                });
            });

            const results = await Promise.all(promises);
            if (cancelled) return;
            setLoadedImages(results);
            setIsLoading(false);
        };

        loadImages();

        return () => {
            cancelled = true;
        };
    }, [images]);

    const renderFrame = useCallback(
        (index: number) => {
            if (document.hidden) return;
            const canvas = canvasRef.current;
            const ctx = canvas?.getContext('2d');
            if (!canvas || !ctx || loadedImages.length === 0) return;

            const frameIndex = Math.min(
                loadedImages.length - 1,
                Math.max(0, Math.round(index)),
            );
            const img = loadedImages[frameIndex];
            if (!img) return;

            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;
            const scaleFactor = Math.min(1, MAX_RENDER_WIDTH / viewportWidth);
            const targetWidth = Math.max(1, Math.round(viewportWidth * scaleFactor));
            const targetHeight = Math.max(1, Math.round(viewportHeight * scaleFactor));

            const sizeChanged =
                canvas.width !== targetWidth || canvas.height !== targetHeight;

            if (sizeChanged) {
                // Resizing the backing store is expensive, so only do it when
                // the viewport actually changed.
                canvas.width = targetWidth;
                canvas.height = targetHeight;
            } else if (frameIndex === lastDrawnFrameRef.current) {
                // Same frame on screen already — nothing to redraw.
                return;
            }

            lastDrawnFrameRef.current = frameIndex;

            const scale = Math.max(targetWidth / img.width, targetHeight / img.height);
            const drawWidth = img.width * scale;
            const drawHeight = img.height * scale;
            const offsetX = (targetWidth - drawWidth) / 2;
            const offsetY = (targetHeight - drawHeight) / 2;

            ctx.clearRect(0, 0, targetWidth, targetHeight);
            ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
        },
        [loadedImages],
    );

    const scheduleRender = useCallback(
        (index: number) => {
            currentIndexRef.current = index;
            if (rafRef.current !== null) return;

            const tick = (now: number) => {
                if (now - lastDrawAtRef.current < FRAME_INTERVAL) {
                    rafRef.current = requestAnimationFrame(tick);
                    return;
                }
                rafRef.current = null;
                lastDrawAtRef.current = now;
                renderFrame(currentIndexRef.current);
            };

            rafRef.current = requestAnimationFrame(tick);
        },
        [renderFrame],
    );

    useMotionValueEvent(currentIndex, 'change', (latest) => {
        scheduleRender(latest);
    });

    useEffect(() => {
        if (!isLoading && loadedImages.length > 0) {
            lastDrawnFrameRef.current = -1;
            scheduleRender(currentIndex.get());
        }
    }, [isLoading, loadedImages, scheduleRender, currentIndex]);

    useEffect(() => {
        const handleResize = () => {
            lastDrawnFrameRef.current = -1;
            lastDrawAtRef.current = -Infinity;
            scheduleRender(currentIndex.get());
        };
        const handleVisibility = () => {
            if (!document.hidden) {
                lastDrawnFrameRef.current = -1;
                lastDrawAtRef.current = -Infinity;
                scheduleRender(currentIndex.get());
            }
        };
        window.addEventListener('resize', handleResize);
        document.addEventListener('visibilitychange', handleVisibility);
        return () => {
            window.removeEventListener('resize', handleResize);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [scheduleRender, currentIndex]);

    useEffect(() => {
        return () => {
            if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
        };
    }, []);

    return (
        <div className="fixed inset-0 w-full h-full z-0 bg-[#050505] pointer-events-none">
            <canvas
                ref={canvasRef}
                className={`w-full h-full object-cover transition-opacity duration-700 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
            />
        </div>
    );
}
