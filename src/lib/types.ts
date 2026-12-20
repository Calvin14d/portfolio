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

/** Look of the 3D TOP PROJECTS title. Colours are hex values chosen in /admin. */
export interface TitleEffect {
    /** Stacked layers per letter (more = thicker, smoother extrusion). */
    layers: number;
    /** Total extrusion depth in px. */
    depth: number;
    /** Letters bob gently up and down. */
    bob: boolean;
    /** The word tilts toward the pointer. */
    tilt: boolean;
    /** Letters unfold in on first view. */
    unfold: boolean;
    /** Specular highlight in the middle of the face gradient. */
    highlight: string;
    /** Face gradient start colour. */
    faceStart: string;
    /** Face gradient end colour. */
    faceEnd: string;
    /** Colour of the extrusion (it darkens toward the back). */
    depthColor: string;
}

export interface SiteContent {
    navbar: NavbarContent;
    hero: HeroContent;
    about: AboutContent;
    contact: ContactContent;
    headings: SiteHeadings;
    titleEffect: TitleEffect;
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
