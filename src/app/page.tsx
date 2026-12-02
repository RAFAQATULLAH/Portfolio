import Link from 'next/link';
import { CharacterPose } from '@/components/character/CharacterPose';
import { Card } from '@/components/primitives/Card';
import { Container } from '@/components/primitives/Container';
import { Section } from '@/components/primitives/Section';
import { ContactBanner } from '@/components/home/ContactBanner';
import { ExperienceTimeline } from '@/components/home/ExperienceTimeline';
import { HomeHero } from '@/components/home/HomeHero';
import { ProjectCard } from '@/components/home/ProjectCard';
import { SkillGroups } from '@/components/home/SkillGroups';
import { Stats } from '@/components/home/Stats';
import { TestimonialsCarousel } from '@/components/home/TestimonialsCarousel';
import { apiFetch, type ApiData } from '@/lib/api';

export const revalidate = 60;

type Profile = NonNullable<ApiData<'/api/profile'>>;
type ProjectsPage = NonNullable<ApiData<'/api/projects'>>;
type Skills = NonNullable<ApiData<'/api/skills'>>;
type Experience = NonNullable<ApiData<'/api/experience'>>;
type Education = NonNullable<ApiData<'/api/education'>>;
type Testimonial = NonNullable<ApiData<'/api/testimonials'>>[number];

interface HomeData {
  profile: Profile | null;
  projects: ProjectsPage | null;
  skills: Skills | null;
  experience: Experience | null;
  education: Education | null;
  testimonials: Testimonial[] | null;
}

async function getHomeData(): Promise<HomeData> {
  const [profile, projects, skills, experience, education, testimonials] = await Promise.all([
    apiFetch('/api/profile', { next: { revalidate: 60, tags: ['profile'] } }).catch(() => null),
    apiFetch('/api/projects', { query: { page: 1, limit: 100 }, next: { revalidate: 60, tags: ['projects'] } }).catch(() => null),
    apiFetch('/api/skills', { next: { revalidate: 60, tags: ['skills'] } }).catch(() => null),
    apiFetch('/api/experience', { next: { revalidate: 60, tags: ['experience'] } }).catch(() => null),
    apiFetch('/api/education', { next: { revalidate: 60, tags: ['education'] } }).catch(() => null),
    apiFetch('/api/testimonials', { next: { revalidate: 60, tags: ['testimonials'] } }).catch(() => null),
  ]);

  return { profile, projects, skills, experience, education, testimonials };
}

function yearsOfExperience(items: Experience): number | null {
  if (items.length === 0) return null;
  const starts = items.map((item) => Date.parse(`${item.start_date.slice(0, 10)}T00:00:00Z`));
  const activeRoleExists = items.some((item) => item.end_date === null);
  const ends = items.flatMap((item) => item.end_date ? [Date.parse(`${item.end_date.slice(0, 10)}T00:00:00Z`)] : []);
  const firstStart = Math.min(...starts);
  const lastEnd = activeRoleExists ? Date.now() : Math.max(...ends);
  const years = Math.floor((lastEnd - firstStart) / 31_557_600_000);
  return years > 0 ? years : null;
}

