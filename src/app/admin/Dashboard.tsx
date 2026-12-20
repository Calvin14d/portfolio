'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { getFirebase } from '@/lib/firebase';
import { seedDefaults } from '@/lib/seed';
import { defaultSiteContent } from '@/lib/defaults';
import {
    normalizeProject,
    normalizeSiteContent,
    normalizeSkill,
    normalizeCertificate,
    sortByOrder,
} from '@/lib/normalize';
import type { Project, Skill, SiteContent, Certificate } from '@/lib/types';
import SiteContentEditor from './SiteContentEditor';
import SkillsEditor from './SkillsEditor';
import ProjectsEditor from './ProjectsEditor';
import CertificatesEditor from './CertificatesEditor';
import { firestoreErrorMessage } from './utils';
import styles from './admin.module.css';

export interface AdminUser {
    uid: string;
    email: string;
}

type TabId = 'site' | 'skills' | 'certs' | 'top' | 'other';
type Status = 'loading' | 'ready' | 'needs-seed' | 'error';

interface Toast {
    type: 'success' | 'error';
    text: string;
}

const TABS: Array<{ id: TabId; label: string; icon: string }> = [
    { id: 'site', label: 'Site Content', icon: 'bx-layout' },
    { id: 'skills', label: 'Skills', icon: 'bx-code-alt' },
    { id: 'certs', label: 'Certificates', icon: 'bx-award' },
    { id: 'top', label: 'Top Projects', icon: 'bx-star' },
    { id: 'other', label: 'Other Projects', icon: 'bx-folder' },
];

