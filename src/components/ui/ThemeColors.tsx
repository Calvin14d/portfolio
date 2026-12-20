'use client';

import { useContent } from '@/lib/content';
import { defaultDisplay } from '@/lib/defaults';

const HEX = /^#[0-9a-fA-F]{6}$/;
const pick = (value: string, fallback: string) => (HEX.test(value) ? value : fallback);

/**
 * Applies the main and gradient colours from /admin to each theme. Uses html.dark / html.light
 * so it beats the defaults in the theme stylesheets.
 */
export default function ThemeColors() {
    const { site } = useContent();
    const d = defaultDisplay.themeColors;
    const c = site.display.themeColors;
    const css =
        `html.dark{--main-color:${pick(c.darkMain, d.darkMain)};--gradient-second:${pick(c.darkSecond, d.darkSecond)};}` +
        `html.light{--main-color:${pick(c.lightMain, d.lightMain)};--gradient-second:${pick(c.lightSecond, d.lightSecond)};}`;
    return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
