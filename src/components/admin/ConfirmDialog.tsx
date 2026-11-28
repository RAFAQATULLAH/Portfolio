'use client';

export function ConfirmDialog({ open, title, onCancel, onConfirm, busy = false }: { open: boolean; title: string; onCancel: () => void; onConfirm: () => void; busy?: boolean }) {
  if (!open) return null;
  return <div role="presentation" className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}><section role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-xl"><h2 id="confirm-title" className="font-display text-lg font-semibold">Delete this item?</h2><p className="mt-2 text-sm text-muted">“{title}” will be permanently removed.</p><div className="mt-6 flex justify-end gap-2"><button onClick={onCancel} className="rounded-lg px-4 py-2 text-sm hover:bg-surface-2">Cancel</button><button disabled={busy} onClick={onConfirm} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{busy ? 'Deleting…' : 'Delete'}</button></div></section></div>;
}
