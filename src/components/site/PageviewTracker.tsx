'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { apiFetch } from '@/lib/api';

export function PageviewTracker() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || lastPath.current === pathname) return;
    lastPath.current = pathname;
    const referrer = document.referrer || null;
    void apiFetch('/api/analytics/pageview', {
      method: 'post',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: pathname, referrer }),
    }).catch(() => undefined);
  }, [pathname]);

  return null;
}
