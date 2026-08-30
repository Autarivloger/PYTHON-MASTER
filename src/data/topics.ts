import type { Topic } from '../types';

/**
 * The learning path, in order. The tutor always walks this list from top to
 * bottom, inserting spaced-repetition reviews along the way.
 */
export const TOPICS: Topic[] = [
  {
    id: 'intro',
    title: 'What is Python?',
    summary: 'What the language is, what it is used for, and how a program runs.',
    level: 'beginner',
  },
  {
    id: 'variables',
    title: 'Variables',
    summary: 'Giving names to values so you can reuse and change them.',
    level: 'beginner',
  },
  {
    id: 'types',
    title: 'Data types',
    summary: 'Numbers, text, booleans, and converting between them.',
    level: 'beginner',
  },
  {
    id: 'io',
    title: 'Input and output',
    summary: 'Printing results and reading what the user types.',
    level: 'beginner',
  },
  {
    id: 'conditions',
    title: 'Conditions',
    summary: 'Making your program choose between different paths.',
    level: 'beginner',
  },
  {
    id: 'loops',
    title: 'Loops',
    summary: 'Repeating work without repeating yourself.',
    level: 'beginner',
  },
  {
    id: 'functions',
    title: 'Functions',
    summary: 'Packaging steps into a named, reusable block.',
    level: 'intermediate',
  },
  {
    id: 'lists',
    title: 'Lists',
    summary: 'Ordered collections you can grow, slice, and loop over.',
    level: 'intermediate',
  },
  {
    id: 'dicts',
    title: 'Dictionaries',
    summary: 'Looking things up by name instead of by position.',
    level: 'intermediate',
  },
  {
    id: 'files',
    title: 'Files',
    summary: 'Reading from and writing to files on disk.',
    level: 'intermediate',
  },
  {
    id: 'oop',
    title: 'Object-oriented programming',
    summary: 'Classes, objects, and modelling things with data plus behaviour.',
    level: 'advanced',
  },
  {
    id: 'modules',
    title: 'Modules',
    summary: 'Reusing code from the standard library, packages, and your own files.',
    level: 'advanced',
  },
  {
    id: 'errors',
    title: 'Error handling',
    summary: 'Catching problems on purpose instead of crashing.',
    level: 'advanced',
  },
  {
    id: 'projects',
    title: 'Projects',
    summary: 'Putting everything together into small programs you finish.',
    level: 'advanced',
  },
];

export const TOPIC_ORDER: string[] = TOPICS.map((t) => t.id);

export function getTopic(id: string): Topic | undefined {
  return TOPICS.find((t) => t.id === id);
}
