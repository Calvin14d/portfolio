import { defaultSiteContent } from './defaults';
import type { Project, ProjectCategory, Skill, SiteContent } from './types';

/**
 * Recursively merges unknown Firestore data over a default shape so that
 * missing or wrongly-typed fields never break the UI.
 */
function mergeValue<T>(fallback: T, value: unknown): T {
    if (Array.isArray(fallback)) {
        return (Array.isArray(value) ? value : fallback) as T;
    }
    if (fallback !== null && typeof fallback === 'object') {
        if (value === null || typeof value !== 'object' || Array.isArray(value)) {
            return fallback;
        }
        const result: Record<string, unknown> = {};
        for (const key of Object.keys(fallback as Record<string, unknown>)) {
            result[key] = mergeValue(
                (fallback as Record<string, unknown>)[key],
                (value as Record<string, unknown>)[key],
            );
        }
        return result as T;
    }
    return typeof value === typeof fallback ? (value as T) : fallback;
}

export function normalizeSiteContent(data: unknown): SiteContent {
    return mergeValue(defaultSiteContent, data);
}

export function normalizeSkill(id: string, data: unknown): Skill {
    const raw = (data ?? {}) as Record<string, unknown>;
    return {
        id,
        name: typeof raw.name === 'string' ? raw.name : '',
        iconUrl: typeof raw.iconUrl === 'string' ? raw.iconUrl : '',
        terminalText: typeof raw.terminalText === 'string' ? raw.terminalText : '',
        order: typeof raw.order === 'number' && Number.isFinite(raw.order) ? raw.order : 0,
        visible: raw.visible !== false,
    };
}

export function normalizeProject(id: string, data: unknown): Project {
    const raw = (data ?? {}) as Record<string, unknown>;
    const category: ProjectCategory = raw.category === 'other' ? 'other' : 'top';
    // Older documents stored a single "link" field; treat it as the live URL.
    const legacyLink = typeof raw.link === 'string' && raw.link !== '#' ? raw.link : '';
    return {
        id,
        title: typeof raw.title === 'string' ? raw.title : '',
        description: typeof raw.description === 'string' ? raw.description : '',
        details: typeof raw.details === 'string' ? raw.details : '',
        stack: typeof raw.stack === 'string' ? raw.stack : '',
        imageUrl: typeof raw.imageUrl === 'string' ? raw.imageUrl : '',
        githubUrl: typeof raw.githubUrl === 'string' ? raw.githubUrl : '',
        liveUrl: typeof raw.liveUrl === 'string' ? raw.liveUrl : legacyLink,
        category,
        order: typeof raw.order === 'number' && Number.isFinite(raw.order) ? raw.order : 0,
        visible: raw.visible !== false,
    };
}

export function sortByOrder<T extends { order: number }>(items: T[]): T[] {
    return [...items].sort((a, b) => a.order - b.order);
}
