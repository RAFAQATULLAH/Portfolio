import type { ReactNode } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { Container } from './Container';

interface SectionProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
  id?: string;
  className?: string;
}

export function Section({ eyebrow, title, subtitle, children, id, className = '' }: SectionProps) {
  return (
    <section id={id} className={`py-16 sm:py-24 ${className}`}>
      <Container>
        <Reveal>
          <header className="mb-12 max-w-2xl">
            {eyebrow ? <p className="mb-4 font-mono text-label uppercase tracking-[0.18em] text-accent">{eyebrow}</p> : null}
            <h2 className="font-display text-heading font-semibold tracking-tight text-text">{title}</h2>
            {subtitle ? <p className="mt-4 max-w-xl text-base leading-7 text-muted sm:text-lg">{subtitle}</p> : null}
          </header>
        </Reveal>
        {children}
      </Container>
    </section>
  );
}
