import { LoginForm } from '@/components/admin/LoginForm';

export default function AdminLoginPage() {
  return <main className="grid min-h-screen place-items-center bg-background px-5 py-12 text-text"><section className="w-full max-w-md rounded-3xl border border-border bg-surface p-8 shadow-[var(--shadow-soft)] sm:p-10"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">Portfolio admin</p><h1 className="mt-3 font-display text-3xl font-bold">Welcome back</h1><p className="mt-2 text-sm text-muted">Sign in with your administrator account.</p><LoginForm /></section></main>;
}
