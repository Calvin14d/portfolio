import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Admin | Code Monarch',
    description: 'Portfolio content management.',
    robots: {
        index: false,
        follow: false,
    },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return children;
}
