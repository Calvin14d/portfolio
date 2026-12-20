'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { getFirebase } from './firebase';
import { defaultCertificates, defaultProjects, defaultSiteContent, defaultSkills } from './defaults';
import {
    normalizeCertificate,
    normalizeProject,
    normalizeSiteContent,
    normalizeSkill,
    sortByOrder,
} from './normalize';
import type { Certificate, Project, Skill, SiteContent } from './types';

export interface SiteData {
    site: SiteContent;
    skills: Skill[];
    projects: Project[];
    certificates: Certificate[];
}

const fallbackData: SiteData = {
    site: defaultSiteContent,
    skills: defaultSkills,
    projects: defaultProjects,
    certificates: defaultCertificates,
};

const ContentContext = createContext<SiteData>(fallbackData);

/**
 * Subscribes to Firestore once for the whole app and exposes live content.
 * Falls back to the built-in defaults until Firestore has been seeded or if
 * Firebase is not configured / unreachable.
 */
export function ContentProvider({ children }: { children: React.ReactNode }) {
    const [seeded, setSeeded] = useState(false);
    const [site, setSite] = useState<SiteContent>(defaultSiteContent);
    const [skillDocs, setSkillDocs] = useState<Skill[] | null>(null);
    const [projectDocs, setProjectDocs] = useState<Project[] | null>(null);
    const [certificateDocs, setCertificateDocs] = useState<Certificate[] | null>(null);

    useEffect(() => {
        const fb = getFirebase();
        if (!fb) return;
        const { db } = fb;

        const unsubContent = onSnapshot(
            doc(db, 'siteContent', 'main'),
            (snap) => {
                if (snap.exists()) {
                    setSite(normalizeSiteContent(snap.data()));
                    setSeeded(true);
                } else {
                    setSite(defaultSiteContent);
                    setSeeded(false);
                }
            },
            (error) => {
                console.error('Failed to load site content:', error);
            },
        );

        const unsubSkills = onSnapshot(
            collection(db, 'skills'),
            (snap) => {
                setSkillDocs(
                    sortByOrder(snap.docs.map((docSnap) => normalizeSkill(docSnap.id, docSnap.data()))),
                );
            },
            (error) => {
                console.error('Failed to load skills:', error);
            },
        );

        const unsubProjects = onSnapshot(
            collection(db, 'projects'),
            (snap) => {
                setProjectDocs(
                    sortByOrder(snap.docs.map((docSnap) => normalizeProject(docSnap.id, docSnap.data()))),
                );
            },
            (error) => {
                console.error('Failed to load projects:', error);
            },
        );

        const unsubCertificates = onSnapshot(
            collection(db, 'certificates'),
            (snap) => {
                setCertificateDocs(
                    sortByOrder(
                        snap.docs.map((docSnap) => normalizeCertificate(docSnap.id, docSnap.data())),
                    ),
                );
            },
            (error) => {
                console.error('Failed to load certificates:', error);
            },
        );

        return () => {
            unsubContent();
            unsubSkills();
            unsubProjects();
            unsubCertificates();
        };
    }, []);

    const value = useMemo<SiteData>(() => {
        if (!seeded) return fallbackData;
        return {
            site,
            skills: skillDocs ?? defaultSkills,
            projects: projectDocs ?? defaultProjects,
            certificates: certificateDocs ?? defaultCertificates,
        };
    }, [seeded, site, skillDocs, projectDocs, certificateDocs]);

    return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): SiteData {
    return useContext(ContentContext);
}
