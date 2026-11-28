import type { HTMLAttributes } from 'react';

export function Badge({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-border bg-accent-soft px-4 py-2 font-mono text-xs font-medium text-accent transition-colors duration-300 ${className}`}
      {...props}
    />
  );
}
