'use client';

import { useState } from 'react';
import { addDoc, collection, deleteDoc, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { getFirebase } from '@/lib/firebase';
import { sortByOrder } from '@/lib/normalize';
import type { Skill } from '@/lib/types';
import { firestoreErrorMessage } from './utils';
import ImageUrlField from './ImageUrlField';
import styles from './admin.module.css';

interface SkillsEditorProps {
    skills: Skill[];
    onReload: () => Promise<void>;
    onNotify: (toast: { type: 'success' | 'error'; text: string }) => void;
}

interface SkillFormState {
    name: string;
    iconUrl: string;
    terminalText: string;
    category: string;
    level: string;
    visible: boolean;
}

const emptyForm: SkillFormState = {
    name: '',
    iconUrl: '',
    terminalText: '',
    category: '',
    level: '80',
    visible: true,
};

/** Clamps a user-entered proficiency value to 0–100. */
function parseLevel(value: string): number {
    const parsed = Number.parseInt(value, 10);
    if (!Number.isFinite(parsed)) return 80;
    return Math.max(0, Math.min(100, parsed));
}

export default function SkillsEditor({ skills, onReload, onNotify }: SkillsEditorProps) {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<SkillFormState>(emptyForm);
    const [busy, setBusy] = useState(false);

    const sorted = sortByOrder(skills);

    const openAdd = () => {
        setEditingId('new');
        setForm(emptyForm);
    };

    const openEdit = (skill: Skill) => {
        setEditingId(skill.id);
        setForm({
            name: skill.name,
            iconUrl: skill.iconUrl,
            terminalText: skill.terminalText,
            category: skill.category,
            level: String(skill.level),
            visible: skill.visible,
        });
    };

    const closeForm = () => {
        setEditingId(null);
        setForm(emptyForm);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fb = getFirebase();
        if (!fb) return;
        if (!form.name.trim()) {
            onNotify({ type: 'error', text: 'Skill name is required.' });
            return;
        }

        setBusy(true);
        try {
            const payload = {
                name: form.name.trim(),
                iconUrl: form.iconUrl.trim(),
                terminalText: form.terminalText,
                category: form.category.trim(),
                level: parseLevel(form.level),
                visible: form.visible,
            };

            if (editingId === 'new') {
                const order = sorted.length ? Math.max(...sorted.map((s) => s.order)) + 1 : 0;
                await addDoc(collection(fb.db, 'skills'), { ...payload, order });
                onNotify({ type: 'success', text: 'Skill added.' });
            } else if (editingId) {
                await updateDoc(doc(fb.db, 'skills', editingId), payload);
                onNotify({ type: 'success', text: 'Skill updated.' });
            }

            await onReload();
            closeForm();
        } catch (error) {
            console.error('Failed to save skill:', error);
            onNotify({ type: 'error', text: firestoreErrorMessage(error) });
        } finally {
            setBusy(false);
        }
    };

    const handleDelete = async (skill: Skill) => {
        if (!window.confirm(`Delete the skill "${skill.name}"?`)) return;
        const fb = getFirebase();
        if (!fb) return;

        setBusy(true);
        try {
            await deleteDoc(doc(fb.db, 'skills', skill.id));
            onNotify({ type: 'success', text: 'Skill deleted.' });
            if (editingId === skill.id) closeForm();
            await onReload();
        } catch (error) {
            console.error('Failed to delete skill:', error);
            onNotify({ type: 'error', text: firestoreErrorMessage(error) });
        } finally {
            setBusy(false);
        }
    };

    const move = async (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= sorted.length) return;
        const fb = getFirebase();
        if (!fb) return;

        const reordered = [...sorted];
        [reordered[index], reordered[target]] = [reordered[target], reordered[index]];

        setBusy(true);
        try {
            const batch = writeBatch(fb.db);
            reordered.forEach((skill, i) => {
                batch.update(doc(fb.db, 'skills', skill.id), { order: i });
            });
            await batch.commit();
            await onReload();
        } catch (error) {
            console.error('Failed to reorder skills:', error);
            onNotify({ type: 'error', text: firestoreErrorMessage(error) });
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                <div>
                    <h2 className={styles.sectionTitle}>Skills</h2>
                    <p className={styles.hint} style={{ marginBottom: 0 }}>
                        Tiles displayed in the “My Skills” section. Hidden skills stay saved but are not shown on the
                        site.
                    </p>
                </div>
                <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openAdd} disabled={busy}>
                    <i className="bx bx-plus"></i> Add Skill
                </button>
            </div>

            {editingId ? (
                <form onSubmit={handleSubmit} className={styles.card} style={{ marginTop: 14 }}>
                    <h3 className={styles.formTitle}>
                        <i className={`bx ${editingId === 'new' ? 'bx-plus-circle' : 'bx-edit'}`}></i>
                        {editingId === 'new' ? 'New skill' : 'Edit skill'}
                    </h3>
                    <div className={styles.grid2}>
                        <label className={styles.field}>
                            <span className={styles.label}>Name</span>
                            <input
                                className={styles.input}
                                value={form.name}
                                placeholder="e.g. Python"
                                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                required
                            />
                        </label>
                        <label className={styles.field}>
                            <span className={styles.label}>Terminal text (hover)</span>
                            <input
                                className={styles.input}
                                value={form.terminalText}
                                placeholder=">>> Python ready"
                                onChange={(e) => setForm((f) => ({ ...f, terminalText: e.target.value }))}
                            />
                        </label>
                    </div>
                    <div className={styles.grid2}>
                        <label className={styles.field}>
                            <span className={styles.label}>Category</span>
                            <input
                                className={styles.input}
                                value={form.category}
                                placeholder="e.g. Security Tools"
                                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                            />
                            <span className={styles.fieldHint}>
                                Skills are grouped into cards by this label. Leave empty to use “General”.
                            </span>
                        </label>
                        <label className={styles.field}>
                            <span className={styles.label}>Proficiency (0–100)</span>
                            <input
                                className={styles.input}
                                type="number"
                                min={0}
                                max={100}
                                value={form.level}
                                onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))}
                            />
                        </label>
                    </div>
                    <div className={styles.stack}>
                        <ImageUrlField
                            label="Icon image URL"
                            value={form.iconUrl}
                            onChange={(iconUrl) => setForm((f) => ({ ...f, iconUrl }))}
                            placeholder="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/..."
                            iconPreview
                        />
                        <span className={styles.fieldHint}>
                            Tip: find free tech icons on{' '}
                            <a
                                href="https://devicon.dev/"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                devicon.dev
                            </a>{' '}
                            and paste the CDN URL, e.g.{' '}
                            <code>https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg</code>
                        </span>
                        <label className={styles.checkboxRow}>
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
                            {busy ? 'Saving…' : editingId === 'new' ? 'Add Skill' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            ) : null}

            <div style={{ marginTop: 16 }}>
                {sorted.length === 0 ? (
                    <p className={styles.empty}>No skills yet. Click “Add Skill” to create your first one.</p>
                ) : (
                    sorted.map((skill, index) => (
                        <div
                            key={skill.id}
                            className={`${styles.itemCard} ${skill.visible ? '' : styles.itemCardHidden}`}
                        >
                            {skill.iconUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={skill.iconUrl} alt={skill.name} className={styles.thumb} style={{ objectFit: 'contain', padding: 6 }} />
                            ) : (
                                <div className={styles.thumbFallback}>
                                    <i className="bx bx-code-alt"></i>
                                </div>
                            )}
                            <div className={styles.itemMeta}>
                                <div className={styles.itemTitle}>
                                    {skill.name || 'Untitled skill'}
                                    {!skill.visible ? <span className={`${styles.tag} ${styles.tagHidden}`}>Hidden</span> : null}
                                </div>
                                {skill.terminalText ? <div className={styles.itemStack}>{skill.terminalText}</div> : null}
                            </div>
                            <div className={styles.actions}>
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
                                    disabled={busy || index === sorted.length - 1}
                                    onClick={() => void move(index, 1)}
                                >
                                    <i className="bx bx-down-arrow-alt"></i>
                                </button>
                                <button
                                    type="button"
                                    className={`${styles.btn} ${styles.btnSmall}`}
                                    onClick={() => openEdit(skill)}
                                    disabled={busy}
                                >
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    className={`${styles.btn} ${styles.btnSmall} ${styles.btnDanger}`}
                                    onClick={() => void handleDelete(skill)}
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
