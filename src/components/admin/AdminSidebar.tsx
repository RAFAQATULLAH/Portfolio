'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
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
  return <aside className={`sticky top-0 z-20 flex w-full shrink-0 flex-col border-b border-border bg-surface md:h-screen md:border-b-0 md:border-r ${collapsed ? 'md:w-[4.5rem]' : 'md:w-64'}`}>
    <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4 md:h-16"><Link href="/admin" className="font-display font-bold text-text">{collapsed ? 'P' : 'Portfolio'}</Link><div className="flex items-center gap-2"><div className="absolute right-12 top-2 md:static"><ThemeToggle /></div><button aria-label="Toggle sidebar" onClick={() => setCollapsed(!collapsed)} className="hidden rounded-lg px-2 py-1 text-muted hover:bg-surface-2 md:block">{collapsed ? '›' : '‹'}</button></div></div>
    <nav className="flex shrink-0 gap-1 overflow-x-auto p-2 md:flex-1 md:flex-col md:space-y-1 md:overflow-y-auto md:p-3" aria-label="Admin navigation">{links.map(([label, href]) => <Link key={href} href={href} title={collapsed ? label : undefined} className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-xs transition-colors md:truncate md:rounded-xl md:py-2.5 md:text-sm ${pathname === href || (href !== '/admin' && pathname.startsWith(href)) ? 'bg-accent-soft font-medium text-accent' : 'text-muted hover:bg-surface-2 hover:text-text'}`}>{collapsed ? label.slice(0, 1) : label}</Link>)}</nav>
    <div className="hidden items-center gap-3 px-3 md:flex"><ThemeToggle />{!collapsed && <span className="text-sm text-muted">Appearance</span>}</div>
    <button onClick={signOut} className="absolute right-2 top-2 rounded-lg px-2 py-1 text-xs text-muted hover:bg-surface-2 md:static md:m-3 md:rounded-xl md:px-3 md:py-2 md:text-left md:text-sm">{collapsed ? '↗' : <><span className="md:hidden">Out</span><span className="hidden md:inline">Sign out</span></>}</button>
  </aside>;
}
