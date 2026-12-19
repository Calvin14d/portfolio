'use client';

import { useState } from 'react';
import Link from 'next/link';
import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirebase } from '@/lib/firebase';
import styles from './admin.module.css';

interface LoginProps {
    notice?: string;
}

function getAuthErrorMessage(error: unknown): string {
    const code = (error as { code?: string })?.code ?? '';
    switch (code) {
        case 'auth/invalid-credential':
        case 'auth/wrong-password':
        case 'auth/user-not-found':
        case 'auth/invalid-email':
            return 'Invalid email or password.';
        case 'auth/too-many-requests':
            return 'Too many failed attempts. Please wait a moment and try again.';
        case 'auth/user-disabled':
            return 'This account has been disabled.';
        case 'auth/network-request-failed':
            return 'Network error. Check your internet connection and try again.';
        case 'auth/operation-not-allowed':
            return 'Email/password sign-in is not enabled in the Firebase Console.';
        default:
            return 'Sign in failed. Check your credentials and Firebase configuration.';
    }
}

export default function Login({ notice }: LoginProps) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [info, setInfo] = useState('');
    const [pending, setPending] = useState(false);
    const [resetPending, setResetPending] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const fb = getFirebase();
        if (!fb) {
            setError('Firebase is not configured for this build.');
            return;
        }

        setPending(true);
        setError('');
        setInfo('');
        try {
            await signInWithEmailAndPassword(fb.auth, email.trim(), password);
            // Auth state listener in page.tsx switches to the dashboard.
        } catch (err) {
            const code = (err as { code?: string })?.code ?? 'unknown';
            console.warn(`Admin sign-in failed (${code})`);
            setError(getAuthErrorMessage(err));
        } finally {
            setPending(false);
        }
    }

    async function handleForgotPassword() {
        const fb = getFirebase();
        if (!fb) return;
        if (!email.trim()) {
            setError('Enter your admin email above first, then click “Forgot password?”.');
            return;
        }

        setResetPending(true);
        setError('');
        setInfo('');
        try {
            await sendPasswordResetEmail(fb.auth, email.trim());
            setInfo('If an account exists for that email, a password reset link has been sent. Check your inbox and spam folder.');
        } catch (err) {
            const code = (err as { code?: string })?.code ?? '';
            if (code === 'auth/user-not-found') {
                setInfo('If an account exists for that email, a password reset link has been sent. Check your inbox and spam folder.');
            } else {
                console.warn(`Password reset failed (${code})`);
                setError(getAuthErrorMessage(err));
            }
        } finally {
            setResetPending(false);
        }
    }

    return (
        <div className={styles.centerWrap}>
            <div className={styles.loginCard}>
                <h1>
                    Admin <span className={styles.titleAccent}>Panel</span>
                </h1>
                <p>Sign in with the administrator account to edit the portfolio content.</p>

                {notice ? (
                    <p className={styles.noticeError} style={{ marginBottom: 14 }}>{notice}</p>
                ) : null}

                <form onSubmit={handleSubmit} className={styles.loginForm}>
                    <label className={styles.field}>
                        <span className={styles.label}>Email</span>
                        <input
                            type="email"
                            className={styles.input}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@example.com"
                            autoComplete="username"
                            required
                        />
                    </label>

                    <div className={styles.field}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                            <label className={styles.label} htmlFor="admin-password">Password</label>
                            <button
                                type="button"
                                className={styles.linkBtn}
                                onClick={() => void handleForgotPassword()}
                                disabled={resetPending}
                            >
                                {resetPending ? 'Sending…' : 'Forgot password?'}
                            </button>
                        </div>
                        <input
                            id="admin-password"
                            type="password"
                            className={styles.input}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    {error ? <p className={styles.noticeError}>{error}</p> : null}
                    {info ? <p className={styles.noticeSuccess}>{info}</p> : null}

                    <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={pending}>
                        {pending ? 'Signing in…' : 'Sign In'}
                    </button>
                </form>

                <div style={{ marginTop: 18 }}>
                    <Link href="/" className={styles.subtitle}>← Back to portfolio</Link>
                </div>
            </div>
        </div>
    );
}
