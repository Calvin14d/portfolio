import type { Certificate, DisplaySettings, Project, SiteContent, Skill } from './types';

const isProd = process.env.NODE_ENV === 'production';
const base = isProd ? '/portfolio' : '';

/**
 * Built-in content, mirroring the original hardcoded portfolio.
 *
 * These values are used:
 *  - before Firestore content has been seeded,
 *  - as a fallback if Firebase is unreachable or not configured,
 *  - and as the source for the "Seed defaults" action in the admin panel.
 */
export const defaultDisplay: DisplaySettings = {
    skillsGlobe: {
        minSpeed: 25,
        maxSpeed: 50,
        verticalRatio: 1.6,
        visibleCount: 5,
        collisionsBeforeSwap: 3,
    },
    certificateChips: {
        perCard: 4,
        intervalSeconds: 2.5,
    },
    themeColors: {
        darkMain: '#00ff41',
        darkSecond: '#ffed00',
        lightMain: '#008f24',
        lightSecond: '#b8ac00',
    },
};

export const defaultSiteContent: SiteContent = {
    navbar: {
        brand: 'Code Monarch',
        links: [
            { href: '#home', label: 'Home' },
            { href: '#about', label: 'About' },
            { href: '#projects', label: 'Projects' },
            { href: '#certificates', label: 'Certificates' },
            { href: '#contact', label: 'Contact' },
        ],
        ctaLabel: 'Contact',
    },
    hero: {
        welcome: 'Welcome',
        name: 'Code Monarch',
        roles: [
            'Cybersecurity Engineer',
            'Front-end developer',
            'Back-end developer',
            'Vulnerability Analyst',
            'Threat Hunter',
        ],
        bio: "Learning and staying ahead of evolving cyber threats. Feel free to explore my work, connect, and let's discuss how we can secure the digital world together!",
        profileImage: `${base}/profile_photo/profile_photo.png`,
        resumeUrl: `${base}/resume.pdf`,
        socials: [
            { icon: 'bxl-linkedin-square', label: 'LinkedIn', value: 'linkedin.com', url: 'https://linkedin.com' },
            { icon: 'bxl-github', label: 'GitHub', value: 'github.com/Code-Monarch', url: 'https://github.com/Code-Monarch' },
            { icon: 'bx-mail-send', label: 'Email', value: 'calvinkaruga@gmail.com', url: 'mailto:calvinkaruga@gmail.com' },
            { icon: 'bxs-phone', label: 'Phone', value: '+254 746 841 767', url: 'tel:+254746841767' },
        ],
    },
    about: {
        headingPrefix: 'ABOUT',
        headingHighlight: 'ME',
        typedLines: [
            'I am known in the digital realm as Code Monarch.',
            'Specializing in offensive security — I expose vulnerabilities before threat actors can exploit them.',
            'My work involves deep network analysis, system dissection, and crafting tools that test the limits of digital security.',
            'Every line of code is a chess move in the game of cyber defense.',
        ],
        statusText: 'CYBER OPS ACTIVE',
        backHeadingPrefix: 'Code',
        backHeadingHighlight: 'Monarch',
        links: [
            { icon: 'bxl-discord', label: 'Discord', value: 'discord.gg/5zHfr4wE', url: 'https://discord.gg/5zHfr4wE' },
            { icon: 'bxl-github', label: 'GitHub', value: 'github.com/Code-Monarch', url: 'https://github.com/Code-Monarch' },
            { icon: 'bxl-instagram', label: 'Instagram', value: '@scripting_ninja', url: 'https://instagram.com/scripting_ninja' },
            { icon: 'bxl-gmail', label: 'Email', value: 'calvinkaruga@gmail.com', url: 'mailto:calvinkaruga@gmail.com' },
        ],
    },
    contact: {
        verticalTitle: 'Contact Me',
        headingLine1: 'Have Any Work?',
        headingLine2: 'Please Drop a Message',
        description:
            "Get in touch and let me know how I can help. Fill out the form and I'll be in touch as soon as possible.",
        address: 'P.O. Box 2508-60100, Embu.',
        phoneDisplay: '+254 746 841 767',
        phoneHref: 'tel:+254746841767',
        email: 'calvinkaruga@gmail.com',
        socials: [
            { icon: 'bxl-instagram', label: 'Instagram', value: '@scripting_ninja', url: 'https://instagram.com/scripting_ninja' },
            { icon: 'bxl-github', label: 'GitHub', value: 'github.com/Code-Monarch', url: 'https://github.com/Code-Monarch' },
            { icon: 'bxl-linkedin-square', label: 'LinkedIn', value: 'linkedin.com', url: 'https://linkedin.com' },
            { icon: 'bxl-discord-alt', label: 'Discord', value: 'discord.gg/5zHfr4wE', url: 'https://discord.gg/5zHfr4wE' },
        ],
    },
    headings: {
        skillsPrefix: 'My',
        skillsHighlight: 'Skills',
        certificatesPrefix: 'My',
        certificatesHighlight: 'Certificates',
        projectsTitle: 'TOP PROJECTS',
        otherProjectsTitle: 'Other Projects',
        otherProjectsDescription:
            'Additional experimental and support tools developed alongside major projects.',
    },
    display: defaultDisplay,
    footerText: '© 2026 CODE MONARCH. All rights reserved.',
};

