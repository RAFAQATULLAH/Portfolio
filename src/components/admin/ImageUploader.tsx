'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { adminUpload } from '@/lib/admin-api';
export function ImageUploader({ bucket, value, onChange }: { bucket: 'project-images' | 'avatars'; value: string; onChange: (url: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  async function upload(file: File | undefined) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) { setError('Choose a JPG, PNG, or WebP image up to 5 MB.'); return; }
    setError(''); setProgress(0);
    try {
      const form = new FormData(); form.set('file', file); form.set('bucket', bucket);
      const result = await adminUpload('/api/admin/upload', form, setProgress);
      if (result?.publicUrl) onChange(result.publicUrl);
      setProgress(100);
    } catch (reason: unknown) { setProgress(0); setError(reason instanceof Error ? reason.message : 'Upload failed.'); }
  }
  return <div><div onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); void upload(event.dataTransfer.files[0]); }} className={`rounded-xl border border-dashed p-4 transition ${dragging ? 'border-accent bg-accent-soft' : 'border-border'}`}><input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => void upload(event.target.files?.[0])} /><button type="button" onClick={() => inputRef.current?.click()} className="w-full text-sm text-muted">{value ? <Image src={value} alt="Upload preview" width={480} height={240} unoptimized className="mx-auto max-h-40 w-auto rounded-lg object-contain" /> : 'Drop an image here or click to browse'}<span className="mt-2 block text-xs">JPG, PNG, WebP · 5 MB max</span></button></div>{progress > 0 && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2"><div className="h-full origin-left rounded-full bg-accent transition-transform" style={{ transform: `scaleX(${progress / 100})` }} /></div>}{error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}</div>;
}
