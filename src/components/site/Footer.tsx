import Link from 'next/link';
import { CharacterPose } from '@/components/character/CharacterPose';
import { Container } from '@/components/primitives/Container';
import { apiFetch } from '@/lib/api';
import type { ApiData } from '@/lib/api';

type PublicProfile = NonNullable<ApiData<'/api/profile'>>;

async function loadProfile(): Promise<PublicProfile | null> {
  try {
    return await apiFetch('/api/profile', { next: { revalidate: 300, tags: ['profile'] } });
  } catch {
    return null;
  }
}

export async function Footer() {
  const profile = await loadProfile();
  const socialLinks = profile?.social_links ?? {};
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-border bg-surface/50 transition-colors duration-300">
      <Container className="relative flex min-h-44 flex-col justify-between gap-8 py-12 pr-32 sm:min-h-52 sm:flex-row sm:items-center sm:pr-52">
        <div>
          <p className="font-display text-lg font-semibold text-text">{profile?.full_name ?? 'Portfolio'}</p>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted">{profile?.headline ?? 'Personal portfolio'}</p>
        </div>
        <nav aria-label="Social links" className="flex flex-wrap gap-x-6 gap-y-2">
          {Object.entries(socialLinks).map(([name, href]) => <Link key={name} href={href} target="_blank" rel="noreferrer" className="text-sm capitalize text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent">{name}</Link>)}
        </nav>
        <p className="text-xs text-muted">© {new Date().getFullYear()} {profile?.full_name ?? 'Portfolio'}</p>
        <CharacterPose pose="footer-sleeping" side="right" size="sm" className="-right-1" />
      </Container>
    </footer>
  );
}
