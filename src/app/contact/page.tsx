import type { Metadata } from 'next';
import { CharacterPose } from '@/components/character/CharacterPose';
import { ContactForm } from '@/components/contact/ContactForm';
import { Card } from '@/components/primitives/Card';
import { Container } from '@/components/primitives/Container';
import { Reveal } from '@/components/motion/Reveal';
import { apiFetch, type ApiData } from '@/lib/api';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Contact | Personal Portfolio', description: 'Get in touch.' };
type Profile = NonNullable<ApiData<'/api/profile'>>;

export default async function ContactPage() {
  let profile: Profile | null = null;
  try {
    profile = await apiFetch('/api/profile', { next: { revalidate: 60, tags: ['profile'] } });
  } catch {
    profile = null;
  }

  return (
    <main className="flex-1 pt-28">
      <Container>
        <div className="grid items-start gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_220px] lg:py-24">
          <div>
            <Reveal>
              <p className="font-mono text-label uppercase tracking-[0.18em] text-accent">Contact</p>
              <h1 className="mt-4 font-display text-display font-semibold tracking-tight text-text">Let’s talk.</h1>
              {profile?.headline ? <p className="mt-5 max-w-xl text-lg leading-8 text-muted">{profile.headline}</p> : null}
              {profile?.email ? <a href={`mailto:${profile.email}`} className="mt-5 inline-block text-sm text-accent underline decoration-accent/40 underline-offset-4">{profile.email}</a> : null}
            </Reveal>
            <Card className="mt-10 p-6 sm:p-8"><ContactForm /></Card>
          </div>
          <aside className="relative hidden min-h-[520px] lg:block" aria-hidden="true"><CharacterPose pose="contact-phone" side="right" size="lg" /></aside>
          <div className="relative min-h-44 lg:hidden" aria-hidden="true"><CharacterPose pose="contact-phone" side="right" size="sm" /></div>
        </div>
      </Container>
    </main>
  );
}
