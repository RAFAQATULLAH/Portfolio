'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { adminFetch } from '@/lib/admin-api';
import type { ApiData } from '@/lib/api';

type Envelope = NonNullable<ApiData<'/api/admin/messages'>>;
type Message = Envelope[number];
export default function MessagesPage() {
  const qc = useQueryClient();
  const [active, setActive] = useState<Message | null>(null);
  const [deleting, setDeleting] = useState<Message | null>(null);
  const query = useQuery({ queryKey: ['admin', 'messages'], queryFn: () => adminFetch('/api/admin/messages') });
  const read = useMutation({
    mutationFn: (item: Message) => adminFetch('/api/admin/messages/{id}/read', { method: 'patch', pathParams: { id: item.id } }),
    onSuccess: (updated) => {
      if (!updated) return;
      qc.setQueryData<Message[]>(['admin', 'messages'], (current) => current?.map((message) => message.id === updated.id ? updated : message) ?? []);
      setActive(updated);
    },
    onError: (error: Error) => {
      toast.error(error.message);
      void qc.invalidateQueries({ queryKey: ['admin', 'messages'] });
    },
  });
  const remove = useMutation({ mutationFn: (item: Message) => adminFetch('/api/admin/messages/{id}', { method: 'delete', pathParams: { id: item.id } }), onSuccess: () => { void qc.invalidateQueries({ queryKey: ['admin', 'messages'] }); setDeleting(null); setActive(null); toast.success('Message deleted'); }, onError: (error: Error) => toast.error(error.message) });
  const messages = query.data ?? [];
  return <AdminShell><header className="mb-6"><p className="text-sm text-muted">Contact form submissions</p><h1 className="mt-1 font-display text-3xl font-bold">Messages</h1></header>{query.isLoading ? <div className="h-72 animate-pulse rounded-2xl bg-surface" /> : query.error ? <p role="alert" className="rounded-xl border border-border p-6 text-muted">{query.error.message}</p> : <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)]">{messages.length === 0 ? <p className="rounded-2xl border border-border bg-surface p-12 text-center text-muted">Your inbox is empty.</p> : <div className="space-y-2">{messages.map((message) => <button key={message.id} onClick={() => { setActive(message); if (!message.is_read) read.mutate(message); }} className={`w-full rounded-xl border p-4 text-left transition-colors hover:bg-surface-2 ${active?.id === message.id ? 'border-accent' : 'border-border bg-surface'} ${message.is_read ? 'opacity-75' : ''}`}><span className="flex items-center justify-between gap-3"><span className="font-medium">{message.name}</span><time className="text-xs text-muted">{new Date(message.created_at).toLocaleDateString()}</time></span><span className="mt-1 block text-sm text-muted">{message.subject}</span><span className="mt-2 block truncate text-xs text-muted">{message.message}</span></button>)}</div>}{active && <article className="rounded-2xl border border-border bg-surface p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="font-display text-xl font-semibold">{active.subject}</h2><p className="mt-1 text-sm text-muted">{active.name} Â· {active.email}</p></div><span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs text-accent">{active.is_read ? 'Read' : 'Unread'}</span></div><p className="mt-6 whitespace-pre-wrap text-sm leading-7 text-text">{active.message}</p><div className="mt-8 flex flex-wrap gap-2"><a href={`mailto:${encodeURIComponent(active.email)}?subject=${encodeURIComponent(`Re: ${active.subject}`)}`} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground">Reply by email</a><button onClick={() => setDeleting(active)} className="rounded-lg border border-border px-4 py-2 text-sm text-muted hover:text-red-600">Delete</button></div></article>}</div>}<ConfirmDialog open={Boolean(deleting)} title={deleting?.subject ?? ''} onCancel={() => setDeleting(null)} onConfirm={() => { if (deleting) remove.mutate(deleting); }} busy={remove.isPending} /></AdminShell>;
}
