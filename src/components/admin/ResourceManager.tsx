'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { adminFetch, type AdminPath } from '@/lib/admin-api';
import { DataTable, type DataColumn } from '@/components/admin/DataTable';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { SlideOver } from '@/components/admin/SlideOver';
import { FormField } from '@/components/admin/FormField';
import { ImageUploader } from '@/components/admin/ImageUploader';

type Row = Record<string, unknown> & { id: string };
type Field = { name: string; label: string; kind?: 'textarea' | 'markdown' | 'number' | 'boolean' | 'array' | 'image' | 'date' | 'datetime' | 'email' | 'url' | 'status'; bucket?: 'project-images' | 'avatars'; optional?: boolean };
const definitions: Record<string, { title: string; sortable: boolean; fields: Field[] }> = {
  projects: { title: 'Projects', sortable: true, fields: [{ name: 'title', label: 'Title' }, { name: 'slug', label: 'Slug' }, { name: 'summary', label: 'Summary', kind: 'textarea' }, { name: 'description', label: 'Markdown description', kind: 'markdown' }, { name: 'tech_stack', label: 'Tech stack (comma separated)', kind: 'array' }, { name: 'cover_image_url', label: 'Cover image', kind: 'image', bucket: 'project-images', optional: true }, { name: 'gallery', label: 'Gallery URLs (comma separated)', kind: 'array' }, { name: 'live_url', label: 'Live URL', kind: 'url', optional: true }, { name: 'github_url', label: 'GitHub URL', kind: 'url', optional: true }, { name: 'featured', label: 'Featured', kind: 'boolean' }, { name: 'sort_order', label: 'Sort order', kind: 'number' }, { name: 'status', label: 'Status', kind: 'status' }] },
  blog_posts: { title: 'Blog', sortable: false, fields: [{ name: 'title', label: 'Title' }, { name: 'slug', label: 'Slug' }, { name: 'excerpt', label: 'Excerpt', kind: 'textarea' }, { name: 'content', label: 'Markdown content', kind: 'markdown' }, { name: 'cover_image_url', label: 'Cover image', kind: 'image', bucket: 'project-images', optional: true }, { name: 'tags', label: 'Tags (comma separated)', kind: 'array' }, { name: 'status', label: 'Status', kind: 'status' }, { name: 'published_at', label: 'Published at', kind: 'datetime', optional: true }] },
  skills: { title: 'Skills', sortable: true, fields: [{ name: 'name', label: 'Name' }, { name: 'category', label: 'Category' }, { name: 'level', label: 'Level (1–5)', kind: 'number' }, { name: 'icon', label: 'Skill icon image', kind: 'image', bucket: 'project-images', optional: true }, { name: 'sort_order', label: 'Sort order', kind: 'number' }] },
  experience: { title: 'Experience', sortable: true, fields: [{ name: 'company', label: 'Company' }, { name: 'role', label: 'Role' }, { name: 'location', label: 'Location', optional: true }, { name: 'start_date', label: 'Start date', kind: 'date' }, { name: 'end_date', label: 'End date', kind: 'date', optional: true }, { name: 'description', label: 'Description', kind: 'markdown' }, { name: 'sort_order', label: 'Sort order', kind: 'number' }] },
  education: { title: 'Education', sortable: false, fields: [{ name: 'institution', label: 'Institution' }, { name: 'degree', label: 'Degree' }, { name: 'start_date', label: 'Start date', kind: 'date' }, { name: 'end_date', label: 'End date', kind: 'date', optional: true }, { name: 'description', label: 'Description', kind: 'textarea' }] },
  testimonials: { title: 'Testimonials', sortable: false, fields: [{ name: 'name', label: 'Name' }, { name: 'role', label: 'Role' }, { name: 'company', label: 'Company', optional: true }, { name: 'quote', label: 'Quote', kind: 'textarea' }, { name: 'avatar_url', label: 'Avatar', kind: 'image', bucket: 'avatars', optional: true }, { name: 'visible', label: 'Visible', kind: 'boolean' }] },
};

type FormValues = { fields: Record<string, string> };
const MarkdownEditor = dynamic(() => import('@/components/admin/MarkdownEditor'), { ssr: false, loading: () => <div aria-hidden="true" className="h-52 animate-pulse rounded-xl bg-surface-2" /> });
function createFieldsSchema(fieldsConfig: Field[]) {
  return z.object({ fields: z.record(z.string(), z.string()) }).superRefine(({ fields }, context) => {
    fieldsConfig.forEach((field) => {
      const value = fields[field.name] ?? '';
      const issue = (message: string) => context.addIssue({ code: 'custom', message, path: ['fields', field.name] });
      if (!field.optional && field.kind !== 'boolean' && !value.trim()) issue(`${field.label} is required.`);
      if (field.kind === 'status' && value && value !== 'draft' && value !== 'published') issue('Choose draft or published.');
      if (field.kind === 'number' && value && !Number.isFinite(Number(value))) issue('Enter a valid number.');
      if (field.name === 'level' && value && (Number(value) < 1 || Number(value) > 5)) issue('Level must be between 1 and 5.');
      if (field.kind === 'url' && value) { try { new URL(value); } catch { issue('Enter a valid URL.'); } }
      if (field.kind === 'email' && value && !z.email().safeParse(value).success) issue('Enter a valid email address.');
      if (field.kind === 'date' && value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) issue('Use YYYY-MM-DD format.');
    });
  });
}

