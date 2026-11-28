'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { useQuery } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import { useReducedMotion } from 'motion/react';
import { AdminShell } from '@/components/admin/AdminShell';
import { adminFetch } from '@/lib/admin-api';
import type { ApiData } from '@/lib/api';

type Stats = NonNullable<ApiData<'/api/admin/stats'>>;
type ProjectRows = NonNullable<ApiData<'/api/admin/projects'>>;
const StatsChart = dynamic(() => import('@/components/admin/StatsChart'), { ssr: false, loading: () => <div className="mt-5 h-72 animate-pulse rounded-xl bg-surface-2" /> });
function subscribeToHydration(): () => void {
  return () => undefined;
}
function CountUp({ value }: { value: number }) {
  const reduceMotion = useReducedMotion();
  const mounted = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!mounted) return;
    if (reduceMotion) {
      setShown(value);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const update = (now: number) => {
      const ratio = Math.min((now - start) / 550, 1);
      setShown(Math.round(value * (1 - (1 - ratio) ** 3)));
      if (ratio < 1) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [mounted, reduceMotion, value]);
  return <>{new Intl.NumberFormat('en-US').format(mounted && reduceMotion ? value : shown)}</>;
}
export default function AdminDashboardPage() {
  const stats = useQuery({ queryKey: ['admin', 'stats'], queryFn: () => adminFetch('/api/admin/stats') });
  const projects = useQuery({ queryKey: ['admin', 'projects'], queryFn: () => adminFetch('/api/admin/projects') });
  const data = stats.data as Stats | null | undefined;
  const projectRows = projects.data as ProjectRows | null | undefined;
  const cards = [
    ['Total views', data?.totalViews ?? 0], ['Unread messages', data?.unreadMessages ?? 0], ['Projects', projectRows?.length ?? 0],
  ];
  return <AdminShell><header className="mb-8"><p className="text-sm text-muted">Portfolio overview</p><h1 className="mt-1 font-display text-3xl font-bold">Dashboard</h1></header>
    <section className="grid gap-4 sm:grid-cols-3">{cards.map(([label, value]) => <article key={label} className="rounded-2xl border border-border bg-surface p-5 transition-transform duration-150 hover:-translate-y-0.5"><p className="text-sm text-muted">{label}</p><p className="mt-3 font-display text-3xl font-bold tabular-nums">{stats.isLoading || projects.isLoading ? '—' : <CountUp value={Number(value)} />}</p></article>)}</section>
    <section className="mt-6 rounded-2xl border border-border bg-surface p-5"><h2 className="font-display text-lg font-semibold">Most visited pages</h2><p className="mt-1 text-sm text-muted">Page views recorded by the public site.</p>{stats.isLoading ? <div className="mt-5 h-72 animate-pulse rounded-xl bg-surface-2" /> : stats.error ? <p role="alert" className="py-16 text-center text-sm text-muted">{stats.error.message}</p> : <div className="mt-4 h-72 w-full">{(data?.topPages?.length ?? 0) > 0 ? <StatsChart data={data?.topPages ?? []} /> : <p className="grid h-full place-items-center text-sm text-muted">No page views recorded yet.</p>}</div>}</section>
  </AdminShell>;
}
