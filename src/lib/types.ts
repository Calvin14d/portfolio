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
    projectsTitle: string;
    otherProjectsTitle: string;
    otherProjectsDescription: string;
}

export interface NavbarContent {
    brand: string;
    links: NavLink[];
    ctaLabel: string;
}

export interface SiteContent {
    navbar: NavbarContent;
    hero: HeroContent;
    about: AboutContent;
    contact: ContactContent;
    headings: SiteHeadings;
    footerText: string;
}

export interface Skill {
    id: string;
    name: string;
    iconUrl: string;
    terminalText: string;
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
