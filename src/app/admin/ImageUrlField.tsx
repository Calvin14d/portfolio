'use client';

import { useRef, useState } from 'react';
import { isCloudinaryConfigured, uploadImageToCloudinary } from '@/lib/cloudinary';
import styles from './admin.module.css';

interface ImageUrlFieldProps {
    label: string;
    value: string;
    onChange: (url: string) => void;
    placeholder?: string;
    /** Show a small square preview (for skill icons) instead of the default image preview. */
    iconPreview?: boolean;
    hint?: string;
}

export default function ImageUrlField({
    label,
    value,
    onChange,
    placeholder,
    iconPreview = false,
    hint,
}: ImageUrlFieldProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [fileName, setFileName] = useState('');

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        // Reset the input so picking the same file again triggers onChange.
        e.target.value = '';
        if (!file) return;

        setError('');
        setUploading(true);
        setFileName(file.name);
        try {
            const url = await uploadImageToCloudinary(file);
            onChange(url);
        } catch (err) {
            console.error('Image upload failed:', err);
            setError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className={styles.field}>
            <span className={styles.label}>{label}</span>
            <div className={styles.imageFieldRow}>
                <input
                    className={styles.input}
                    value={value}
                    placeholder={placeholder}
                    onChange={(e) => onChange(e.target.value)}
                />
                <button
                    type="button"
                    className={`${styles.btn} ${styles.btnPrimary}`}
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    title="Choose an image from this device and upload it"
                >
                    <i className="bx bx-upload"></i>
                    {uploading ? 'Uploading…' : 'Upload'}
                </button>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className={styles.fileInput}
                    onChange={(e) => void handleFileChange(e)}
                    tabIndex={-1}
                />
            </div>
            {uploading ? (
                <span className={styles.uploadStatus}>
                    Uploading “{fileName}” to Cloudinary…
                </span>
            ) : null}
            {error ? <span className={styles.noticeError}>{error}</span> : null}
            {hint ? <span className={styles.fieldHint}>{hint}</span> : null}
            {!isCloudinaryConfigured && !error ? (
                <span className={styles.fieldHint}>
                    Uploads need <code>NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code> and{' '}
                    <code>NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET</code> in <code>.env.local</code> (restart the dev
                    server after adding them). You can still paste an image URL.
                </span>
            ) : null}
            {value ? (
                <div className={styles.previewWrap}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={value}
                        alt="Preview"
                        className={styles.previewImg}
                        style={
                            iconPreview
                                ? { width: 56, height: 56, objectFit: 'contain', padding: 4 }
                                : undefined
                        }
                    />
                </div>
            ) : null}
        </div>
    );
}