export const defaultSkills: Skill[] = [
    {
        id: 'python',
        name: 'Python',
        iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
        terminalText: '>>> Python ready',
        category: 'Programming',
        level: 90,
        order: 0,
        visible: true,
    },
    {
        id: 'cpp',
        name: 'C / C++',
        iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/c/c-original.svg',
        terminalText: '>>> C/C++ compiling',
        category: 'Programming',
        level: 80,
        order: 1,
        visible: true,
    },
    {
        id: 'html',
        name: 'HTML',
        iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg',
        terminalText: '>>> HTML loaded',
        category: 'Web Development',
        level: 88,
        order: 2,
        visible: true,
    },
    {
        id: 'css',
        name: 'CSS',
        iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg',
        terminalText: '>>> CSS styled',
        category: 'Web Development',
        level: 85,
        order: 3,
        visible: true,
    },
    {
        id: 'react',
        name: 'React',
        iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg',
        terminalText: '>>> React ready',
        category: 'Web Development',
        level: 80,
        order: 4,
        visible: true,
    },
    {
        id: 'nmap',
        name: 'Nmap',
        iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nmap/nmap-original.svg',
        terminalText: '>>> Nmap scanning',
        category: 'Security Tools',
        level: 88,
        order: 5,
        visible: true,
    },
    {
        id: 'wireshark',
        name: 'Wireshark',
        iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/7d/Wireshark_logo.svg',
        terminalText: '>>> Wireshark sniffing',
        category: 'Security Tools',
        level: 85,
        order: 6,
        visible: true,
    },
    {
        id: 'evillimiter',
        name: 'EvilLimiter',
        iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/EvilLim.svg',
        terminalText: '>>> EvilLimiter loaded',
        category: 'Security Tools',
        level: 75,
        order: 7,
        visible: true,
    },
];

export const defaultCertificates: Certificate[] = [
    {
        id: 'cybersecurity-fundamentals',
        title: 'Cybersecurity Fundamentals',
        issuer: 'IBM SkillsBuild',
        issuedDate: 'October 26, 2026',
        badgeUrl: 'https://www.credly.com/badges/59846e65-b287-4745-ae53-338d70b52fbf',
        imageUrl: 'https://images.credly.com/images/50b96632-6cbb-40b7-ac0e-b83f49ff7f94/image.png',
        skills: [
            'Cryptography',
            'Cyber Attacks',
            'Cyber Threat Analysis',
            'Cyber Threat Intelligence',
            'Cybersecurity',
            'Cybersecurity Processes',
            'Cybersecurity Risk Management',
            'Incident Response',
            'Information Security',
            'Security Strategies',
            'Social Engineering',
            'Threat Analysis',
            'Threat Detection',
            'Vulnerability Management',
        ],
        order: 0,
        visible: true,
    },
    {
        id: 'web-development-fundamentals',
        title: 'Web Development Fundamentals',
        issuer: 'IBM SkillsBuild',
        issuedDate: 'September 28, 2026',
        badgeUrl: 'https://www.credly.com/org/ibm-skillsbuild/badge/web-development-fundamentals',
        imageUrl: 'https://images.credly.com/images/0c1c6eed-818c-4f78-bfaa-7ea8704c863a/image.png',
        // Taken from the course description; double-check against the badge page and edit in /admin.
        skills: ['HTML', 'CSS', 'JavaScript', 'Responsive Web Design', 'Web Deployment', 'Software Testing', 'DevOps'],
        order: 1,
        visible: true,
    },
];

