import Link from 'next/link';
import { CharacterPose } from '@/components/character/CharacterPose';
import { Container } from '@/components/primitives/Container';

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center py-28">
      <Container>
        <div className="relative mx-auto max-w-2xl overflow-hidden rounded-card border border-border bg-surface p-8 sm:p-12">
          <div className="relative z-10 max-w-md">
            <p className="font-mono text-label uppercase tracking-[0.18em] text-accent">404</p>
            <h1 className="mt-4 font-display text-heading font-semibold text-text">This page isn’t here.</h1>
            <p className="mt-4 text-muted">The link may be old, or the page may have moved.</p>
            <Link href="/" className="mt-8 inline-flex min-h-12 items-center rounded-xl bg-accent px-6 py-4 text-sm font-semibold text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">Back home</Link>
          </div>
          <CharacterPose pose="not-found-confused" side="right" size="md" />
        </div>
      </Container>
    </main>
  );
}
