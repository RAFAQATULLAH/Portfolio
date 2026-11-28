'use client';

import type { ReactNode } from 'react';

export function SlideOver({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-40 flex justify-end bg-black/35" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section role="dialog" aria-modal="true" aria-label={title} className="h-full w-full max-w-2xl animate-in slide-in-from-right-4 overflow-y-auto border-l border-border bg-surface p-6 shadow-2xl duration-200"><header className="mb-6 flex items-center justify-between border-b border-border pb-4"><h2 className="font-display text-xl font-semibold">{title}</h2><button aria-label="Close panel" onClick={onClose} className="rounded-lg px-3 py-2 text-muted hover:bg-surface-2">✕</button></header>{children}</section></div>;
}
