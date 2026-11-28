export interface TableOfContentsItem {
  id: string;
  title: string;
  depth: 2 | 3;
}

export function getTableOfContents(markdown: string): TableOfContentsItem[] {
  const used = new Map<string, number>();
  const headings: TableOfContentsItem[] = [];
  const matcher = /^(#{1,6})\s+(.+?)\s*#*\s*$/gm;
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, '');
  for (const match of withoutCode.matchAll(matcher)) {
    const title = (match[2] ?? '').replace(/[`*_~]/g, '').trim();
    const base = title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-').replace(/-+/g, '-');
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    const depth = match[1]?.length ?? 1;
    if (depth === 2 || depth === 3) headings.push({ id: count === 0 ? base : `${base}-${count}`, title, depth });
  }
  return headings;
}

export function getReadingMinutes(markdown: string): number {
  const wordCount = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 220));
}
