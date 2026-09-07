import type { Lesson, Topic, Track } from '../types';
import { TOPICS, TOPIC_ORDER, getTopic, topicsForTrack } from './topics';
import { FOUNDATION_LESSONS } from './lessons/foundations';
import { CONTROL_FLOW_LESSONS } from './lessons/control-flow';
import { DATA_STRUCTURE_LESSONS } from './lessons/data-structures';
import { ADVANCED_LESSONS } from './lessons/advanced';
import { ENG_MACHINE_LESSONS } from './lessons/engineering/machine';
import { ENG_MEMORY_THINKING_LESSONS } from './lessons/engineering/memory-thinking';
import { ENG_DEBUG_TEST_LESSONS } from './lessons/engineering/debugging-testing';
import { ENG_VERSION_COMPLEXITY_LESSONS } from './lessons/engineering/versioning-complexity';
import { ENG_STRUCTURES_ALGORITHMS_LESSONS } from './lessons/engineering/structures-algorithms';
import { ENG_CRAFT_TOOLING_LESSONS } from './lessons/engineering/craft-tooling';
import { ENG_SYSTEMS_LESSONS } from './lessons/engineering/systems';

/**
 * The full curriculum, ordered by topic and then by the order lessons were
 * written in. This array is the single source of truth for "what comes next".
 *
 * Day numbers are derived, never stored on a lesson: a lesson's label is its
 * topic's day plus its position inside that topic, so Day 4 holding four
 * lessons becomes Day 4.1 through Day 4.4 automatically. Adding a lesson to a
 * day never requires renumbering anything.
 */
export const LESSONS: Lesson[] = [
  ...FOUNDATION_LESSONS,
  ...CONTROL_FLOW_LESSONS,
  ...DATA_STRUCTURE_LESSONS,
  ...ADVANCED_LESSONS,
  ...ENG_MACHINE_LESSONS,
  ...ENG_MEMORY_THINKING_LESSONS,
  ...ENG_DEBUG_TEST_LESSONS,
  ...ENG_VERSION_COMPLEXITY_LESSONS,
  ...ENG_STRUCTURES_ALGORITHMS_LESSONS,
  ...ENG_CRAFT_TOOLING_LESSONS,
  ...ENG_SYSTEMS_LESSONS,
].sort((a, b) => TOPIC_ORDER.indexOf(a.topicId) - TOPIC_ORDER.indexOf(b.topicId));

export const LESSON_COUNT = LESSONS.length;

const LESSON_BY_ID = new Map(LESSONS.map((lesson) => [lesson.id, lesson]));

/** lessonId -> "4.2". Built once, since neither lessons nor topics change. */
const DAY_LABELS = new Map<string, string>();
for (const topic of TOPICS) {
  LESSONS.filter((lesson) => lesson.topicId === topic.id).forEach((lesson, index) => {
    DAY_LABELS.set(lesson.id, `${topic.day}.${index + 1}`);
  });
}

export function getLesson(id: string | null | undefined): Lesson | undefined {
  if (!id) return undefined;
  return LESSON_BY_ID.get(id);
}

/** The study-day label for a lesson, e.g. "4.2". */
export function dayLabel(lessonId: string): string {
  return DAY_LABELS.get(lessonId) ?? '';
}

export function trackOf(lesson: Lesson): Track {
  return getTopic(lesson.topicId)?.track ?? 'python';
}

export function lessonIndex(id: string): number {
  return LESSONS.findIndex((lesson) => lesson.id === id);
}

export function lessonsForTopic(topicId: string): Lesson[] {
  return LESSONS.filter((lesson) => lesson.topicId === topicId);
}

export function lessonsForTrack(track: Track): Lesson[] {
  return LESSONS.filter((lesson) => trackOf(lesson) === track);
}

export function trackLessonCount(track: Track): number {
  return lessonsForTrack(track).length;
}

export function firstLessonOf(track: Track): Lesson {
  return lessonsForTrack(track)[0];
}

/** The roadmap for one track: its topics, each with its lessons. */
export function roadmapForTrack(track: Track): Array<Topic & { lessons: Lesson[] }> {
  return topicsForTrack(track).map((topic) => ({ ...topic, lessons: lessonsForTopic(topic.id) }));
}

/** The lesson that follows `id` within the same track, or undefined at the end. */
export function nextLesson(id: string | null | undefined): Lesson | undefined {
  if (!id) return LESSONS[0];
  const current = getLesson(id);
  if (!current) return LESSONS[0];
  const within = lessonsForTrack(trackOf(current));
  const i = within.findIndex((lesson) => lesson.id === id);
  return within[i + 1];
}

export function previousLesson(id: string): Lesson | undefined {
  const current = getLesson(id);
  if (!current) return undefined;
  const within = lessonsForTrack(trackOf(current));
  const i = within.findIndex((lesson) => lesson.id === id);
  return i > 0 ? within[i - 1] : undefined;
}

export { TOPICS, TOPIC_ORDER };
