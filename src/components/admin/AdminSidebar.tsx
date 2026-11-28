'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/browser';
import { ThemeToggle } from '@/components/theme/ThemeToggle';

const links = [
  ['Dashboard', '/admin'], ['Projects', '/admin/projects'], ['Blog', '/admin/blog_posts'],
  ['Skills', '/admin/skills'], ['Experience', '/admin/experience'], ['Education', '/admin/education'],
  ['Testimonials', '/admin/testimonials'], ['Messages', '/admin/messages'], ['Profile & Resume', '/admin/profile'],
] as const;

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  async function signOut() { await createClient().auth.signOut(); router.replace('/admin/login'); }
  return <aside className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-border bg-surface ${collapsed ? 'w-[4.5rem]' : 'w-64'}`}>
    <div className="flex h-16 items-center justify-between border-b border-border px-4"><Link href="/admin" className="font-display font-bold text-text">{collapsed ? 'P' : 'Portfolio'}</Link><button aria-label="Toggle sidebar" onClick={() => setCollapsed(!collapsed)} className="rounded-lg px-2 py-1 text-muted hover:bg-surface-2">{collapsed ? '›' : '‹'}</button></div>
    <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin navigation">{links.map(([label, href]) => <Link key={href} href={href} title={collapsed ? label : undefined} className={`block truncate rounded-xl px-3 py-2.5 text-sm transition-colors ${pathname === href || (href !== '/admin' && pathname.startsWith(href)) ? 'bg-accent-soft font-medium text-accent' : 'text-muted hover:bg-surface-2 hover:text-text'}`}>{collapsed ? label.slice(0, 1) : label}</Link>)}</nav>
    <div className="flex items-center gap-3 px-3"><ThemeToggle />{!collapsed && <span className="text-sm text-muted">Appearance</span>}</div>
    <button onClick={signOut} className="m-3 rounded-xl px-3 py-2 text-left text-sm text-muted transition-colors hover:bg-surface-2 hover:text-text">{collapsed ? '↗' : 'Sign out'}</button>
  </aside>;
}
