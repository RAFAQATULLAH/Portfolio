'use client';

import { Button } from '@/components/primitives/Button';
import { Container } from '@/components/primitives/Container';

interface RouteErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RouteError({ reset }: RouteErrorProps) {
  return (
    <main className="flex flex-1 items-center py-28">
      <Container>
        <div role="alert" className="mx-auto max-w-xl rounded-card border border-border bg-surface p-8 text-center shadow-[var(--shadow-soft)]">
          <h1 className="font-display text-heading font-semibold text-text">This page couldn’t load.</h1>
          <p className="mt-4 text-muted">Please try again.</p>
          <Button type="button" onClick={reset} className="mt-8">Try again</Button>
        </div>
      </Container>
    </main>
  );
}
