import { Badge } from '@/components/primitives/Badge';
import { Button } from '@/components/primitives/Button';
import { Card } from '@/components/primitives/Card';
import { Container } from '@/components/primitives/Container';
import { Section } from '@/components/primitives/Section';
import { Skeleton } from '@/components/primitives/Skeleton';
import { CharacterPose } from '@/components/character/CharacterPose';
import { Reveal } from '@/components/motion/Reveal';

const colors = [
  { name: 'Background', utility: 'bg-background' },
  { name: 'Surface', utility: 'bg-surface' },
  { name: 'Surface 2', utility: 'bg-surface-2' },
  { name: 'Border', utility: 'bg-border' },
  { name: 'Text', utility: 'bg-text' },
  { name: 'Muted', utility: 'bg-muted' },
  { name: 'Accent', utility: 'bg-accent' },
  { name: 'Accent soft', utility: 'bg-accent-soft' },
] as const;

export default function DesignPage() {
  return (
    <main className="flex-1 pt-[72px]">
      <section className="relative overflow-hidden py-20 sm:py-28">
        <Container className="relative min-h-[330px]">
          <Reveal className="relative z-10 max-w-2xl py-12 pr-36 sm:pr-60">
            <Badge>Design foundation</Badge>
            <h1 className="mt-6 font-display text-display font-semibold leading-[1.08] tracking-tight text-text">
              A considered system for a personal portfolio.
            </h1>
            <p className="mt-6 max-w-xl text-body leading-7 text-muted sm:text-lg sm:leading-8">
              Theme tokens, reusable components, and a quiet motion language. Use the sun and moon control above to review both palettes.
            </p>
          </Reveal>
          <CharacterPose pose="hero-wave" side="right" size="lg" className="-right-3 sm:right-0" />
        </Container>
      </section>

      <Section eyebrow="01 / Color" title="Theme tokens" subtitle="Every surface and text color comes from CSS variables. The accent and foreground pair stays readable in both themes.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {colors.map((color) => (
            <Card key={color.name} className="p-4">
              <div className={`h-20 rounded-lg border border-border ${color.utility}`} />
              <p className="mt-4 text-sm font-medium text-text">{color.name}</p>
              <p className="mt-1 font-mono text-xs text-muted">--{color.name.toLowerCase().replaceAll(' ', '-')}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section eyebrow="02 / Type" title="A clear type scale" subtitle="Display headings use Space Grotesk. Body copy uses Geist, with Geist Mono reserved for small labels.">
        <Card className="space-y-6">
          <div><p className="mb-2 font-mono text-xs text-muted">Display / 56</p><p className="font-display text-4xl font-semibold tracking-tight text-text sm:text-6xl">Make it memorable.</p></div>
          <div><p className="mb-2 font-mono text-xs text-muted">Heading / 36</p><p className="font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">Thoughtful by design.</p></div>
          <div><p className="mb-2 font-mono text-xs text-muted">Body / 18</p><p className="max-w-2xl text-lg leading-8 text-muted">A clean rhythm gives every section space to breathe while keeping the important details easy to find.</p></div>
          <div><p className="mb-2 font-mono text-xs text-muted">Label / 12</p><p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Selected work · 2025—2026</p></div>
        </Card>
      </Section>

      <Section eyebrow="03 / Components" title="Reusable building blocks" subtitle="Consistent spacing, rounded corners, accessible focus states, and restrained hover feedback.">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="font-display text-title font-semibold text-text">Buttons and badges</h3>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Button type="button">Primary action</Button>
              <Button type="button" variant="ghost">Ghost action</Button>
              <Badge>Available for work</Badge>
            </div>
          </Card>
          <Card>
            <h3 className="font-display text-title font-semibold text-text">Loading state</h3>
            <div className="mt-6 flex items-center gap-4">
              <Skeleton className="size-14 rounded-full" />
              <div className="flex-1 space-y-3"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-4/5" /></div>
            </div>
          </Card>
        </div>
      </Section>

      <Section eyebrow="04 / Motion" title="Motion with a light touch" subtitle="Reveal-on-scroll, small hover lifts, and an ambient background. Reduced-motion preferences remove floating and large movement.">
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal>
            <Card className="h-full">
              <Badge>Featured</Badge>
              <h3 className="mt-5 font-display text-2xl font-semibold text-text">A card with a soft lift</h3>
              <p className="mt-3 leading-7 text-muted">Hover or focus the card to see the small surface response. Scroll into view to see its entrance.</p>
            </Card>
          </Reveal>
          <Card className="relative min-h-72 overflow-hidden !p-0">
          <div className="relative z-10 max-w-sm p-6 pr-36 sm:p-8 sm:pr-40">
              <Badge>Character system</Badge>
              <h3 className="mt-5 font-display text-2xl font-semibold text-text">Illustration, kept out of the way.</h3>
              <p className="mt-3 text-sm leading-6 text-muted">Character art is decorative, lazy loaded, and scaled down for narrow screens.</p>
            </div>
            <CharacterPose pose="projects-pointing" side="right" size="md" className="-right-3" />
          </Card>
        </div>
      </Section>
    </main>
  );
}