export default function Dashboard({ user }: { user: AdminUser }) {
    const [status, setStatus] = useState<Status>('loading');
    const [loadError, setLoadError] = useState('');
    const [site, setSite] = useState<SiteContent>(defaultSiteContent);
    const [skills, setSkills] = useState<Skill[]>([]);
    const [certificates, setCertificates] = useState<Certificate[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [activeTab, setActiveTab] = useState<TabId>('site');
    const [seeding, setSeeding] = useState(false);
    const [toast, setToast] = useState<Toast | null>(null);

    const loadAll = useCallback(async () => {
        const fb = getFirebase();
        if (!fb) {
            setLoadError('Firebase is not configured for this build.');
            setStatus('error');
            return;
        }

        try {
            const [contentSnap, skillsSnap, certificatesSnap, projectsSnap] = await Promise.all([
                getDoc(doc(fb.db, 'siteContent', 'main')),
                getDocs(collection(fb.db, 'skills')),
                getDocs(collection(fb.db, 'certificates')),
                getDocs(collection(fb.db, 'projects')),
            ]);

            if (!contentSnap.exists()) {
                setStatus('needs-seed');
                return;
            }

            setSite(normalizeSiteContent(contentSnap.data()));
            setSkills(
                sortByOrder(skillsSnap.docs.map((d) => normalizeSkill(d.id, d.data()))),
            );
            setCertificates(
                sortByOrder(certificatesSnap.docs.map((d) => normalizeCertificate(d.id, d.data()))),
            );
            setProjects(
                sortByOrder(projectsSnap.docs.map((d) => normalizeProject(d.id, d.data()))),
            );
            setStatus('ready');
        } catch (error) {
            console.error('Failed to load admin data:', error);
            setLoadError(firestoreErrorMessage(error));
            setStatus('error');
        }
    }, []);

    useEffect(() => {
        void loadAll();
    }, [loadAll]);

    useEffect(() => {
        if (!toast) return;
        const timeout = setTimeout(() => setToast(null), 4500);
        return () => clearTimeout(timeout);
    }, [toast]);

    const handleSignOut = async () => {
        const fb = getFirebase();
        if (fb) await signOut(fb.auth);
    };

    const handleSeed = async () => {
        const fb = getFirebase();
        if (!fb) return;
        if (
            !window.confirm(
                'Initialize Firestore with the built-in portfolio content?\n\nThis writes the default site content, skills and projects. Existing documents with the same IDs will be overwritten.',
            )
        ) {
            return;
        }

        setSeeding(true);
        try {
            await seedDefaults(fb.db);
            await loadAll();
            setToast({ type: 'success', text: 'Content initialized. You can now edit everything below.' });
        } catch (error) {
            console.error('Seeding failed:', error);
            setToast({ type: 'error', text: firestoreErrorMessage(error) });
        } finally {
            setSeeding(false);
        }
    };

    const header = (
        <header className={styles.topbar}>
            <div className={styles.brandBlock}>
                <h1 className={styles.title}>
                    Admin <span className={styles.titleAccent}>Panel</span>
                </h1>
                <span className={styles.subtitle}>Portfolio content manager</span>
            </div>
            <div className={styles.userBlock}>
                <span>{user.email || user.uid}</span>
                <Link href="/" className={`${styles.btn} ${styles.btnSmall}`}>
                    <i className="bx bx-link-external"></i> View site
                </Link>
                <button type="button" className={`${styles.btn} ${styles.btnSmall}`} onClick={handleSignOut}>
                    <i className="bx bx-log-out"></i> Sign out
                </button>
            </div>
        </header>
    );

    if (status === 'loading') {
        return (
            <div className={styles.page}>
                <div className={styles.container}>
                    {header}
                    <div className={styles.card}>
                        <p className={styles.empty}>Loading content…</p>
                    </div>
                </div>
            </div>
        );
    }

    if (status === 'error') {
        return (
            <div className={styles.page}>
                <div className={styles.container}>
                    {header}
                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>Could not load content</h2>
                        <p className={styles.hint}>{loadError}</p>
                        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => void loadAll()}>
                            Try again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (status === 'needs-seed') {
        return (
            <div className={styles.page}>
                <div className={styles.container}>
                    {header}
                    <div className={styles.card}>
                        <h2 className={styles.sectionTitle}>Initialize your content</h2>
                        <p className={styles.hint}>
                            Firestore is connected but the site content has not been created yet. Click the button
                            below to copy the current built-in portfolio content (hero, about, contact, skills,
                            top projects and other projects) into Firestore. After that you can edit everything
                            from this panel and changes go live on the site immediately.
                        </p>
                        <button
                            type="button"
                            className={`${styles.btn} ${styles.btnPrimary}`}
                            onClick={() => void handleSeed()}
                            disabled={seeding}
                        >
                            {seeding ? 'Initializing…' : 'Initialize content from current site'}
                        </button>
                        {toast ? (
                            <p className={toast.type === 'error' ? styles.noticeError : styles.noticeSuccess} style={{ marginTop: 14 }}>
                                {toast.text}
                            </p>
                        ) : null}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                {header}

                <div className={styles.tabs} role="tablist" aria-label="Content sections">
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tab.id}
                            className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <i className={`bx ${tab.icon}`}></i>
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className={activeTab === 'site' ? '' : styles.hiddenPanel}>
                    <SiteContentEditor content={site} onSaved={setSite} />
                </div>

                <div className={activeTab === 'skills' ? '' : styles.hiddenPanel}>
                    <SkillsEditor skills={skills} onReload={loadAll} onNotify={setToast} />
                </div>

                <div className={activeTab === 'certs' ? '' : styles.hiddenPanel}>
                    <CertificatesEditor certificates={certificates} onReload={loadAll} onNotify={setToast} />
                </div>

                <div className={activeTab === 'top' ? '' : styles.hiddenPanel}>
                    <ProjectsEditor
                        category="top"
                        projects={projects}
                        onReload={loadAll}
                        onNotify={setToast}
                    />
                </div>

                <div className={activeTab === 'other' ? '' : styles.hiddenPanel}>
                    <ProjectsEditor
                        category="other"
                        projects={projects}
                        onReload={loadAll}
                        onNotify={setToast}
                    />
                </div>
            </div>

            {toast ? (
                <div className={`${styles.toast} ${toast.type === 'error' ? styles.toastError : ''}`} role="status">
                    {toast.text}
                </div>
            ) : null}
        </div>
    );
}
