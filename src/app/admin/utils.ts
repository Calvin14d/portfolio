export function firestoreErrorMessage(error: unknown): string {
    const code = (error as { code?: string })?.code ?? '';
    if (code === 'permission-denied') {
        return 'Permission denied. Make sure your admin UID is set in the Firestore rules and the rules are published.';
    }
    if (code === 'unavailable') {
        return 'Cannot reach Firestore. Check your internet connection and Firebase configuration.';
    }
    if (code === 'unauthenticated') {
        return 'Your session has expired. Please sign in again.';
    }
    const message = (error as { message?: string })?.message;
    return message ? `Firestore error: ${message}` : 'Something went wrong while talking to Firestore.';
}
