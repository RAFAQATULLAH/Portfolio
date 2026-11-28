import { Card } from '@/components/primitives/Card';
import { Container } from '@/components/primitives/Container';
import { Skeleton } from '@/components/primitives/Skeleton';

export default function HomeLoading() {
  return (
    <main aria-label="Loading portfolio" className="flex-1 pt-28 sm:pt-36">
      <Container>
        <div className="grid min-h-[420px] items-center gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <Skeleton className="h-8 w-40 rounded-full" />
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-20 w-full max-w-xl" />
            <Skeleton className="h-8 w-3/4" />
            <div className="flex gap-4"><Skeleton className="h-12 w-40 rounded-xl" /><Skeleton className="h-12 w-44 rounded-xl" /></div>
          </div>
          <Skeleton className="mx-auto aspect-[4/5] w-3/4 max-w-sm rounded-[2rem]" />
        </div>
        {[0, 1, 2].map((row) => (
          <section key={row} className="py-16">
            <Skeleton className="mb-4 h-4 w-28" />
            <Skeleton className="mb-10 h-10 w-64 max-w-full" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"><Card><Skeleton className="aspect-video w-full" /><Skeleton className="mt-6 h-6 w-2/3" /><Skeleton className="mt-4 h-4 w-full" /></Card><Card><Skeleton className="aspect-video w-full" /><Skeleton className="mt-6 h-6 w-2/3" /><Skeleton className="mt-4 h-4 w-full" /></Card><Card><Skeleton className="aspect-video w-full" /><Skeleton className="mt-6 h-6 w-2/3" /><Skeleton className="mt-4 h-4 w-full" /></Card></div>
          </section>
        ))}
      </Container>
    </main>
  );
}
