'use client';

import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from 'next-themes';
import { ContentProvider } from '@/lib/content';
import { subscribeScrollActivity } from '@/lib/scrollActivity';
import ThemeColors from '@/components/ui/ThemeColors';

export function Providers({ children }: { children: React.ReactNode }) {
    // Keep the global scroll-activity flag active on every route so CSS can
    // pause ambient animations while the user is scrolling.
    useEffect(() => subscribeScrollActivity(() => {}), []);

    return (
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
            <MotionConfig reducedMotion="user">
                <ContentProvider>
                    <ThemeColors />
                    {children}
                </ContentProvider>
            </MotionConfig>
        </ThemeProvider>
    );
}
