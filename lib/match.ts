import type { Actor, ProjectInput } from '@/lib/types';

export function jaccardIndex(a: string[], b: string[]): number {
  const setA = new Set(a.map((s) => s.toLowerCase()));
  const setB = new Set(b.map((s) => s.toLowerCase()));
  const intersection = new Set([...setA].filter((x) => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  if (union.size === 0) return 0;
  return intersection.size / union.size;
}

export function heightScore(actorHeight?: number, target?: number, tolerance: number = 5): number {
  if (!actorHeight || !target) return 0;
  const diff = Math.abs(actorHeight - target);
  if (diff <= tolerance) return 1;
  // 선형 감쇠: tolerance 밖에서는 0.5까지 감소 (임의 설정)
  const decay = Math.max(0, 1 - (diff - tolerance) / (tolerance * 3));
  return Math.max(0.2, decay * 0.8); // 바닥값 0.2
}

export function computeMatchScore(actor: Actor, project: ProjectInput): number {
  const tagOverlap = jaccardIndex(actor.tags || [], project.tags || []);
  const ageFit = project.age_range ? (actor.age_range === project.age_range ? 1 : 0) : 0.5; // 미지정시 중간값
  const heightFit = heightScore(actor.height_cm, project.targetHeight, project.heightTolerance ?? 5);
  const cityFit = project.city ? (actor.city === project.city ? 1 : 0.5) : 0.7;
  const total = 0.5 * tagOverlap + 0.2 * ageFit + 0.15 * heightFit + 0.15 * cityFit;
  return Number(total.toFixed(4));
}

export function sortActorsByScore(actors: Actor[], project: ProjectInput, by: 'score' | 'name' = 'score') {
  if (by === 'name') return [...actors].sort((a, b) => a.name.localeCompare(b.name));
  return [...actors]
    .map((a) => ({ actor: a, score: computeMatchScore(a, project) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.actor);
}


