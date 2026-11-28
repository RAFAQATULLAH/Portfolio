import { AdminShell } from '@/components/admin/AdminShell';
import { ResourceManager } from '@/components/admin/ResourceManager';

export default async function AdminResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  return <AdminShell><ResourceManager resource={resource} /></AdminShell>;
}
