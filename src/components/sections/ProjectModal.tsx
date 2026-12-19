'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { Project } from '@/lib/types';
import { EASE_OUT_EXPO } from '@/lib/motion';
import { triggerRipple } from '@/lib/ripple';
import styles from './Projects.module.css';

interface ProjectModalProps {
    project: Project;
    onClose: () => void;
}

function normalizeUrl(url: string): string {
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (/^(https?:|mailto:|tel:)/i.test(trimmed) || trimmed.startsWith('/') || trimmed.startsWith('#')) {
        return trimmed;
    }
    return `https://${trimmed}`;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
    const liveUrl = normalizeUrl(project.liveUrl);
    const githubUrl = normalizeUrl(project.githubUrl);
    const details = project.details?.trim();
    const sharedLayoutId =
        project.category === 'other' ? `project-img-${project.id}` : undefined;
    const [imageLoaded, setImageLoaded] = useState(false);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [onClose]);

    const handleImageLoad = () => setImageLoaded(true);

    return (
        <motion.div
            className={styles.modalOverlay}
            onClick={onClose}
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
        >
            <motion.div
                className={styles.modal}
                role="dialog"
                aria-modal="true"
                aria-labelledby="project-modal-title"
                onClick={(e) => e.stopPropagation()}
                initial={sharedLayoutId ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }}
                animate={sharedLayoutId ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                exit={sharedLayoutId ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            >
                <button
                    type="button"
                    className={styles.modalClose}
                    onClick={onClose}
                    aria-label="Close project details"
                >
                    <i className="bx bx-x"></i>
                </button>

                <div className={styles.modalImageWrap} data-loaded={imageLoaded ? 'true' : 'false'}>
                    {project.imageUrl ? (
                        sharedLayoutId ? (
                            <motion.img
                                layoutId={sharedLayoutId}
                                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                src={project.imageUrl}
                                alt={project.title}
                                className={styles.modalImage}
                                onLoad={handleImageLoad}
                                onError={handleImageLoad}
                            />
                        ) : (
                            <motion.img
                                src={project.imageUrl}
                                alt={project.title}
                                className={styles.modalImage}
                                initial={{ opacity: 0, scale: 1.05 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                                onLoad={handleImageLoad}
                                onError={handleImageLoad}
                            />
                        )
                    ) : (
                        <div className={styles.modalImageFallback}>
                            <i className="bx bx-image"></i>
                        </div>
                    )}
                </div>

                <div className={styles.modalBody}>
                    <span className={styles.modalCategory}>
                        {project.category === 'top' ? 'Top Project' : 'Other Project'}
                    </span>
                    <h2 id="project-modal-title" className={styles.modalTitle}>
                        {project.title || 'Untitled project'}
                    </h2>

                    {project.description ? (
                        <p className={styles.modalDesc}>{project.description}</p>
                    ) : null}

                    {details ? (
                        <div className={styles.modalDetails}>
                            {details.split(/\n{2,}/).map((paragraph, index) => (
                                <p key={index}>{paragraph}</p>
                            ))}
                        </div>
                    ) : null}

                    {project.stack ? (
                        <div className={styles.modalStack}>
                            <span>Stack</span> {project.stack}
                        </div>
                    ) : null}

                    {liveUrl || githubUrl ? (
                        <div className={styles.modalLinks}>
                            {liveUrl ? (
                                <a
                                    href={liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`${styles.modalLinkPrimary} btn-shine`}
                                    onClick={triggerRipple}
                                >
                                    <i className="bx bx-link-external"></i> Live Site
                                </a>
                            ) : null}
                            {githubUrl ? (
                                <a
                                    href={githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`${styles.modalLinkSecondary} btn-shine`}
                                    onClick={triggerRipple}
                                >
                                    <i className="bx bxl-github"></i> GitHub Repo
                                </a>
                            ) : null}
                        </div>
                    ) : (
                        <p className={styles.modalNoLinks}>No live site or GitHub link added for this project yet.</p>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
}
