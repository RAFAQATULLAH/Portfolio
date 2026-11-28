import type { Metadata } from 'next';
import Link from 'next/link';
import { CharacterPose } from '@/components/character/CharacterPose';
import { ExperienceTimeline } from '@/components/home/ExperienceTimeline';
import { Badge } from '@/components/primitives/Badge';
import { Card } from '@/components/primitives/Card';
import { Container } from '@/components/primitives/Container';
import { Reveal } from '@/components/motion/Reveal';
import { Section } from '@/components/primitives/Section';
import { apiFetch, type ApiData } from '@/lib/api';

export const revalidate = 60;
export const metadata: Metadata = { title: 'About | Personal Portfolio', description: 'More about my background, experience, and education.' };

type Experience = NonNullable<ApiData<'/api/experience'>>;
type Education = NonNullable<ApiData<'/api/education'>>;

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value.slice(0, 10)}T00:00:00Z`));
}

export default async function AboutPage() {
  const [profile, experience, education] = await Promise.all([
    apiFetch('/api/profile', { next: { revalidate: 60, tags: ['profile'] } }).catch(() => null),
    apiFetch('/api/experience', { next: { revalidate: 60, tags: ['experience'] } }).catch(() => null),
    apiFetch('/api/education', { next: { revalidate: 60, tags: ['education'] } }).catch(() => null),
  ]);
  const experienceItems: Experience = [...(experience ?? [])].sort((a, b) => b.start_date.localeCompare(a.start_date));
  const educationItems: Education = [...(education ?? [])].sort((a, b) => b.start_date.localeCompare(a.start_date));

  return (
    <main className="flex-1 pt-28">
      {profile ? (
        <>
          <section className="py-16 sm:py-24">
            <Container>
              <div className="grid items-center gap-10 md:grid-cols-[240px_minmax(0,1fr)]">
                <div className="relative min-h-56" aria-hidden="true"><CharacterPose pose="about-sitting" side="left" size="lg" /></div>
                <Reveal>
                  <Badge>About</Badge>
                  <h1 className="mt-5 font-display text-display font-semibold tracking-tight text-text">{profile.full_name}</h1>
                  <p className="mt-4 font-display text-title text-accent">{profile.headline}</p>
                  {profile.location ? <p className="mt-3 text-sm text-muted">{profile.location}</p> : null}
                  <p className="mt-8 whitespace-pre-line text-base leading-8 text-muted">{profile.bio}</p>
                  {profile.resume_url ? <Link href={profile.resume_url} target="_blank" rel="noreferrer" className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-xl bg-accent px-6 py-4 text-sm font-semibold text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">Download resume <span aria-hidden="true">↓</span></Link> : null}
                </Reveal>
              </div>
            </Container>
          </section>

          {experienceItems.length > 0 ? <Section className="border-y border-border bg-surface/35" eyebrow="Experience" title="A timeline of my work"><ExperienceTimeline items={experienceItems} /></Section> : null}

          {educationItems.length > 0 ? (
            <Section eyebrow="Education" title="Learning and foundations">
              <div className="grid gap-6 md:grid-cols-2">
                {educationItems.map((item, index) => <Reveal key={item.id} delay={index * 0.06} direction={index % 2 === 0 ? 'left' : 'right'}>
                  <Card className="h-full">
                    <p className="font-mono text-xs text-muted">{formatDate(item.start_date)} — {item.end_date ? formatDate(item.end_date) : 'Present'}</p>
                    <h2 className="mt-4 font-display text-title font-semibold text-text">{item.degree}</h2>
                    <p className="mt-2 text-sm font-medium text-accent">{item.institution}</p>
                    {item.description ? <p className="mt-4 whitespace-pre-line text-sm leading-6 text-muted">{item.description}</p> : null}
                  </Card>
                </Reveal>)}
              </div>
            </Section>
          ) : null}
        </>
      ) : (
        <Container><Card className="my-16 text-center"><h1 className="font-display text-heading font-semibold text-text">Profile unavailable</h1><p className="mt-4 text-muted">The about information could not be loaded right now.</p></Card></Container>
      )}
    </main>
  );
}
