'use client';

import { useState } from 'react';
import { addDoc, collection, deleteDoc, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { getFirebase } from '@/lib/firebase';
import { sortByOrder } from '@/lib/normalize';
import type { Project, ProjectCategory } from '@/lib/types';
import { firestoreErrorMessage } from './utils';
import ImageUrlField from './ImageUrlField';
import styles from './admin.module.css';

interface ProjectsEditorProps {
    category: ProjectCategory;
    projects: Project[];
    onReload: () => Promise<void>;
    onNotify: (toast: { type: 'success' | 'error'; text: string }) => void;
}

interface ProjectFormState {
    title: string;
    description: string;
    details: string;
    stack: string;
    imageUrl: string;
    githubUrl: string;
    liveUrl: string;
    category: ProjectCategory;
    visible: boolean;
}

function emptyForm(category: ProjectCategory): ProjectFormState {
    return {
        title: '',
        description: '',
        details: '',
        stack: '',
        imageUrl: '',
        githubUrl: '',
        liveUrl: '',
        category,
        visible: true,
    };
}

export default function ProjectsEditor({ category, projects, onReload, onNotify }: ProjectsEditorProps) {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<ProjectFormState>(() => emptyForm(category));
    const [busy, setBusy] = useState(false);

    const items = sortByOrder(projects.filter((p) => p.category === category));
    const isTop = category === 'top';
    const label = isTop ? 'Top Project' : 'Other Project';

    const openAdd = () => {
        setEditingId('new');
        setForm(emptyForm(category));
    };

    const openEdit = (project: Project) => {
        setEditingId(project.id);
        setForm({
            title: project.title,
            description: project.description,
            details: project.details,
            stack: project.stack,
            imageUrl: project.imageUrl,
            githubUrl: project.githubUrl,
            liveUrl: project.liveUrl,
            category: project.category,
            visible: project.visible,
        });
    };

    const closeForm = () => {
        setEditingId(null);
        setForm(emptyForm(category));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fb = getFirebase();
        if (!fb) return;
        if (!form.title.trim()) {
            onNotify({ type: 'error', text: 'Project title is required.' });
            return;
        }

        setBusy(true);
        try {
            const payload = {
                title: form.title.trim(),
                description: form.description,
                details: form.details,
                stack: form.stack,
                imageUrl: form.imageUrl.trim(),
                githubUrl: form.githubUrl.trim(),
                liveUrl: form.liveUrl.trim(),
                category: form.category,
                visible: form.visible,
            };

            if (editingId === 'new') {
                const sameCategory = sortByOrder(
                    projects.filter((p) => p.category === payload.category),
                );
                const order = sameCategory.length
                    ? Math.max(...sameCategory.map((p) => p.order)) + 1
                    : 0;
                await addDoc(collection(fb.db, 'projects'), { ...payload, order });
                onNotify({ type: 'success', text: `${label} added.` });
            } else if (editingId) {
                const existing = projects.find((p) => p.id === editingId);
                const update: Record<string, unknown> = { ...payload };

                // Moving a project to the other category: append it to the end
                // of that category's ordering.
                if (existing && existing.category !== payload.category) {
                    const targetItems = sortByOrder(
                        projects.filter((p) => p.category === payload.category && p.id !== editingId),
                    );
                    update.order = targetItems.length
                        ? Math.max(...targetItems.map((p) => p.order)) + 1
                        : 0;
                }

                await updateDoc(doc(fb.db, 'projects', editingId), update);
                onNotify({ type: 'success', text: `${label} updated.` });
            }

            await onReload();
            closeForm();
        } catch (error) {
            console.error('Failed to save project:', error);
            onNotify({ type: 'error', text: firestoreErrorMessage(error) });
        } finally {
            setBusy(false);
        }
    };

    const handleDelete = async (project: Project) => {
        if (!window.confirm(`Delete the project "${project.title}"?`)) return;
        const fb = getFirebase();
        if (!fb) return;

        setBusy(true);
        try {
            await deleteDoc(doc(fb.db, 'projects', project.id));
            onNotify({ type: 'success', text: 'Project deleted.' });
            if (editingId === project.id) closeForm();
            await onReload();
        } catch (error) {
            console.error('Failed to delete project:', error);
            onNotify({ type: 'error', text: firestoreErrorMessage(error) });
        } finally {
            setBusy(false);
        }
    };

    const toggleVisible = async (project: Project) => {
        const fb = getFirebase();
        if (!fb) return;

        setBusy(true);
        try {
            await updateDoc(doc(fb.db, 'projects', project.id), { visible: !project.visible });
            await onReload();
        } catch (error) {
            console.error('Failed to update visibility:', error);
            onNotify({ type: 'error', text: firestoreErrorMessage(error) });
        } finally {
            setBusy(false);
        }
    };

    const move = async (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= items.length) return;
        const fb = getFirebase();
        if (!fb) return;

        const reordered = [...items];
        [reordered[index], reordered[target]] = [reordered[target], reordered[index]];

        setBusy(true);
        try {
            const batch = writeBatch(fb.db);
            reordered.forEach((project, i) => {
                batch.update(doc(fb.db, 'projects', project.id), { order: i });
            });
            await batch.commit();
            await onReload();
        } catch (error) {
            console.error('Failed to reorder projects:', error);
            onNotify({ type: 'error', text: firestoreErrorMessage(error) });
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                <div>
                    <h2 className={styles.sectionTitle}>{isTop ? 'Top Projects' : 'Other Projects'}</h2>
                    <p className={styles.hint} style={{ marginBottom: 0 }}>
                        {isTop
                            ? 'Cards shown in the 3D spinning carousel. The circle adjusts automatically to the number of visible projects.'
                            : 'Cards shown in the “Other Projects” grid below the carousel. Each card opens a details popup when “View Project” is clicked.'}
                    </p>
                </div>
                <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openAdd} disabled={busy}>
                    <i className="bx bx-plus"></i> Add {isTop ? 'Top' : 'Other'} Project
                </button>
            </div>

            {editingId ? (
                <form onSubmit={handleSubmit} className={styles.card} style={{ marginTop: 14 }}>
                    <h3 className={styles.formTitle}>
                        <i className={`bx ${editingId === 'new' ? 'bx-plus-circle' : 'bx-edit'}`}></i>
                        {editingId === 'new' ? `New ${label.toLowerCase()}` : `Edit ${label.toLowerCase()}`}
                    </h3>
                    <div className={styles.grid2}>
                        <label className={styles.field}>
                            <span className={styles.label}>Title</span>
                            <input
                                className={styles.input}
                                value={form.title}
                                placeholder="e.g. AI Security Analyzer"
                                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                                required
                            />
                        </label>
                        <label className={styles.field}>
                            <span className={styles.label}>Stack / technologies</span>
                            <input
                                className={styles.input}
                                value={form.stack}
                                placeholder="Python, TensorFlow"
                                onChange={(e) => setForm((f) => ({ ...f, stack: e.target.value }))}
                            />
                        </label>
                    </div>
                    <div className={styles.stack}>
                        <label className={styles.field}>
                            <span className={styles.label}>Short description (on the card)</span>
                            <textarea
                                className={styles.textarea}
                                rows={2}
                                value={form.description}
                                placeholder="One-line summary shown on the card"
                                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                            />
                        </label>
                        <label className={styles.field}>
                            <span className={styles.label}>Full details (in the “View Project” popup)</span>
                            <textarea
                                className={styles.textarea}
                                rows={5}
                                value={form.details}
                                placeholder="Tell visitors more about the project: what it does, features, what you learned, results… Leave a blank line to start a new paragraph."
                                onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))}
                            />
                        </label>
                    </div>
                    <div className={styles.grid2}>
                        <label className={styles.field}>
                            <span className={styles.label}>GitHub repository URL</span>
                            <input
                                className={styles.input}
                                value={form.githubUrl}
                                placeholder="https://github.com/username/repo"
                                onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))}
                            />
                        </label>
                        <label className={styles.field}>
                            <span className={styles.label}>Live site URL</span>
                            <input
                                className={styles.input}
                                value={form.liveUrl}
                                placeholder="https://my-project.com"
                                onChange={(e) => setForm((f) => ({ ...f, liveUrl: e.target.value }))}
                            />
                        </label>
                    </div>
                    <div className={styles.stack}>
                        <ImageUrlField
                            label="Image URL"
                            value={form.imageUrl}
                            onChange={(imageUrl) => setForm((f) => ({ ...f, imageUrl }))}
                            placeholder="https://... or /img/projects/example.jpg"
                        />
                    </div>
                    <div className={styles.split} style={{ marginBottom: 14 }}>
                        <label className={styles.field}>
                            <span className={styles.label}>Category</span>
                            <select
                                className={styles.select}
                                value={form.category}
                                onChange={(e) =>
                                    setForm((f) => ({ ...f, category: e.target.value as ProjectCategory }))
                                }
                            >
                                <option value="top">Top Projects (carousel)</option>
                                <option value="other">Other Projects (grid)</option>
                            </select>
                        </label>
                        <label className={styles.checkboxRow} style={{ marginTop: 16 }}>
                            <input
                                type="checkbox"
                                checked={form.visible}
                                onChange={(e) => setForm((f) => ({ ...f, visible: e.target.checked }))}
                            />
                            Visible on the site
                        </label>
                    </div>
                    <div className={styles.actions}>
                        <button type="button" className={styles.btn} onClick={closeForm} disabled={busy}>
                            Cancel
                        </button>
                        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={busy}>
                            {busy ? 'Saving…' : editingId === 'new' ? `Add ${label}` : 'Save Changes'}
                        </button>
                    </div>
                </form>
            ) : null}

            <div style={{ marginTop: 16 }}>
                {items.length === 0 ? (
                    <p className={styles.empty}>
                        No {isTop ? 'top' : 'other'} projects yet. Click “Add {isTop ? 'Top' : 'Other'} Project”
                        to create one.
                    </p>
                ) : (
                    items.map((project, index) => (
                        <div
                            key={project.id}
                            className={`${styles.itemCard} ${project.visible ? '' : styles.itemCardHidden}`}
                        >
                            {project.imageUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={project.imageUrl} alt={project.title} className={styles.thumb} />
                            ) : (
                                <div className={styles.thumbFallback}>
                                    <i className="bx bx-image"></i>
                                </div>
                            )}
                            <div className={styles.itemMeta}>
                                <div className={styles.itemTitle}>
                                    {project.title || 'Untitled project'}
                                    {!project.visible ? (
                                        <span className={`${styles.tag} ${styles.tagHidden}`}>Hidden</span>
                                    ) : null}
                                </div>
                                {project.description ? (
                                    <div className={styles.itemDesc}>{project.description}</div>
                                ) : null}
                                {project.stack ? <div className={styles.itemStack}>{project.stack}</div> : null}
                            </div>
                            <div className={styles.actions}>
                                <button
                                    type="button"
                                    className={styles.iconBtn}
                                    aria-label={project.visible ? 'Hide project' : 'Show project'}
                                    title={project.visible ? 'Hide project' : 'Show project'}
                                    disabled={busy}
                                    onClick={() => void toggleVisible(project)}
                                >
                                    <i className={`bx ${project.visible ? 'bx-hide' : 'bx-show'}`}></i>
                                </button>
                                <button
                                    type="button"
                                    className={styles.iconBtn}
                                    aria-label="Move up"
                                    disabled={busy || index === 0}
                                    onClick={() => void move(index, -1)}
                                >
                                    <i className="bx bx-up-arrow-alt"></i>
                                </button>
                                <button
                                    type="button"
                                    className={styles.iconBtn}
                                    aria-label="Move down"
                                    disabled={busy || index === items.length - 1}
                                    onClick={() => void move(index, 1)}
                                >
                                    <i className="bx bx-down-arrow-alt"></i>
                                </button>
                                <button
                                    type="button"
                                    className={`${styles.btn} ${styles.btnSmall}`}
                                    onClick={() => openEdit(project)}
                                    disabled={busy}
                                >
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    className={`${styles.btn} ${styles.btnSmall} ${styles.btnDanger}`}
                                    onClick={() => void handleDelete(project)}
                                    disabled={busy}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
