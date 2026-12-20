'use client';

import { useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { getFirebase } from '@/lib/firebase';
import type { DisplaySettings, NavLink, SiteContent, SocialLink } from '@/lib/types';
import { firestoreErrorMessage } from './utils';
import ImageUrlField from './ImageUrlField';
import styles from './admin.module.css';

interface SiteContentEditorProps {
    content: SiteContent;
    onSaved: (content: SiteContent) => void;
}

type SubTabId = 'hero' | 'about' | 'contact' | 'general';

const SUB_TABS: Array<{ id: SubTabId; label: string; icon: string }> = [
    { id: 'hero', label: 'Hero', icon: 'bx-home' },
    { id: 'about', label: 'About', icon: 'bx-user' },
    { id: 'contact', label: 'Contact', icon: 'bx-envelope' },
    { id: 'general', label: 'Navbar, Headings & Footer', icon: 'bx-cog' },
];

function StringListEditor({
    label,
    values,
    onChange,
    placeholder,
    multiline = false,
}: {
    label: string;
    values: string[];
    onChange: (values: string[]) => void;
    placeholder?: string;
    multiline?: boolean;
}) {
    return (
        <div className={styles.field}>
            <span className={styles.label}>{label}</span>
            {values.length === 0 ? <span className={styles.hint}>No entries yet.</span> : null}
            {values.map((value, index) => (
                <div key={index} className={styles.listItem}>
                    {multiline ? (
                        <textarea
                            className={styles.textarea}
                            value={value}
                            placeholder={placeholder}
                            rows={2}
                            onChange={(e) => {
                                const next = [...values];
                                next[index] = e.target.value;
                                onChange(next);
                            }}
                        />
                    ) : (
                        <input
                            className={styles.input}
                            value={value}
                            placeholder={placeholder}
                            onChange={(e) => {
                                const next = [...values];
                                next[index] = e.target.value;
                                onChange(next);
                            }}
                        />
                    )}
                    <button
                        type="button"
                        className={styles.iconBtn}
                        aria-label={`Remove entry ${index + 1}`}
                        onClick={() => onChange(values.filter((_, i) => i !== index))}
                    >
                        ✕
                    </button>
                </div>
            ))}
            <button
                type="button"
                className={`${styles.btn} ${styles.btnSmall} ${styles.addBtn}`}
                onClick={() => onChange([...values, ''])}
            >
                + Add entry
            </button>
        </div>
    );
}

function SocialLinksEditor({
    label,
    items,
    onChange,
    simple = false,
}: {
    label: string;
    items: SocialLink[];
    onChange: (items: SocialLink[]) => void;
    simple?: boolean;
}) {
    const update = (index: number, patch: Partial<SocialLink>) => {
        onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
    };

    return (
        <div className={styles.field}>
            <span className={styles.label}>{label}</span>
            {items.length === 0 ? <span className={styles.hint}>No links yet.</span> : null}
            {items.map((item, index) => (
                <div key={index} className={styles.socialRow}>
                    <div className={simple ? styles.socialGridSimple : styles.socialGrid}>
                        <label className={styles.field}>
                            <span className={styles.label}>Boxicons class</span>
                            <input
                                className={styles.input}
                                value={item.icon}
                                placeholder="bxl-github"
                                onChange={(e) => update(index, { icon: e.target.value })}
                            />
                        </label>
                        {!simple ? (
                            <>
                                <label className={styles.field}>
                                    <span className={styles.label}>Label</span>
                                    <input
                                        className={styles.input}
                                        value={item.label}
                                        placeholder="GitHub"
                                        onChange={(e) => update(index, { label: e.target.value })}
                                    />
                                </label>
                                <label className={styles.field}>
                                    <span className={styles.label}>Displayed value</span>
                                    <input
                                        className={styles.input}
                                        value={item.value}
                                        placeholder="github.com/username"
                                        onChange={(e) => update(index, { value: e.target.value })}
                                    />
                                </label>
                            </>
                        ) : null}
                        <label className={styles.field}>
                            <span className={styles.label}>URL</span>
                            <input
                                className={styles.input}
                                value={item.url}
                                placeholder="https://..."
                                onChange={(e) => update(index, { url: e.target.value })}
                            />
                        </label>
                    </div>
                    <div className={styles.socialRowFooter}>
                        <button
                            type="button"
                            className={styles.iconBtn}
                            onClick={() => onChange(items.filter((_, i) => i !== index))}
                        >
                            Remove
                        </button>
                    </div>
                </div>
            ))}
            <button
                type="button"
                className={`${styles.btn} ${styles.btnSmall} ${styles.addBtn}`}
                onClick={() => onChange([...items, { icon: '', label: '', value: '', url: '' }])}
            >
                + Add link
            </button>
            <span className={styles.hint} style={{ marginTop: 8, marginBottom: 0 }}>
                Icon uses Boxicons classes such as <code>bxl-github</code>, <code>bxl-instagram</code>,{' '}
                <code>bx-envelope</code>, <code>bxs-phone</code>.
            </span>
        </div>
    );
}

function NavLinksEditor({
    items,
    onChange,
}: {
    items: NavLink[];
    onChange: (items: NavLink[]) => void;
}) {
    const update = (index: number, patch: Partial<NavLink>) => {
        onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
    };

    return (
        <div className={styles.field}>
            <span className={styles.label}>Navigation links</span>
            {items.length === 0 ? <span className={styles.hint}>No links yet.</span> : null}
            {items.map((item, index) => (
                <div key={index} className={styles.listItem}>
                    <input
                        className={styles.input}
                        value={item.label}
                        placeholder="Label (e.g. About)"
                        onChange={(e) => update(index, { label: e.target.value })}
                    />
                    <input
                        className={styles.input}
                        value={item.href}
                        placeholder="Target (e.g. #about)"
                        onChange={(e) => update(index, { href: e.target.value })}
                    />
                    <button
                        type="button"
                        className={styles.iconBtn}
                        aria-label={`Remove link ${index + 1}`}
                        onClick={() => onChange(items.filter((_, i) => i !== index))}
                    >
                        ✕
                    </button>
                </div>
            ))}
            <button
                type="button"
                className={`${styles.btn} ${styles.btnSmall} ${styles.addBtn}`}
                onClick={() => onChange([...items, { label: '', href: '' }])}
            >
                + Add link
            </button>
        </div>
    );
}

export default function SiteContentEditor({ content, onSaved }: SiteContentEditorProps) {
    const [draft, setDraft] = useState<SiteContent>(content);
    const [subTab, setSubTab] = useState<SubTabId>('hero');
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const dirty = JSON.stringify(draft) !== JSON.stringify(content);

    const setHero = (patch: Partial<SiteContent['hero']>) =>
        setDraft((d) => ({ ...d, hero: { ...d.hero, ...patch } }));
    const setAbout = (patch: Partial<SiteContent['about']>) =>
        setDraft((d) => ({ ...d, about: { ...d.about, ...patch } }));
    const setContact = (patch: Partial<SiteContent['contact']>) =>
        setDraft((d) => ({ ...d, contact: { ...d.contact, ...patch } }));
    const setNavbar = (patch: Partial<SiteContent['navbar']>) =>
        setDraft((d) => ({ ...d, navbar: { ...d.navbar, ...patch } }));
    const setHeadings = (patch: Partial<SiteContent['headings']>) =>
        setDraft((d) => ({ ...d, headings: { ...d.headings, ...patch } }));
    const setTheme = (patch: Partial<DisplaySettings['themeColors']>) =>
        setDraft((d) => ({ ...d, display: { ...d.display, themeColors: { ...d.display.themeColors, ...patch } } }));
    const setGlobe = (patch: Partial<DisplaySettings['skillsGlobe']>) =>
        setDraft((d) => ({ ...d, display: { ...d.display, skillsGlobe: { ...d.display.skillsGlobe, ...patch } } }));
    const setChips = (patch: Partial<DisplaySettings['certificateChips']>) =>
        setDraft((d) => ({ ...d, display: { ...d.display, certificateChips: { ...d.display.certificateChips, ...patch } } }));

    const handleReset = () => {
        setDraft(content);
        setStatus(null);
    };

    const handleSave = async () => {
        const fb = getFirebase();
        if (!fb) {
            setStatus({ type: 'error', text: 'Firebase is not configured for this build.' });
            return;
        }

        setSaving(true);
        setStatus(null);
        try {
            await setDoc(doc(fb.db, 'siteContent', 'main'), draft);
            onSaved(draft);
            setStatus({ type: 'success', text: 'Saved. Changes are live on the site.' });
        } catch (error) {
            console.error('Failed to save site content:', error);
            setStatus({ type: 'error', text: firestoreErrorMessage(error) });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <div className={styles.subTabs} role="tablist" aria-label="Site content sections">
                {SUB_TABS.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={subTab === tab.id}
                        className={`${styles.subTab} ${subTab === tab.id ? styles.subTabActive : ''}`}
                        onClick={() => setSubTab(tab.id)}
                    >
                        <i className={`bx ${tab.icon}`}></i> {tab.label}
                    </button>
                ))}
            </div>

            {subTab === 'hero' ? (
                <>
                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>Hero text</h2>
                        <p className={styles.hint}>
                            The first section visitors see. The typed role list loops through each line.
                        </p>
                        <div className={styles.grid2}>
                            <label className={styles.field}>
                                <span className={styles.label}>Welcome line</span>
                                <input
                                    className={styles.input}
                                    value={draft.hero.welcome}
                                    onChange={(e) => setHero({ welcome: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Name / heading</span>
                                <input
                                    className={styles.input}
                                    value={draft.hero.name}
                                    onChange={(e) => setHero({ name: e.target.value })}
                                />
                            </label>
                        </div>
                        <div className={styles.stack}>
                            <StringListEditor
                                label="Typed roles"
                                values={draft.hero.roles}
                                onChange={(roles) => setHero({ roles })}
                                placeholder="Cybersecurity Engineer"
                            />
                            <label className={styles.field}>
                                <span className={styles.label}>Bio paragraph</span>
                                <textarea
                                    className={styles.textarea}
                                    rows={3}
                                    value={draft.hero.bio}
                                    onChange={(e) => setHero({ bio: e.target.value })}
                                />
                            </label>
                        </div>
                    </div>

                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>Hero media</h2>
                        <p className={styles.hint}>
                            Paste a public image URL for the profile photo. The resume link can be a file URL or an
                            external link.
                        </p>
                        <div className={styles.grid2}>
                            <ImageUrlField
                                label="Profile photo URL"
                                value={draft.hero.profileImage}
                                onChange={(profileImage) => setHero({ profileImage })}
                                placeholder="https://... or /profile_photo/photo.png"
                            />
                        <label className={styles.field}>
                            <span className={styles.label}>Resume URL (PDF or Google Drive link)</span>
                            <input
                                className={styles.input}
                                value={draft.hero.resumeUrl}
                                placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                                onChange={(e) => setHero({ resumeUrl: e.target.value })}
                            />
                            <span className={styles.fieldHint}>
                                Upload the PDF to Google Drive, share it as “Anyone with the link”, and paste the
                                link here. External links open in a new tab. You can also use a path like{' '}
                                <code>/resume.pdf</code> for a file placed in the site&apos;s public folder.
                            </span>
                        </label>
                        </div>
                    </div>

                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>Hero social icons</h2>
                        <SocialLinksEditor
                            label="Social links"
                            items={draft.hero.socials}
                            onChange={(socials) => setHero({ socials })}
                            simple
                        />
                    </div>
                </>
            ) : null}

            {subTab === 'about' ? (
                <>
                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>About card</h2>
                        <p className={styles.hint}>
                            Front face of the 3D flip card. The typing lines loop in the terminal-style box.
                        </p>
                        <div className={styles.grid2}>
                            <label className={styles.field}>
                                <span className={styles.label}>Heading prefix</span>
                                <input
                                    className={styles.input}
                                    value={draft.about.headingPrefix}
                                    onChange={(e) => setAbout({ headingPrefix: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Heading highlight</span>
                                <input
                                    className={styles.input}
                                    value={draft.about.headingHighlight}
                                    onChange={(e) => setAbout({ headingHighlight: e.target.value })}
                                />
                            </label>
                        </div>
                        <div className={styles.stack}>
                            <StringListEditor
                                label="Typing lines"
                                values={draft.about.typedLines}
                                onChange={(typedLines) => setAbout({ typedLines })}
                                placeholder="A sentence about you"
                                multiline
                            />
                            <label className={styles.field}>
                                <span className={styles.label}>Status text</span>
                                <input
                                    className={styles.input}
                                    value={draft.about.statusText}
                                    onChange={(e) => setAbout({ statusText: e.target.value })}
                                />
                            </label>
                        </div>
                    </div>

                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>About card — back side</h2>
                        <div className={styles.grid2}>
                            <label className={styles.field}>
                                <span className={styles.label}>Back heading prefix</span>
                                <input
                                    className={styles.input}
                                    value={draft.about.backHeadingPrefix}
                                    onChange={(e) => setAbout({ backHeadingPrefix: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Back heading highlight</span>
                                <input
                                    className={styles.input}
                                    value={draft.about.backHeadingHighlight}
                                    onChange={(e) => setAbout({ backHeadingHighlight: e.target.value })}
                                />
                            </label>
                        </div>
                        <SocialLinksEditor
                            label="Contact links"
                            items={draft.about.links}
                            onChange={(links) => setAbout({ links })}
                        />
                    </div>
                </>
            ) : null}

            {subTab === 'contact' ? (
                <>
                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>Contact section</h2>
                        <p className={styles.hint}>
                            Text shown on the left of the contact form. The form itself stays unchanged.
                        </p>
                        <div className={styles.grid2}>
                            <label className={styles.field}>
                                <span className={styles.label}>Vertical title</span>
                                <input
                                    className={styles.input}
                                    value={draft.contact.verticalTitle}
                                    onChange={(e) => setContact({ verticalTitle: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Heading line 1</span>
                                <input
                                    className={styles.input}
                                    value={draft.contact.headingLine1}
                                    onChange={(e) => setContact({ headingLine1: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Heading line 2</span>
                                <input
                                    className={styles.input}
                                    value={draft.contact.headingLine2}
                                    onChange={(e) => setContact({ headingLine2: e.target.value })}
                                />
                            </label>
                        </div>
                        <div className={styles.stack}>
                            <label className={styles.field}>
                                <span className={styles.label}>Description</span>
                                <textarea
                                    className={styles.textarea}
                                    rows={3}
                                    value={draft.contact.description}
                                    onChange={(e) => setContact({ description: e.target.value })}
                                />
                            </label>
                        </div>
                        <div className={styles.grid2}>
                            <label className={styles.field}>
                                <span className={styles.label}>Address</span>
                                <input
                                    className={styles.input}
                                    value={draft.contact.address}
                                    onChange={(e) => setContact({ address: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Phone (displayed)</span>
                                <input
                                    className={styles.input}
                                    value={draft.contact.phoneDisplay}
                                    onChange={(e) => setContact({ phoneDisplay: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Phone link</span>
                                <input
                                    className={styles.input}
                                    value={draft.contact.phoneHref}
                                    placeholder="tel:+254746841767"
                                    onChange={(e) => setContact({ phoneHref: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Email address</span>
                                <input
                                    className={styles.input}
                                    value={draft.contact.email}
                                    placeholder="you@example.com"
                                    onChange={(e) => setContact({ email: e.target.value })}
                                />
                            </label>
                        </div>
                    </div>

                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>Contact social icons</h2>
                        <SocialLinksEditor
                            label="Social links"
                            items={draft.contact.socials}
                            onChange={(socials) => setContact({ socials })}
                            simple
                        />
                    </div>
                </>
            ) : null}

            {subTab === 'general' ? (
                <>
                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>Navbar</h2>
                        <div className={styles.grid2}>
                            <label className={styles.field}>
                                <span className={styles.label}>Brand text</span>
                                <input
                                    className={styles.input}
                                    value={draft.navbar.brand}
                                    onChange={(e) => setNavbar({ brand: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>CTA button label</span>
                                <input
                                    className={styles.input}
                                    value={draft.navbar.ctaLabel}
                                    onChange={(e) => setNavbar({ ctaLabel: e.target.value })}
                                />
                            </label>
                        </div>
                        <NavLinksEditor
                            items={draft.navbar.links}
                            onChange={(links) => setNavbar({ links })}
                        />
                    </div>

                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>Section headings</h2>
                        <div className={styles.grid2}>
                            <label className={styles.field}>
                                <span className={styles.label}>Skills heading prefix</span>
                                <input
                                    className={styles.input}
                                    value={draft.headings.skillsPrefix}
                                    onChange={(e) => setHeadings({ skillsPrefix: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Skills heading highlight</span>
                                <input
                                    className={styles.input}
                                    value={draft.headings.skillsHighlight}
                                    onChange={(e) => setHeadings({ skillsHighlight: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Certificates heading prefix</span>
                                <input
                                    className={styles.input}
                                    value={draft.headings.certificatesPrefix}
                                    onChange={(e) => setHeadings({ certificatesPrefix: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Certificates heading highlight</span>
                                <input
                                    className={styles.input}
                                    value={draft.headings.certificatesHighlight}
                                    onChange={(e) => setHeadings({ certificatesHighlight: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Top projects heading</span>
                                <input
                                    className={styles.input}
                                    value={draft.headings.projectsTitle}
                                    onChange={(e) => setHeadings({ projectsTitle: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Other projects heading</span>
                                <input
                                    className={styles.input}
                                    value={draft.headings.otherProjectsTitle}
                                    onChange={(e) => setHeadings({ otherProjectsTitle: e.target.value })}
                                />
                            </label>
                        </div>
                        <label className={styles.field}>
                            <span className={styles.label}>Other projects description</span>
                            <textarea
                                className={styles.textarea}
                                rows={2}
                                value={draft.headings.otherProjectsDescription}
                                onChange={(e) => setHeadings({ otherProjectsDescription: e.target.value })}
                            />
                        </label>
                    </div>

                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>Website colours</h2>
                        <p className={styles.hint}>
                            The main colour and the gradient colour for each theme. The site’s dark and light toggle uses its own pair.
                        </p>
                        <div className={styles.grid2}>
                            <label className={styles.field}>
                                <span className={styles.label}>Dark theme: main colour</span>
                                <input
                                    className={styles.input}
                                    type="color"
                                    value={draft.display.themeColors.darkMain}
                                    onChange={(e) => setTheme({ darkMain: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Dark theme: gradient colour</span>
                                <input
                                    className={styles.input}
                                    type="color"
                                    value={draft.display.themeColors.darkSecond}
                                    onChange={(e) => setTheme({ darkSecond: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Light theme: main colour</span>
                                <input
                                    className={styles.input}
                                    type="color"
                                    value={draft.display.themeColors.lightMain}
                                    onChange={(e) => setTheme({ lightMain: e.target.value })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Light theme: gradient colour</span>
                                <input
                                    className={styles.input}
                                    type="color"
                                    value={draft.display.themeColors.lightSecond}
                                    onChange={(e) => setTheme({ lightSecond: e.target.value })}
                                />
                            </label>
                        </div>
                    </div>

                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>Skills globe</h2>
                        <p className={styles.hint}>
                            Skills are added and edited in the Skills tab. These control how they move on the globe.
                        </p>
                        <div className={styles.grid2}>
                            <label className={styles.field}>
                                <span className={styles.label}>Slowest speed (px/s)</span>
                                <input
                                    className={styles.input}
                                    type="number"
                                    min={1}
                                    max={200}
                                    step={1}
                                    value={draft.display.skillsGlobe.minSpeed}
                                    onChange={(e) => setGlobe({ minSpeed: Number(e.target.value) || 0 })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Fastest speed (px/s)</span>
                                <input
                                    className={styles.input}
                                    type="number"
                                    min={1}
                                    max={200}
                                    step={1}
                                    value={draft.display.skillsGlobe.maxSpeed}
                                    onChange={(e) => setGlobe({ maxSpeed: Number(e.target.value) || 0 })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Vertical speed ratio (0.1–4)</span>
                                <input
                                    className={styles.input}
                                    type="number"
                                    min={0.1}
                                    max={4}
                                    step={0.1}
                                    value={draft.display.skillsGlobe.verticalRatio}
                                    onChange={(e) => setGlobe({ verticalRatio: Number(e.target.value) || 0 })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Skills on the globe at once (1–12)</span>
                                <input
                                    className={styles.input}
                                    type="number"
                                    min={1}
                                    max={12}
                                    step={1}
                                    value={draft.display.skillsGlobe.visibleCount}
                                    onChange={(e) => setGlobe({ visibleCount: Number(e.target.value) || 1 })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Bounces before a skill is swapped (1–10)</span>
                                <input
                                    className={styles.input}
                                    type="number"
                                    min={1}
                                    max={10}
                                    step={1}
                                    value={draft.display.skillsGlobe.collisionsBeforeSwap}
                                    onChange={(e) => setGlobe({ collisionsBeforeSwap: Number(e.target.value) || 1 })}
                                />
                            </label>
                        </div>
                    </div>

                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>Certificate skill chips</h2>
                        <div className={styles.grid2}>
                            <label className={styles.field}>
                                <span className={styles.label}>Chips shown per certificate (1–10)</span>
                                <input
                                    className={styles.input}
                                    type="number"
                                    min={1}
                                    max={10}
                                    step={1}
                                    value={draft.display.certificateChips.perCard}
                                    onChange={(e) => setChips({ perCard: Number(e.target.value) || 1 })}
                                />
                            </label>
                            <label className={styles.field}>
                                <span className={styles.label}>Seconds between chip swaps (0.5–30)</span>
                                <input
                                    className={styles.input}
                                    type="number"
                                    min={0.5}
                                    max={30}
                                    step={0.5}
                                    value={draft.display.certificateChips.intervalSeconds}
                                    onChange={(e) => setChips({ intervalSeconds: Number(e.target.value) || 0.5 })}
                                />
                            </label>
                        </div>
                    </div>

                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>Footer</h2>
                        <label className={styles.field}>
                            <span className={styles.label}>Footer text</span>
                            <input
                                className={styles.input}
                                value={draft.footerText}
                                onChange={(e) => setDraft((d) => ({ ...d, footerText: e.target.value }))}
                            />
                        </label>
                    </div>
                </>
            ) : null}

            <div className={styles.saveBar}>
                <span className={styles.saveStatus}>
                    {status && (status.type === 'error' || !dirty) ? (
                        <span className={status.type === 'error' ? styles.noticeError : styles.noticeSuccess}>
                            {status.text}
                        </span>
                    ) : dirty ? (
                        'Unsaved changes'
                    ) : (
                        'No unsaved changes'
                    )}
                </span>
                <button
                    type="button"
                    className={styles.btn}
                    onClick={handleReset}
                    disabled={!dirty || saving}
                >
                    Reset
                </button>
                <button
                    type="button"
                    className={`${styles.btn} ${styles.btnPrimary}`}
                    onClick={() => void handleSave()}
                    disabled={!dirty || saving}
                >
                    {saving ? 'Saving…' : 'Save Site Content'}
                </button>
            </div>
        </div>
    );
}
