'use client';

import { useState } from 'react';
import { addDoc, collection, deleteDoc, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { getFirebase } from '@/lib/firebase';
import { sortByOrder } from '@/lib/normalize';
import type { Certificate } from '@/lib/types';
import { firestoreErrorMessage } from './utils';
import ImageUrlField from './ImageUrlField';
import styles from './admin.module.css';

interface CertificatesEditorProps {
    certificates: Certificate[];
    onReload: () => Promise<void>;
    onNotify: (toast: { type: 'success' | 'error'; text: string }) => void;
}

interface CertificateFormState {
    title: string;
    issuer: string;
    issuedDate: string;
    badgeUrl: string;
    imageUrl: string;
    skills: string;
    visible: boolean;
}

const emptyForm: CertificateFormState = {
    title: '',
    issuer: '',
    issuedDate: '',
    badgeUrl: '',
    imageUrl: '',
    skills: '',
    visible: true,
};

/** Splits the comma-separated skills textbox into a clean list. */
function parseSkills(text: string): string[] {
    return text
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
}

export default function CertificatesEditor({ certificates, onReload, onNotify }: CertificatesEditorProps) {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<CertificateFormState>(emptyForm);
    const [busy, setBusy] = useState(false);

    const sorted = sortByOrder(certificates);

    const openAdd = () => {
        setEditingId('new');
        setForm(emptyForm);
    };

    const openEdit = (certificate: Certificate) => {
        setEditingId(certificate.id);
        setForm({
            title: certificate.title,
            issuer: certificate.issuer,
            issuedDate: certificate.issuedDate,
            badgeUrl: certificate.badgeUrl,
            imageUrl: certificate.imageUrl,
            skills: certificate.skills.join(', '),
            visible: certificate.visible,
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
        if (!form.title.trim()) {
            onNotify({ type: 'error', text: 'Certificate title is required.' });
            return;
        }

        setBusy(true);
        try {
            const payload = {
                title: form.title.trim(),
                issuer: form.issuer.trim(),
                issuedDate: form.issuedDate.trim(),
                badgeUrl: form.badgeUrl.trim(),
                imageUrl: form.imageUrl.trim(),
                skills: parseSkills(form.skills),
                visible: form.visible,
            };

            if (editingId === 'new') {
                const order = sorted.length ? Math.max(...sorted.map((c) => c.order)) + 1 : 0;
                await addDoc(collection(fb.db, 'certificates'), { ...payload, order });
                onNotify({ type: 'success', text: 'Certificate added.' });
            } else if (editingId) {
                await updateDoc(doc(fb.db, 'certificates', editingId), payload);
                onNotify({ type: 'success', text: 'Certificate updated.' });
            }

            await onReload();
            closeForm();
        } catch (error) {
            console.error('Failed to save certificate:', error);
            onNotify({ type: 'error', text: firestoreErrorMessage(error) });
        } finally {
            setBusy(false);
        }
    };

    const handleDelete = async (certificate: Certificate) => {
        if (!window.confirm(`Delete the certificate "${certificate.title}"?`)) return;
        const fb = getFirebase();
        if (!fb) return;

        setBusy(true);
        try {
            await deleteDoc(doc(fb.db, 'certificates', certificate.id));
            onNotify({ type: 'success', text: 'Certificate deleted.' });
            if (editingId === certificate.id) closeForm();
            await onReload();
        } catch (error) {
            console.error('Failed to delete certificate:', error);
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
            reordered.forEach((certificate, i) => {
                batch.update(doc(fb.db, 'certificates', certificate.id), { order: i });
            });
            await batch.commit();
            await onReload();
        } catch (error) {
            console.error('Failed to reorder certificates:', error);
            onNotify({ type: 'error', text: firestoreErrorMessage(error) });
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                <div>
                    <h2 className={styles.sectionTitle}>Certificates</h2>
                    <p className={styles.hint} style={{ marginBottom: 0 }}>
                        Credentials shown in the “Certificates” section. Paste the Credly badge URL and image to link
                        each one to its verification page.
                    </p>
                </div>
                <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openAdd} disabled={busy}>
                    <i className="bx bx-plus"></i> Add Certificate
                </button>
            </div>

            {editingId ? (
                <form onSubmit={handleSubmit} className={styles.card} style={{ marginTop: 14 }}>
                    <h3 className={styles.formTitle}>
                        <i className={`bx ${editingId === 'new' ? 'bx-plus-circle' : 'bx-edit'}`}></i>
                        {editingId === 'new' ? 'New certificate' : 'Edit certificate'}
                    </h3>
                    <div className={styles.grid2}>
                        <label className={styles.field}>
                            <span className={styles.label}>Title</span>
                            <input
                                className={styles.input}
                                value={form.title}
                                placeholder="e.g. Cybersecurity Fundamentals"
                                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                                required
                            />
                        </label>
                        <label className={styles.field}>
                            <span className={styles.label}>Issuer</span>
                            <input
                                className={styles.input}
                                value={form.issuer}
                                placeholder="e.g. IBM SkillsBuild"
                                onChange={(e) => setForm((f) => ({ ...f, issuer: e.target.value }))}
                            />
                        </label>
                        <label className={styles.field}>
                            <span className={styles.label}>Issued date</span>
                            <input
                                className={styles.input}
                                value={form.issuedDate}
                                placeholder="e.g. October 26, 2026"
                                onChange={(e) => setForm((f) => ({ ...f, issuedDate: e.target.value }))}
                            />
                        </label>
                        <label className={styles.field}>
                            <span className={styles.label}>Credly badge URL</span>
                            <input
                                className={styles.input}
                                value={form.badgeUrl}
                                placeholder="https://www.credly.com/badges/..."
                                onChange={(e) => setForm((f) => ({ ...f, badgeUrl: e.target.value }))}
                            />
                        </label>
                    </div>
                    <div className={styles.stack}>
                        <label className={styles.field}>
                            <span className={styles.label}>Skills earned</span>
                            <textarea
                                className={styles.textarea}
                                value={form.skills}
                                onChange={(e) => setForm((f) => ({ ...f, skills: e.target.value }))}
                                placeholder="Cryptography, Incident Response, Threat Detection"
                            />
                            <span className={styles.hint}>Copy the Skills list from the Credly badge page. Separate with commas.</span>
                        </label>
                        <ImageUrlField
                            label="Badge image URL"
                            value={form.imageUrl}
                            onChange={(imageUrl) => setForm((f) => ({ ...f, imageUrl }))}
                            placeholder="https://images.credly.com/..."
                        />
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
                            {busy ? 'Saving…' : editingId === 'new' ? 'Add Certificate' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            ) : null}

            <div style={{ marginTop: 16 }}>
                {sorted.length === 0 ? (
                    <p className={styles.empty}>No certificates yet. Click “Add Certificate” to create your first one.</p>
                ) : (
                    sorted.map((certificate, index) => (
                        <div
                            key={certificate.id}
                            className={`${styles.itemCard} ${certificate.visible ? '' : styles.itemCardHidden}`}
                        >
                            {certificate.imageUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={certificate.imageUrl}
                                    alt={certificate.title}
                                    className={styles.thumb}
                                    style={{ objectFit: 'contain', padding: 6 }}
                                />
                            ) : (
                                <div className={styles.thumbFallback}>
                                    <i className="bx bx-award"></i>
                                </div>
                            )}
                            <div className={styles.itemMeta}>
                                <div className={styles.itemTitle}>
                                    {certificate.title || 'Untitled certificate'}
                                    {!certificate.visible ? <span className={`${styles.tag} ${styles.tagHidden}`}>Hidden</span> : null}
                                </div>
                                {certificate.issuer ? <div className={styles.itemStack}>{certificate.issuer}</div> : null}
                                {certificate.issuedDate ? <div className={styles.itemDesc}>{certificate.issuedDate}</div> : null}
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
                                    onClick={() => openEdit(certificate)}
                                    disabled={busy}
                                >
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    className={`${styles.btn} ${styles.btnSmall} ${styles.btnDanger}`}
                                    onClick={() => void handleDelete(certificate)}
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
