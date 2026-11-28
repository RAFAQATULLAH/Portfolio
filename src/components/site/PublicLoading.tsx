import { Card } from '@/components/primitives/Card';
import { Container } from '@/components/primitives/Container';
import { Skeleton } from '@/components/primitives/Skeleton';

export function PublicLoading({ kind = 'grid' }: { kind?: 'grid' | 'article' | 'form' | 'timeline' }) {
  return (
    <main aria-label="Loading page" className="flex-1 pt-28">
      <Container>
        <Skeleton className="mb-4 h-4 w-32" />
        <Skeleton className="mb-4 h-12 w-72 max-w-full" />
        <Skeleton className="mb-12 h-5 w-full max-w-xl" />
        {kind === 'form' ? <Card className="max-w-3xl space-y-6">{[0, 1, 2, 3].map((field) => <Skeleton key={field} className="h-16 w-full rounded-xl" />)}<Skeleton className="h-12 w-40 rounded-xl" /></Card> : null}
        {kind === 'article' ? <div className="grid gap-8 lg:grid-cols-[1fr_240px]"><div className="space-y-5">{[0, 1, 2, 3, 4, 5].map((line) => <Skeleton key={line} className={`h-5 ${line % 3 === 0 ? 'w-4/5' : 'w-full'}`} />)}</div><Skeleton className="h-64 rounded-card" /></div> : null}
        {kind === 'timeline' ? <div className="space-y-6">{[0, 1, 2].map((item) => <Card key={item}><Skeleton className="h-6 w-1/2" /><Skeleton className="mt-4 h-4 w-full" /></Card>)}</div> : null}
        {kind === 'grid' ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((card) => <Card key={card}><Skeleton className="aspect-video w-full" /><Skeleton className="mt-6 h-6 w-3/4" /><Skeleton className="mt-4 h-4 w-full" /></Card>)}</div> : null}
      </Container>
    </main>
  );
}
