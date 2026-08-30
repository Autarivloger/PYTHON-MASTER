import type { ConceptStat } from '../types';

/**
 * A small, readable spaced-repetition scheme (SM-2 in spirit, without the
 * ceremony). Each concept has a strength from 0 to 5; the strength picks the
 * gap before it is due again.
 */

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Gap before a concept comes back, indexed by strength. */
export const REVIEW_INTERVALS = [10 * MINUTE, 6 * HOUR, DAY, 3 * DAY, 7 * DAY, 16 * DAY];

export const MAX_STRENGTH = REVIEW_INTERVALS.length - 1;

export function newStat(lessonId: string, topicId: string, now = Date.now()): ConceptStat {
  return {
    lessonId,
    topicId,
    correct: 0,
    wrong: 0,
    strength: 0,
    lastSeen: now,
    dueAt: now + REVIEW_INTERVALS[0],
  };
}

/**
 * Update one concept after an attempt.
 *
 * A correct answer on the first try raises strength by one. A correct answer
 * after retries holds it steady — you got there, but not cleanly. A wrong
 * answer drops it, so the concept comes back sooner.
 */
export function recordAttempt(
  stat: ConceptStat,
  outcome: { correct: boolean; retries: number },
  now = Date.now(),
): ConceptStat {
  let strength = stat.strength;

  if (outcome.correct) {
    if (outcome.retries === 0) strength = Math.min(MAX_STRENGTH, strength + 1);
    else if (outcome.retries >= 2) strength = Math.max(0, strength - 1);
  } else {
    strength = Math.max(0, strength - 1);
  }

  return {
    ...stat,
    correct: stat.correct + (outcome.correct ? 1 : 0),
    wrong: stat.wrong + (outcome.correct ? 0 : 1),
    strength,
    lastSeen: now,
    dueAt: now + REVIEW_INTERVALS[strength],
  };
}

/** True when a concept has been shaky and its review gap has elapsed. */
export function isDue(stat: ConceptStat, now = Date.now()): boolean {
  return stat.strength < MAX_STRENGTH && stat.dueAt <= now;
}

/**
 * Concepts worth revisiting, weakest first. A concept counts as weak if it has
 * ever been answered wrongly and is not yet solid.
 */
export function weakConcepts(stats: Record<string, ConceptStat>, now = Date.now()): ConceptStat[] {
  return Object.values(stats)
    .filter((s) => s.wrong > 0 && s.strength <= 3)
    .sort((a, b) => {
      if (a.strength !== b.strength) return a.strength - b.strength;
      const aDue = isDue(a, now) ? 0 : 1;
      const bDue = isDue(b, now) ? 0 : 1;
      if (aDue !== bDue) return aDue - bDue;
      return b.wrong - a.wrong;
    });
}

/** The single concept the tutor should bring back next, if any is due. */
export function nextReview(stats: Record<string, ConceptStat>, now = Date.now()): ConceptStat | undefined {
  return weakConcepts(stats, now).find((s) => isDue(s, now));
}

export function accuracy(stats: Record<string, ConceptStat>): number {
  const totals = Object.values(stats).reduce(
    (acc, s) => ({ correct: acc.correct + s.correct, total: acc.total + s.correct + s.wrong }),
    { correct: 0, total: 0 },
  );
  if (totals.total === 0) return 0;
  return Math.round((totals.correct / totals.total) * 100);
}

export function formatDue(stat: ConceptStat, now = Date.now()): string {
  const delta = stat.dueAt - now;
  if (delta <= 0) return 'due now';
  if (delta < HOUR) return `in ${Math.max(1, Math.round(delta / MINUTE))} min`;
  if (delta < DAY) return `in ${Math.round(delta / HOUR)} h`;
  return `in ${Math.round(delta / DAY)} d`;
}
