'use client';

import type { ReactNode } from 'react';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export function AdminShell({ children }: { children: ReactNode }) {
  return <div className="flex min-h-screen bg-background text-text"><AdminSidebar /><main className="min-w-0 flex-1 p-5 md:p-8"><div className="mx-auto max-w-7xl">{children}</div></main></div>;
}
