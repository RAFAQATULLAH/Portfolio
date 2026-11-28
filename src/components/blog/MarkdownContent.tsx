'use client';

import Image from 'next/image';
import { Children, isValidElement, useState } from 'react';
import type { ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { toast } from 'sonner';

function textFromNode(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map((child) => textFromNode(child as ReactNode)).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textFromNode(node.props.children);
  return '';
}

function CopyCode({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success('Code copied');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Could not copy code');
    }
  }

  return <button type="button" onClick={copy} className="absolute right-3 top-3 rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs text-muted transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-accent">{copied ? 'Copied' : 'Copy'}</button>;
}

const markdownComponents: Components = {
  pre({ children }) {
    const codeText = Children.toArray(children).map((child) => textFromNode(child)).join('');
    return <div className="code-frame group relative my-8"><pre>{children}</pre><CopyCode value={codeText.replace(/\n$/, '')} /></div>;
  },
  code({ className, children }) {
    return <code className={className}>{children}</code>;
  },
  a({ href, children }) {
    const external = href?.startsWith('http://') || href?.startsWith('https://');
    return <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>{children}</a>;
  },
  img({ src, alt }) {
    if (typeof src !== 'string' || !src) return null;
    return <Image src={src} alt={alt ?? ''} width={1200} height={800} unoptimized className="my-8 h-auto max-h-[42rem] w-full rounded-xl border border-border object-contain" />;
  },
};

export function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="markdown-content">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug, rehypeHighlight]} components={markdownComponents}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
