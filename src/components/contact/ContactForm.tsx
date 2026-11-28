'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useForm, type SubmitHandler, type UseFormRegister } from 'react-hook-form';
import { z } from 'zod';
import { toast } from 'sonner';
import { ApiError, apiFetch } from '@/lib/api';
import { Button } from '@/components/primitives/Button';

const contactSchema = z.object({
  name: z.string().min(1, 'Enter your name.').max(120),
  email: z.string().email('Enter a valid email address.').max(254),
  subject: z.string().min(1, 'Enter a subject.').max(200),
  message: z.string().min(1, 'Write a message.').max(10_000),
  website: z.string().max(0).optional(),
});

type ContactFormValues = z.infer<typeof contactSchema>;
type FieldName = 'name' | 'email' | 'subject' | 'message';

function ValidationMessage({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message ? <motion.p id={id} role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="mt-2 text-sm text-accent">{message}</motion.p> : null}
    </AnimatePresence>
  );
}

function FloatingField({ name, label, type = 'text', register, error }: {
  name: FieldName;
  label: string;
  type?: 'text' | 'email';
  register: UseFormRegister<ContactFormValues>;
  error?: string;
}) {
  const id = `contact-${name}`;
  const errorId = `${id}-error`;
  return (
    <div>
      <div className="relative">
        <input id={id} type={type} placeholder=" " aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} autoComplete={name === 'name' ? 'name' : name === 'email' ? 'email' : 'off'} {...register(name)} className="peer min-h-16 w-full rounded-xl border border-border bg-surface px-5 pb-3 pt-6 text-text outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20 aria-[invalid=true]:border-accent" />
        <label htmlFor={id} className="pointer-events-none absolute left-5 top-2 text-xs text-muted transition-all peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-xs peer-focus:text-accent">{label}</label>
      </div>
      <ValidationMessage id={errorId} message={error} />
    </div>
  );
}

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '', website: '' },
  });

  const submit: SubmitHandler<ContactFormValues> = async (values) => {
    setSubmitError(null);
    try {
      await apiFetch('/api/contact', {
        method: 'post',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      setSent(true);
      toast.success('Your message has been sent.');
      reset();
    } catch (error: unknown) {
      const message = error instanceof ApiError ? error.message : 'Your message could not be sent. Please try again.';
      setSubmitError(message);
      toast.error(message);
    }
  };

  if (sent) {
    return <div role="status" className="rounded-card border border-border bg-surface p-8 text-center sm:p-12"><span aria-hidden="true" className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent-soft text-2xl text-accent">✓</span><h2 className="mt-6 font-display text-title font-semibold text-text">Message sent</h2><p className="mt-3 text-muted">Thanks for reaching out. I’ll be in touch soon.</p><Button type="button" variant="ghost" onClick={() => setSent(false)} className="mt-6">Send another message</Button></div>
  }

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="space-y-6" aria-busy={isSubmitting}>
      <FloatingField name="name" label="Your name" register={register} error={errors.name?.message} />
      <FloatingField name="email" label="Email address" type="email" register={register} error={errors.email?.message} />
      <FloatingField name="subject" label="Subject" register={register} error={errors.subject?.message} />
      <div>
        <div className="relative">
          <textarea id="contact-message" rows={6} placeholder=" " aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : undefined} {...register('message')} className="peer min-h-40 w-full resize-y rounded-xl border border-border bg-surface px-5 pb-4 pt-8 text-text outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20 aria-[invalid=true]:border-accent" />
          <label htmlFor="contact-message" className="pointer-events-none absolute left-5 top-3 text-xs text-muted transition-all peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-focus:top-3 peer-focus:text-xs peer-focus:text-accent">Message</label>
        </div>
        <ValidationMessage id="contact-message-error" message={errors.message?.message} />
      </div>

      <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input id="contact-website" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <AnimatePresence initial={false}>
        {submitError ? <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl border border-border bg-accent-soft p-4 text-sm text-text">{submitError}</motion.p> : null}
      </AnimatePresence>
      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? 'Sending…' : 'Send message'}
        {!isSubmitting ? <span aria-hidden="true">↗</span> : null}
      </Button>
    </form>
  );
}
