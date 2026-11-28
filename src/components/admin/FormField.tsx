'use client';

import type { InputHTMLAttributes, ReactNode } from 'react';

export function FormField({ label, children, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; children?: ReactNode }) {
  return <label className="block space-y-1.5 text-sm font-medium text-text"><span>{label}</span>{children ?? <input {...props} className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 outline-none transition focus:border-accent" />}</label>;
}