function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
function isImageUrl(value: string): boolean { return value.startsWith('/') || /^https?:\/\//i.test(value); }
function readRows(value: unknown): Row[] {
  if (!isRecord(value) || !Array.isArray(value.data)) return [];
  return value.data.filter((item): item is Row => isRecord(item) && typeof item.id === 'string');
}
function asDisplay(value: unknown): string { return typeof value === 'string' || typeof value === 'number' ? String(value) : Array.isArray(value) ? value.join(', ') : '—'; }

export function ResourceManager({ resource }: { resource: string }) {
  const config = definitions[resource] ?? definitions.projects;
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Row | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const isKnownResource = resource in definitions;
  const basePath = `/api/admin/${resource}` as AdminPath;
  const query = useQuery({ queryKey: ['admin', resource], queryFn: async () => readRows(await adminFetch(basePath)) });
  const schema = useMemo(() => createFieldsSchema(config.fields), [config]);
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { fields: {} } });
  const watched = useWatch({ control: form.control, name: 'fields' });
  const saveMutation = useMutation({ mutationFn: async ({ id, payload }: { id?: string; payload: Record<string, unknown> }) => adminFetch((id ? `${basePath}/{id}` : basePath) as AdminPath, { method: id ? 'patch' : 'post', ...(id ? { pathParams: { id } } : {}), body: JSON.stringify(payload), headers: { 'Content-Type': 'application/json' } }), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['admin', resource] }); toast.success(`${config.title.slice(0, -1) || config.title} saved`); setFormOpen(false); }, onError: (error: Error) => toast.error(error.message) });
  const deleteMutation = useMutation({ mutationFn: (row: Row) => adminFetch(`${basePath}/{id}` as AdminPath, { method: 'delete', pathParams: { id: row.id } }), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['admin', resource] }); toast.success('Item deleted'); setDeleting(null); }, onError: (error: Error) => toast.error(error.message) });
  const reorderMutation = useMutation({ mutationFn: (rows: Row[]) => adminFetch(`/api/admin/${resource}/reorder` as AdminPath, { method: 'patch', body: JSON.stringify({ items: rows.map((row, index) => ({ id: row.id, sort_order: index })) }), headers: { 'Content-Type': 'application/json' } }), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['admin', resource] }); }, onError: (error: Error) => toast.error(error.message) });
  const filtered = useMemo(() => (query.data ?? []).filter((row) => Object.values(row).some((value) => asDisplay(value).toLowerCase().includes(search.toLowerCase()))), [query.data, search]);
  const columns: DataColumn<Row>[] = [
    { key: 'name', header: 'Name', render: (row) => <span className="font-medium">{asDisplay(row.title ?? row.name ?? row.company ?? row.institution ?? row.role)}</span> },
    { key: 'detail', header: 'Details', render: (row) => <span className="text-muted">{asDisplay(row.slug ?? row.category ?? row.degree ?? row.quote ?? row.summary ?? row.role)}</span> },
    { key: 'status', header: 'Status', render: (row) => typeof row.status === 'string' ? <button onClick={() => saveMutation.mutate({ id: row.id, payload: { status: row.status === 'published' ? 'draft' : 'published' } })} className={`rounded-full px-2.5 py-1 text-xs ${row.status === 'published' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-surface-2 text-muted'}`}>{row.status}</button> : typeof row.visible === 'boolean' ? <button onClick={() => saveMutation.mutate({ id: row.id, payload: { visible: !row.visible } })} className="rounded-full bg-surface-2 px-2.5 py-1 text-xs">{row.visible ? 'Visible' : 'Hidden'}</button> : <span className="text-muted">{asDisplay(row.sort_order)}</span> },
  ];
  function openForm(row?: Row) {
    setEditing(row ?? null);
    const values: Record<string, string> = {};
    config.fields.forEach((field) => {
      const raw = row?.[field.name];
      values[field.name] = field.kind === 'boolean' ? String(typeof raw === 'boolean' ? raw : field.name === 'visible' || field.name === 'featured') : field.kind === 'array' ? Array.isArray(raw) ? raw.join(', ') : '' : field.kind === 'datetime' && typeof raw === 'string' ? raw.slice(0, 16) : raw === null || raw === undefined ? '' : String(raw);
    });
    form.reset({ fields: values }); setFormOpen(true);
  }
  function submit(values: FormValues) {
    const payload: Record<string, unknown> = {};
    config.fields.forEach((field) => {
      const value = values.fields[field.name] ?? '';
      if (field.kind === 'boolean') payload[field.name] = value === 'true';
      else if (field.kind === 'number') payload[field.name] = Number(value || 0);
      else if (field.kind === 'array') payload[field.name] = value.split(',').map((part) => part.trim()).filter(Boolean);
      else if (field.kind === 'datetime') payload[field.name] = value ? new Date(value).toISOString() : null;
      else payload[field.name] = value === '' && field.optional ? null : value;
    });
    saveMutation.mutate({ ...(editing ? { id: editing.id } : {}), payload });
  }
  if (!isKnownResource) return <p className="rounded-xl border border-border p-8 text-muted">Unknown admin resource.</p>;
  return <div>
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-muted">Manage portfolio content</p><h1 className="mt-1 font-display text-3xl font-bold">{config.title}</h1></div><button onClick={() => openForm()} className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition hover:opacity-90">Create {config.title.replace(/s$/, '')}</button></header>
    <div className="mb-4"><input aria-label="Search records" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${config.title.toLowerCase()}…`} className="w-full max-w-sm rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:border-accent" /></div>
    {query.isLoading ? <div className="h-56 animate-pulse rounded-2xl border border-border bg-surface" /> : query.error ? <div role="alert" className="rounded-2xl border border-border bg-surface p-8"><p className="font-medium">Couldn’t load {config.title.toLowerCase()}</p><p className="mt-1 text-sm text-muted">{query.error.message}</p><button onClick={() => void query.refetch()} className="mt-4 text-sm text-accent">Try again</button></div> : <DataTable rows={filtered} columns={columns} onEdit={openForm} onDelete={setDeleting} onReorder={config.sortable && !search ? (rows) => reorderMutation.mutate(rows) : undefined} />}
    <SlideOver open={formOpen} title={editing ? `Edit ${config.title.replace(/s$/, '')}` : `Create ${config.title.replace(/s$/, '')}`} onClose={() => setFormOpen(false)}><form onSubmit={form.handleSubmit(submit)} className="space-y-4">{config.fields.map((field) => field.kind === 'image' ? <div key={field.name}><p className="mb-2 text-sm font-medium">{field.label}</p><ImageUploader bucket={field.bucket ?? 'project-images'} value={isImageUrl(watched?.[field.name] ?? '') ? watched?.[field.name] ?? '' : ''} onChange={(url) => form.setValue(`fields.${field.name}`, url, { shouldDirty: true })} /></div> : field.kind === 'boolean' ? <label key={field.name} className="flex items-center gap-3 text-sm"><input type="checkbox" checked={(watched?.[field.name] ?? 'false') === 'true'} onChange={(event) => form.setValue(`fields.${field.name}`, String(event.target.checked))} className="size-4 accent-[var(--accent)]" />{field.label}</label> : <FormField key={field.name} label={field.label}>{field.kind === 'markdown' ? <MarkdownEditor name={field.label} value={watched?.[field.name] ?? ''} onChange={(value) => form.setValue(`fields.${field.name}`, value, { shouldDirty: true, shouldValidate: true })} onBlur={() => form.setValue(`fields.${field.name}`, watched?.[field.name] ?? '', { shouldTouch: true })} /> : field.kind === 'textarea' || field.kind === 'array' ? <textarea {...form.register(`fields.${field.name}`)} rows={3} className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 outline-none focus:border-accent" /> : field.kind === 'status' ? <select {...form.register(`fields.${field.name}`)} className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 outline-none focus:border-accent"><option value="">Choose status</option><option value="draft">Draft</option><option value="published">Published</option></select> : <input type={field.kind === 'datetime' ? 'datetime-local' : field.kind === 'number' ? 'number' : field.kind ?? 'text'} {...form.register(`fields.${field.name}`)} className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 outline-none focus:border-accent" />}</FormField>)}<div className="sticky bottom-0 flex justify-end gap-3 border-t border-border bg-surface py-4"><button type="button" onClick={() => setFormOpen(false)} className="rounded-xl border border-border px-4 py-2 text-sm">Cancel</button><button disabled={saveMutation.isPending} className="rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-50">{saveMutation.isPending ? 'Saving…' : 'Save'}</button></div></form></SlideOver>
    <ConfirmDialog open={Boolean(deleting)} title={asDisplay(deleting?.title ?? deleting?.name ?? deleting?.company ?? deleting?.institution)} busy={deleteMutation.isPending} onCancel={() => setDeleting(null)} onConfirm={() => { if (deleting) deleteMutation.mutate(deleting); }} />
  </div>;
}
