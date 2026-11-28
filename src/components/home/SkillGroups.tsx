'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { ApiData } from '@/lib/api';
import { Badge } from '@/components/primitives/Badge';
import { Card } from '@/components/primitives/Card';

type SkillGroupsData = NonNullable<ApiData<'/api/skills'>>;
type Skill = SkillGroupsData[string][number];

function SkillBadge({ skill, index }: { skill: Skill; index: number }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.li
      initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: reducedMotion ? 0 : 0.38, delay: reducedMotion ? 0 : index * 0.035 }}
      whileHover={reducedMotion ? undefined : { y: -3 }}
      className="group rounded-xl border border-border bg-surface px-4 py-4 transition-colors hover:border-accent"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium text-text">{skill.name}</span>
        <Badge className="px-3 py-1">{skill.level}/5</Badge>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${skill.name}: level ${skill.level} of 5`}>
        <motion.div
          initial={{ scaleX: reducedMotion ? 1 : 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: reducedMotion ? 0 : 0.75, delay: reducedMotion ? 0 : index * 0.04, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: 'left', width: `${Math.max(0, Math.min(100, skill.level * 20))}%` }}
          className="h-full rounded-full bg-accent"
        />
      </div>
    </motion.li>
  );
}

export function SkillGroups({ groups }: { groups: SkillGroupsData }) {
  let index = 0;
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {Object.entries(groups).map(([category, skills]) => (
        <Card key={category}>
          <h3 className="mb-6 font-display text-title font-semibold text-text">{category}</h3>
          <ul className="space-y-4">
            {skills.map((skill) => <SkillBadge key={skill.id} skill={skill} index={index++} />)}
          </ul>
        </Card>
      ))}
    </div>
  );
}
