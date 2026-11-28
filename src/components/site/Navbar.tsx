'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Container } from '@/components/primitives/Container';

const links = [
  { label: 'Home', href: '/' },
  { label: 'Projects', href: '/projects' },
  { label: 'About', href: '/about' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
] as const;

const menuVariants = {
  hidden: { opacity: 0, x: '100%' },
  show: { opacity: 1, x: 0, transition: { duration: 0.3, staggerChildren: 0.06, delayChildren: 0.05 } },
  exit: { opacity: 0, x: '100%', transition: { duration: 0.2 } },
};

const menuItemVariants = { hidden: { opacity: 0, x: 14 }, show: { opacity: 1, x: 0 } };

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  useMotionValueEvent(scrollY, 'change', (value) => setScrolled(value > 16));

  useEffect(() => {
    if (!menuOpen) return;
    document.querySelector<HTMLAnchorElement>('#mobile-navigation a')?.focus();
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  function isActive(href: string): boolean {
    return pathname === href;
  }

  return (
    <>
      <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-accent" style={{ scaleX: scrollYProgress }} />
      <header className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${scrolled ? 'border-border/80 bg-background/75 backdrop-blur-xl' : 'border-transparent bg-transparent'}`}>
        <Container className="flex h-[72px] items-center justify-between">
          <Link href="/" className="font-display text-lg font-bold tracking-tight text-text focus-visible:outline-2 focus-visible:outline-accent">
            portfolio<span className="text-accent">.</span>
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-2 md:flex">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={isActive(link.href) ? 'page' : undefined} className={`relative rounded-full px-4 py-2 text-sm transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent ${isActive(link.href) ? 'text-accent' : 'text-muted'}`}>
                {link.label}
                {isActive(link.href) ? <motion.span layoutId="nav-active" className="absolute inset-x-3 -bottom-1 h-0.5 rounded-full bg-accent" transition={{ duration: 0.24 }} /> : null}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button ref={menuButton} type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((open) => !open)} className="inline-flex size-12 items-center justify-center rounded-full border border-border bg-surface text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                {menuOpen ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </Container>
      </header>
      <AnimatePresence>
        {menuOpen ? (
          <motion.nav id="mobile-navigation" aria-label="Mobile navigation" variants={reducedMotion ? { hidden: { opacity: 0 }, show: { opacity: 1 }, exit: { opacity: 0 } } : menuVariants} initial="hidden" animate="show" exit="exit" className="fixed inset-y-0 right-0 z-40 flex w-[min(84vw,24rem)] flex-col justify-center gap-4 border-l border-border bg-background/95 px-8 pt-16 shadow-[var(--shadow-soft)] backdrop-blur-2xl md:hidden">
            {links.map((link) => (
              <motion.div key={link.href} variants={reducedMotion ? { hidden: { opacity: 0 }, show: { opacity: 1 } } : menuItemVariants}>
                <Link href={link.href} aria-current={isActive(link.href) ? 'page' : undefined} onClick={() => setMenuOpen(false)} className={`block rounded-xl px-4 py-4 font-display text-2xl font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${isActive(link.href) ? 'text-accent' : 'text-text'}`}>
                  {link.label}
                </Link>
              </motion.div>
            ))}
          </motion.nav>
        ) : null}
      </AnimatePresence>
      {menuOpen ? <button type="button" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-30 bg-background/45 focus-visible:outline-2 focus-visible:outline-accent md:hidden" /> : null}
    </>
  );
}
