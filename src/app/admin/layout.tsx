import type { Metadata } from 'next';
import { AdminProviders } from '@/components/admin/AdminProviders';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false, noarchive: true } };

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <AdminProviders>{children}</AdminProviders>;
}
