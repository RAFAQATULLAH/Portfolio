'use client';

import { motion, useReducedMotion } from 'motion/react';
import Image from 'next/image';
import { useState } from 'react';
import type { ApiData } from '@/lib/api';
import { Badge } from '@/components/primitives/Badge';
import { Card } from '@/components/primitives/Card';

type SkillGroupsData = NonNullable<ApiData<'/api/skills'>>;
type Skill = SkillGroupsData[string][number];

function isImageSource(src: string | null): src is string {
  return Boolean(src && (src.startsWith('/') || /^https?:\/\//i.test(src)));
}

function SkillIcon({ src, name }: { src: string | null; name: string }) {
  const [failed, setFailed] = useState(false);
  if (!isImageSource(src) || failed) {
    return <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft font-display text-xs font-semibold text-accent">{name.slice(0, 1).toUpperCase()}</span>;
  }
  return <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-background p-1"><Image src={src} alt={`${name} icon`} width={24} height={24} unoptimized onError={() => setFailed(true)} className="size-6 object-contain" /></span>;
}

function SkillBadge({ skill, index }: { skill: Skill; index: number }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.li
      initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: reducedMotion ? 0 : 0.38, delay: reducedMotion ? 0 : index * 0.035 }}
      whileHover={reducedMotion ? undefined : { y: -3 }}
      className="flex items-center gap-3 rounded-xl border border-border bg-background/70 px-3 py-2.5 transition-colors hover:border-accent"
    >
      <SkillIcon key={`${skill.id}-${skill.icon ?? ''}`} src={skill.icon} name={skill.name} />
      <span className="min-w-0 truncate text-sm font-medium text-text">{skill.name}</span>
      <Badge className="ml-auto px-2 py-1">{skill.level}/5</Badge>
    </motion.li>
  );
}

function SkillCategory({ category, skills }: { category: string; skills: Skill[] }) {
  const [showAll, setShowAll] = useState(false);
  const visibleSkills = showAll ? skills : skills.slice(0, 3);
  let index = 0;
  return (
    <Card className="w-full">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-title font-semibold text-text">{category}</h3>
          <p className="mt-1 text-sm text-muted">{skills.length} {skills.length === 1 ? 'skill' : 'skills'}</p>
        </div>
        {skills.length > 3 ? <button type="button" aria-expanded={showAll} onClick={() => setShowAll((value) => !value)} className="rounded-lg px-3 py-2 text-sm font-medium text-accent transition-colors hover:bg-accent-soft">{showAll ? 'Show less' : 'Show all'}</button> : null}
      </div>
      {showAll ? (
        <div className="rounded-xl border border-border bg-surface-2/50 p-4 sm:p-5">
          <ul className="flex flex-wrap gap-3" aria-label={`${category} skills`}>
            {visibleSkills.map((skill) => <SkillBadge key={skill.id} skill={skill} index={index++} />)}
          </ul>
        </div>
      ) : (
        <ul className="flex flex-wrap gap-3" aria-label={`${category} skills`}>
          {visibleSkills.map((skill) => <SkillBadge key={skill.id} skill={skill} index={index++} />)}
        </ul>
      )}
    </Card>
  );
}

export function SkillGroups({ groups }: { groups: SkillGroupsData }) {
  return (
    <div className="flex w-full flex-col gap-5">
      {Object.entries(groups).map(([category, skills]) => <SkillCategory key={category} category={category} skills={skills} />)}
    </div>
  );
}
