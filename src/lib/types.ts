export interface SocialLink {
    /** Boxicons class name, e.g. "bxl-github" */
    icon: string;
    label: string;
    value: string;
    url: string;
}

export interface NavLink {
    href: string;
    label: string;
}

export interface HeroContent {
    welcome: string;
    name: string;
    roles: string[];
    bio: string;
    profileImage: string;
    resumeUrl: string;
    socials: SocialLink[];
}

export interface AboutContent {
    headingPrefix: string;
    headingHighlight: string;
    typedLines: string[];
    statusText: string;
    backHeadingPrefix: string;
    backHeadingHighlight: string;
    links: SocialLink[];
}

export interface ContactContent {
    verticalTitle: string;
    headingLine1: string;
    headingLine2: string;
    description: string;
    address: string;
    phoneDisplay: string;
    phoneHref: string;
    email: string;
    socials: SocialLink[];
}

export interface SiteHeadings {
    skillsPrefix: string;
    skillsHighlight: string;
    certificatesPrefix: string;
    certificatesHighlight: string;
    projectsTitle: string;
    otherProjectsTitle: string;
    otherProjectsDescription: string;
}

export interface NavbarContent {
    brand: string;
    links: NavLink[];
    ctaLabel: string;
}

export interface SkillsGlobeSettings {
    /** Slowest pill speed, px per second. */
    minSpeed: number;
    /** Fastest pill speed, px per second. */
    maxSpeed: number;
    /** Vertical speed as a multiple of horizontal speed. */
    verticalRatio: number;
    /** Skills on the globe at once. */
    visibleCount: number;
    /** A pill that bounces off others this many times is swapped for a skill not shown yet. */
    collisionsBeforeSwap: number;
}

export interface CertificateChipSettings {
    /** Skill chips shown per certificate before the list rotates. */
    perCard: number;
    /** Seconds between swaps of one chip. */
    intervalSeconds: number;
}

export interface ThemeColorSettings {
    darkMain: string;
    darkSecond: string;
    lightMain: string;
    lightSecond: string;
}

/** Display settings edited in /admin. */
export interface DisplaySettings {
    skillsGlobe: SkillsGlobeSettings;
    certificateChips: CertificateChipSettings;
    themeColors: ThemeColorSettings;
}

export interface SiteContent {
    navbar: NavbarContent;
    hero: HeroContent;
    about: AboutContent;
    contact: ContactContent;
    headings: SiteHeadings;
    display: DisplaySettings;
    footerText: string;
}

export interface Skill {
    id: string;
    name: string;
    iconUrl: string;
    terminalText: string;
    /** Grouping label used by the skills grid (e.g. "Security Tools"). */
    category: string;
    /** Proficiency percentage (0-100) shown as the animated bar. */
    level: number;
    order: number;
    visible: boolean;
}

export interface Certificate {
    id: string;
    title: string;
    issuer: string;
    /** Human-readable issue date, e.g. "October 26, 2026". */
    issuedDate: string;
    /** Link to the Credly badge (or any verification page). */
    badgeUrl: string;
    /** Badge image URL. */
    imageUrl: string;
    /** Skills the badge lists as earned, e.g. "Incident Response". */
    skills: string[];
    order: number;
    visible: boolean;
}

export type ProjectCategory = 'top' | 'other';

export interface Project {
    id: string;
    title: string;
    /** Short summary shown on the card. */
    description: string;
    /** Longer write-up shown in the "View Project" details popup. */
    details: string;
    stack: string;
    imageUrl: string;
    githubUrl: string;
    liveUrl: string;
    category: ProjectCategory;
    order: number;
    visible: boolean;
}

/** Fields written to Firestore (everything except the document id). */
export type SkillData = Omit<Skill, 'id'>;
export type ProjectData = Omit<Project, 'id'>;
export type CertificateData = Omit<Certificate, 'id'>;
