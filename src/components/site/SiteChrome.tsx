'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

export function SiteChrome({ header, footer, tracker, children }: {
  header: ReactNode;
  footer: ReactNode;
  tracker: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');
  return <>
    <a href="#main-content" className="skip-link fixed left-4 top-4 z-[100] rounded-lg bg-surface px-4 py-3 text-sm font-semibold text-text shadow-lg focus-visible:outline-2">Skip to main content</a>
    {!isAdmin && header}
    {!isAdmin && tracker}
    <div id="main-content" tabIndex={-1} className="outline-none">{children}</div>
    {!isAdmin && footer}
  </>;
}
