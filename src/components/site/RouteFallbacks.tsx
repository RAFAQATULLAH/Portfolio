'use client';

import { Button } from '@/components/primitives/Button';
import { Card } from '@/components/primitives/Card';
import { Container } from '@/components/primitives/Container';

export function SegmentError({ reset }: { reset: () => void }) {
  return (
    <main className="flex flex-1 items-center py-28">
      <Container><Card className="mx-auto max-w-xl text-center" role="alert"><h1 className="font-display text-heading font-semibold text-text">This page couldn’t load.</h1><p className="mt-4 text-muted">Please try again.</p><Button type="button" onClick={reset} className="mt-8">Try again</Button></Card></Container>
    </main>
  );
}
