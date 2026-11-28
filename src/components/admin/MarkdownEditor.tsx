'use client';

import ReactMarkdown from 'react-markdown';

export default function MarkdownEditor({ value, onChange, onBlur, name }: { value: string; onChange: (value: string) => void; onBlur: () => void; name: string }) {
  return <div className="grid gap-3 md:grid-cols-2"><textarea aria-label={`${name} markdown`} value={value} onChange={(event) => onChange(event.target.value)} onBlur={onBlur} rows={12} className="min-h-52 w-full rounded-xl border border-border bg-background p-3 font-mono text-xs outline-none focus:border-accent" /><div aria-label="Markdown preview" className="markdown-content max-h-80 overflow-auto rounded-xl border border-border bg-background p-3 text-sm"><ReactMarkdown>{value}</ReactMarkdown></div></div>;
}