const topProjectDefaults: Array<Omit<Project, 'id' | 'category'>> = [
    { title: 'AI Security Analyzer', description: 'Analyzes system vulnerabilities using AI.', stack: 'Python, TensorFlow', details: '', githubUrl: '', liveUrl: '', imageUrl: `${base}/img/projects/ai_sec.jpg`, order: 0, visible: true },
    { title: 'Network Visualizer', description: '3D real-time network mapping.', stack: 'Three.js, Node', details: '', githubUrl: '', liveUrl: '', imageUrl: `${base}/img/projects/net_vis.jpg`, order: 1, visible: true },
    { title: 'Encryption Dashboard', description: 'Secure data encryption interface.', stack: 'React, CryptoJS', details: '', githubUrl: '', liveUrl: '', imageUrl: `${base}/img/projects/enc_dash.jpg`, order: 2, visible: true },
    { title: 'Packet Monitor', description: 'Real-time packet tracking tool.', stack: 'Python, Scapy', details: '', githubUrl: '', liveUrl: '', imageUrl: `${base}/img/projects/packet_mon.jpg`, order: 3, visible: true },
    { title: 'Secure Chat App', description: 'End-to-end encrypted messaging.', stack: 'Socket.io, Node', details: '', githubUrl: '', liveUrl: '', imageUrl: `${base}/img/projects/chat_app.jpg`, order: 4, visible: true },
    { title: 'Auth System', description: 'Multi-layer authentication engine.', stack: 'Next.js, JWT', details: '', githubUrl: '', liveUrl: '', imageUrl: `${base}/img/projects/auth_sys.jpg`, order: 5, visible: true },
    { title: 'Malware Detector', description: 'Detects suspicious software behavior.', stack: 'Python', details: '', githubUrl: '', liveUrl: '', imageUrl: `${base}/img/projects/malware_det.jpg`, order: 6, visible: true },
    { title: 'Threat Dashboard', description: 'Live cyber threat analytics.', stack: 'Vue, D3.js', details: '', githubUrl: '', liveUrl: '', imageUrl: `${base}/img/projects/threat_dash.jpg`, order: 7, visible: true },
    { title: 'Password Vault', description: 'Encrypted credential storage.', stack: 'Electron, SQLite', details: '', githubUrl: '', liveUrl: '', imageUrl: `${base}/img/projects/pass_vault.JPG`, order: 8, visible: true },
    { title: 'Log Analyzer', description: 'Server log anomaly detection.', stack: 'Python', details: '', githubUrl: '', liveUrl: '', imageUrl: `${base}/img/projects/landing.jpg`, order: 9, visible: true },
];

const otherProjectDefaults: Array<Omit<Project, 'id' | 'category'>> = [
    { title: 'Portfolio Site', description: 'Personal portfolio.', stack: 'Next.js', details: '', githubUrl: '', liveUrl: '', imageUrl: `${base}/img/projects/portfolio.jpg`, order: 0, visible: true },
    { title: 'Landing Page', description: 'Modern UI landing page.', stack: 'HTML, CSS', details: '', githubUrl: '', liveUrl: '', imageUrl: `${base}/img/projects/landing.JPG`, order: 1, visible: true },
    { title: 'Task Manager', description: 'Track daily work.', stack: 'React', details: '', githubUrl: '', liveUrl: '', imageUrl: `${base}/img/projects/task_mgr.jpg`, order: 2, visible: true },
];

export const defaultProjects: Project[] = [
    ...topProjectDefaults.map((project, index) => ({
        ...project,
        id: `top-${index + 1}`,
        category: 'top' as const,
    })),
    ...otherProjectDefaults.map((project, index) => ({
        ...project,
        id: `other-${index + 1}`,
        category: 'other' as const,
    })),
];
