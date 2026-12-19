'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import Link from 'next/link';
import { getFirebase, isFirebaseConfigured } from '@/lib/firebase';
import Login from './Login';
import Dashboard from './Dashboard';
import styles from './admin.module.css';

export default function AdminPage() {
    const [user, setUser] = useState<User | null>(null);
    const [checking, setChecking] = useState(true);
    const [notice, setNotice] = useState('');

    useEffect(() => {
        const fb = getFirebase();
        if (!fb) return;

        const adminEmail = (process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? '').trim().toLowerCase();

        const unsubscribe = onAuthStateChanged(fb.auth, async (currentUser) => {
            if (
                currentUser &&
                adminEmail &&
                (currentUser.email ?? '').toLowerCase() !== adminEmail
            ) {
                setNotice('This account is not the portfolio administrator.');
                await signOut(fb.auth);
                setUser(null);
            } else {
                setUser(currentUser);
                if (currentUser) setNotice('');
            }
            setChecking(false);
        });

        return unsubscribe;
    }, []);

    if (!isFirebaseConfigured) {
        return (
            <div className={styles.centerWrap}>
                <div className={styles.loginCard}>
                    <h1>Admin Panel</h1>
                    <p>Firebase is not configured for this build yet.</p>
                    <div className={styles.errorBox}>
                        Add the following variables to <code>.env.local</code> (and rebuild):
                        <ul className={styles.setupList}>
                            <li><code>NEXT_PUBLIC_FIREBASE_API_KEY</code></li>
                            <li><code>NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN</code></li>
                            <li><code>NEXT_PUBLIC_FIREBASE_PROJECT_ID</code></li>
                            <li><code>NEXT_PUBLIC_FIREBASE_APP_ID</code></li>
                            <li><code>NEXT_PUBLIC_ADMIN_EMAIL</code> (optional UI check)</li>
                        </ul>
                    </div>
                    <p style={{ marginTop: 18 }}>
                        See <code>docs/FIREBASE_SETUP.md</code> for the full setup guide.
                    </p>
                    <Link href="/" className={styles.btn}>← Back to portfolio</Link>
                </div>
            </div>
        );
    }

    if (checking) {
        return (
            <div className={styles.centerWrap}>
                <p className={styles.subtitle}>Checking session…</p>
            </div>
        );
    }

    if (!user) {
        return <Login notice={notice} />;
    }

    return (
        <Dashboard
            user={{
                uid: user.uid,
                email: user.email ?? '',
            }}
        />
    );
}