function formatEducationDate(value: string): string {
  return new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value.slice(0, 10)}T00:00:00Z`));
}

function ProfileUnavailable() {
  return (
    <main className="flex-1 pt-28 sm:pt-36">
      <Container>
        <Card className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-heading font-semibold text-text">Profile unavailable</h1>
          <p className="mt-4 text-muted">The portfolio profile could not be loaded right now.</p>
        </Card>
      </Container>
    </main>
  );
}

export default async function HomePage() {
  const { profile, projects, skills, experience, education, testimonials } = await getHomeData();
  if (!profile) return <ProfileUnavailable />;

  const featuredProjects = (projects?.items ?? []).filter((project) => project.featured).slice(0, 3);
  const skillGroups = skills ?? {};
  const skillCount = Object.values(skillGroups).reduce((total, items) => total + items.length, 0);
  const experienceItems = [...(experience ?? [])].sort((a, b) => b.start_date.localeCompare(a.start_date)).slice(0, 3);
  const educationItems = [...(education ?? [])].sort((a, b) => b.start_date.localeCompare(a.start_date));
  const testimonialItems = testimonials ?? [];

  return (
    <main className="flex-1">
      <HomeHero profile={profile} />

      {featuredProjects.length > 0 ? (
        <Section id="projects" eyebrow="Selected work" title="Featured projects" subtitle="A few projects from my portfolio.">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_176px]">
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {featuredProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
            </div>
            <aside className="relative min-h-36 lg:min-h-full" aria-hidden="true">
              <CharacterPose pose="projects-pointing" side="right" size="md" />
            </aside>
          </div>
          <div className="mt-8 flex justify-end">
            <Link href="/projects" className="group inline-flex min-h-12 items-center gap-3 rounded-full border border-border px-6 py-3 text-sm font-semibold text-text transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-accent">
              View all projects <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </Section>
      ) : null}

      {skillCount > 0 ? (
        <Section className="border-y border-border bg-surface/35" eyebrow="Skills" title="Tools I work with">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_200px]">
            <SkillGroups groups={skillGroups} />
            <aside className="relative min-h-40 lg:min-h-full" aria-hidden="true">
              <CharacterPose pose="skills-coding" side="right" size="md" />
            </aside>
          </div>
        </Section>
      ) : null}

      <Section id="about" eyebrow="A little about me" title="Curious by nature. Focused on the details.">
        <div className="grid items-center gap-8 lg:grid-cols-[200px_minmax(0,1fr)]">
          <div className="relative min-h-48 sm:min-h-56" aria-hidden="true">
            <CharacterPose pose="about-sitting" side="left" size="md" />
          </div>
          <div>
            <p className="max-w-3xl whitespace-pre-line text-base leading-8 text-muted">{profile.bio}</p>
            <div className="mt-8 max-w-2xl">
              <Stats years={experience ? yearsOfExperience(experience) : null} projects={projects ? projects.total : null} roles={experience?.length ?? null} />
            </div>
            <Link href="/about" className="group mt-8 inline-flex min-h-12 items-center gap-3 rounded-xl px-2 py-4 text-sm font-semibold text-accent focus-visible:outline-2 focus-visible:outline-accent">
              More about me <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </div>
      </Section>

      {experienceItems.length > 0 ? (
        <Section className="border-y border-border bg-surface/35" eyebrow="Experience" title="Where I’ve made an impact">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_176px]">
            <ExperienceTimeline items={experienceItems} />
            <aside className="relative min-h-36 lg:min-h-full" aria-hidden="true">
              <CharacterPose pose="experience-walking" side="right" size="md" />
            </aside>
          </div>
        </Section>
      ) : null}

      {educationItems.length > 0 ? (
        <Section eyebrow="Education" title="Learning and foundations">
          <div className="grid gap-5 md:grid-cols-2">
            {educationItems.map((item) => (
              <Card key={item.id} className="h-full">
                <p className="font-mono text-xs text-muted">{formatEducationDate(item.start_date)} — {item.end_date ? formatEducationDate(item.end_date) : 'Present'}</p>
                <h3 className="mt-4 font-display text-title font-semibold text-text">{item.degree}</h3>
                <p className="mt-2 text-sm font-medium text-accent">{item.institution}</p>
                {item.description ? <p className="mt-4 whitespace-pre-line text-sm leading-6 text-muted">{item.description}</p> : null}
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      {testimonialItems.length > 0 ? (
        <Section eyebrow="Kind words" title="What people say">
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_176px]">
            <TestimonialsCarousel items={testimonialItems} />
            <aside className="relative min-h-36 lg:min-h-full" aria-hidden="true">
              <CharacterPose pose="testimonials-thumbsup" side="right" size="md" />
            </aside>
          </div>
        </Section>
      ) : null}

      <Section id="contact" className="border-t border-border bg-surface/35" eyebrow="Next step" title="Let’s build something useful.">
        <ContactBanner profile={profile} />
      </Section>
    </main>
  );
}
