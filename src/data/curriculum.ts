import type { Lesson, Topic } from '../types';
import { TOPICS, TOPIC_ORDER } from './topics';
import { FOUNDATION_LESSONS } from './lessons/foundations';
import { CONTROL_FLOW_LESSONS } from './lessons/control-flow';
import { DATA_STRUCTURE_LESSONS } from './lessons/data-structures';
import { ADVANCED_LESSONS } from './lessons/advanced';

/**
 * The full learning path, ordered by topic and then by the order each lesson
 * was written in. This array is the single source of truth for "what comes
 * next" everywhere in the app.
 */
export const LESSONS: Lesson[] = [
  ...FOUNDATION_LESSONS,
  ...CONTROL_FLOW_LESSONS,
  ...DATA_STRUCTURE_LESSONS,
  ...ADVANCED_LESSONS,
].sort((a, b) => TOPIC_ORDER.indexOf(a.topicId) - TOPIC_ORDER.indexOf(b.topicId));

export const LESSON_COUNT = LESSONS.length;

export const FIRST_LESSON_ID = LESSONS[0].id;

const LESSON_BY_ID = new Map(LESSONS.map((lesson) => [lesson.id, lesson]));

export function getLesson(id: string | null | undefined): Lesson | undefined {
  if (!id) return undefined;
  return LESSON_BY_ID.get(id);
}

export function lessonIndex(id: string): number {
  return LESSONS.findIndex((lesson) => lesson.id === id);
}

export function lessonsForTopic(topicId: string): Lesson[] {
  return LESSONS.filter((lesson) => lesson.topicId === topicId);
}

export function topicsWithLessons(): Array<Topic & { lessons: Lesson[] }> {
  return TOPICS.map((topic) => ({ ...topic, lessons: lessonsForTopic(topic.id) }));
}

/** The lesson that follows `id` in the path, or undefined at the end. */
export function nextLesson(id: string | null | undefined): Lesson | undefined {
  if (!id) return LESSONS[0];
  const i = lessonIndex(id);
  if (i < 0) return LESSONS[0];
  return LESSONS[i + 1];
}

export function previousLesson(id: string): Lesson | undefined {
  const i = lessonIndex(id);
  return i > 0 ? LESSONS[i - 1] : undefined;
}

export { TOPICS, TOPIC_ORDER };
