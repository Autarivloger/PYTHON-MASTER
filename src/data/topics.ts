import type { Topic, Track } from '../types';

/**
 * The study plan, as days.
 *
 * A "day" here is a theme, not a deadline. Nothing is compressed to fit one
 * sitting: a day that needs more than one session simply holds more lessons,
 * and they are numbered Day 3.1, Day 3.2, Day 3.3 so you always know where you
 * are. Take a week over Day 3 if Day 3 deserves a week.
 */

export const TRACKS: Array<{
  id: Track;
  title: string;
  tagline: string;
  goal: string;
  description: string;
}> = [
  {
    id: 'python',
    title: 'Python',
    tagline: 'The language itself',
    goal: 'Master Python',
    description:
      'From "What is Python?" to classes, modules and your first project. This is how you learn to write Python.',
  },
  {
    id: 'engineering',
    title: 'Engineering foundations',
    tagline: 'What makes an engineer, not just a coder',
    goal: 'Think like an engineer',
    description:
      'How a computer actually runs your code, how to debug, test and version it, how to reason about speed and data structures, and how to work on real systems. This is the part that outlives any one language.',
  },
];

/* ------------------------------------------------------------------ */
/* Track 1 — Python                                                    */
/* ------------------------------------------------------------------ */

const PYTHON_TOPICS: Topic[] = [
  {
    id: 'intro',
    title: 'What is Python?',
    summary: 'What the language is, what it is used for, and how a program runs.',
    level: 'beginner',
    track: 'python',
    day: 1,
    outcome: 'You can run a Python file and explain what the computer did with it.',
  },
  {
    id: 'variables',
    title: 'Variables',
    summary: 'Giving names to values so you can reuse and change them.',
    level: 'beginner',
    track: 'python',
    day: 2,
    outcome: 'You can store values, change them, and name them so the code reads clearly.',
  },
  {
    id: 'types',
    title: 'Data types',
    summary: 'Numbers, text, booleans, and converting between them.',
    level: 'beginner',
    track: 'python',
    day: 3,
    outcome: 'You can tell what type a value is and convert between types on purpose.',
  },
  {
    id: 'io',
    title: 'Input and output',
    summary: 'Printing results and reading what the user types.',
    level: 'beginner',
    track: 'python',
    day: 4,
    outcome: 'You can write a program that asks a question and uses the answer.',
  },
  {
    id: 'conditions',
    title: 'Conditions',
    summary: 'Making your program choose between different paths.',
    level: 'beginner',
    track: 'python',
    day: 5,
    outcome: 'You can make a program behave differently depending on its data.',
  },
  {
    id: 'loops',
    title: 'Loops',
    summary: 'Repeating work without repeating yourself.',
    level: 'beginner',
    track: 'python',
    day: 6,
    outcome: 'You can repeat work a fixed number of times, or until a condition changes.',
  },
  {
    id: 'functions',
    title: 'Functions',
    summary: 'Packaging steps into a named, reusable block.',
    level: 'intermediate',
    track: 'python',
    day: 7,
    outcome: 'You can package logic into functions that take input and return results.',
  },
  {
    id: 'lists',
    title: 'Lists',
    summary: 'Ordered collections you can grow, slice, and loop over.',
    level: 'intermediate',
    track: 'python',
    day: 8,
    outcome: 'You can hold many values, reach any one of them, and process them all.',
  },
  {
    id: 'dicts',
    title: 'Dictionaries',
    summary: 'Looking things up by name instead of by position.',
    level: 'intermediate',
    track: 'python',
    day: 9,
    outcome: 'You can model real-world records and navigate nested data.',
  },
  {
    id: 'files',
    title: 'Files',
    summary: 'Reading from and writing to files on disk.',
    level: 'intermediate',
    track: 'python',
    day: 10,
    outcome: 'You can make data survive after your program exits.',
  },
  {
    id: 'oop',
    title: 'Object-oriented programming',
    summary: 'Classes, objects, and modelling things with data plus behaviour.',
    level: 'advanced',
    track: 'python',
    day: 11,
    outcome: 'You can model a thing as a class and build many objects from it.',
  },
  {
    id: 'modules',
    title: 'Modules',
    summary: 'Reusing code from the standard library, packages, and your own files.',
    level: 'advanced',
    track: 'python',
    day: 12,
    outcome: 'You can split a program across files and use code other people wrote.',
  },
  {
    id: 'errors',
    title: 'Error handling',
    summary: 'Catching problems on purpose instead of crashing.',
    level: 'advanced',
    track: 'python',
    day: 13,
    outcome: 'You can decide what your program does when something goes wrong.',
  },
  {
    id: 'projects',
    title: 'Projects',
    summary: 'Putting everything together into small programs you finish.',
    level: 'advanced',
    track: 'python',
    day: 14,
    outcome: 'You can scope, start and actually finish a small program of your own.',
  },
];

/* ------------------------------------------------------------------ */
/* Track 2 — Engineering foundations                                   */
/* ------------------------------------------------------------------ */

const ENGINEERING_TOPICS: Topic[] = [
  {
    id: 'eng-machine',
    title: 'What a computer actually is',
    summary: 'The CPU, memory and storage, and what really happens when you run a program.',
    level: 'beginner',
    track: 'engineering',
    day: 1,
    outcome: 'You can describe where your code and data physically live while a program runs.',
  },
  {
    id: 'eng-numbers',
    title: 'Everything is numbers',
    summary: 'Bits, bytes, and how text, decimals and colours are all stored as numbers.',
    level: 'beginner',
    track: 'engineering',
    day: 2,
    outcome: 'You can explain why 0.1 + 0.2 is not 0.3, and what an encoding error really is.',
  },
  {
    id: 'eng-execution',
    title: 'How your code becomes something that runs',
    summary: 'Interpreters, compilers, bytecode, and what Python does with your file.',
    level: 'intermediate',
    track: 'engineering',
    day: 3,
    outcome: 'You can explain the path from a text file to a running process.',
  },
  {
    id: 'eng-memory',
    title: 'Names, objects and references',
    summary: 'Python\'s memory model, and the mutation bugs that catch everyone.',
    level: 'intermediate',
    track: 'engineering',
    day: 4,
    outcome: 'You can predict when changing one variable changes another.',
  },
  {
    id: 'eng-thinking',
    title: 'Thinking like an engineer',
    summary: 'Decomposition, edge cases, and the invariants a program must hold.',
    level: 'intermediate',
    track: 'engineering',
    day: 5,
    outcome: 'You can turn a vague problem into steps you know how to write.',
  },
  {
    id: 'eng-debugging',
    title: 'Debugging as a discipline',
    summary: 'Reading tracebacks, forming hypotheses, and halving the search space.',
    level: 'intermediate',
    track: 'engineering',
    day: 6,
    outcome: 'You can find a bug on purpose instead of by chance.',
  },
  {
    id: 'eng-testing',
    title: 'Testing',
    summary: 'Why tests exist, how to write one, and what makes a test worth keeping.',
    level: 'intermediate',
    track: 'engineering',
    day: 7,
    outcome: 'You can write tests that catch a bug before your user does.',
  },
  {
    id: 'eng-versioning',
    title: 'Version control',
    summary: 'Git\'s model, branches, and history you can actually read.',
    level: 'intermediate',
    track: 'engineering',
    day: 8,
    outcome: 'You can save your work in a way you can undo, share and explain.',
  },
  {
    id: 'eng-complexity',
    title: 'Complexity and speed',
    summary: 'Counting operations instead of seconds, and what Big-O really claims.',
    level: 'advanced',
    track: 'engineering',
    day: 9,
    outcome: 'You can predict which code will collapse when the data gets large.',
  },
  {
    id: 'eng-structures',
    title: 'Data structures from first principles',
    summary: 'Arrays, hash tables and trees — why each one is fast at what it is fast at.',
    level: 'advanced',
    track: 'engineering',
    day: 10,
    outcome: 'You can choose a data structure for a reason rather than by habit.',
  },
  {
    id: 'eng-algorithms',
    title: 'Algorithms',
    summary: 'Searching, sorting and recursion — the standard moves and when they apply.',
    level: 'advanced',
    track: 'engineering',
    day: 11,
    outcome: 'You can recognise a problem you already know the shape of.',
  },
  {
    id: 'eng-craft',
    title: 'Writing code others can read',
    summary: 'Naming, function size, coupling, and comments that earn their place.',
    level: 'advanced',
    track: 'engineering',
    day: 12,
    outcome: 'You can write code your future self will not resent.',
  },
  {
    id: 'eng-tooling',
    title: 'The command line and environments',
    summary: 'The shell, PATH, virtual environments, and dependency management.',
    level: 'intermediate',
    track: 'engineering',
    day: 13,
    outcome: 'You can set up a project on any machine without guessing.',
  },
  {
    id: 'eng-web',
    title: 'How the internet works',
    summary: 'Clients, servers, HTTP, status codes, JSON and APIs.',
    level: 'advanced',
    track: 'engineering',
    day: 14,
    outcome: 'You can call an API and understand what came back and why.',
  },
  {
    id: 'eng-data',
    title: 'Data that outlives your program',
    summary: 'Files versus databases, tables, SQL, and why injection happens.',
    level: 'advanced',
    track: 'engineering',
    day: 15,
    outcome: 'You can store data so it can be queried, not just re-read.',
  },
  {
    id: 'eng-practice',
    title: 'Working as an engineer',
    summary: 'Reading unfamiliar code, review, documentation, and knowing when it is done.',
    level: 'advanced',
    track: 'engineering',
    day: 16,
    outcome: 'You can join an existing codebase and contribute without breaking it.',
  },
];

export const TOPICS: Topic[] = [...PYTHON_TOPICS, ...ENGINEERING_TOPICS];

export const TOPIC_ORDER: string[] = TOPICS.map((t) => t.id);

export function getTopic(id: string): Topic | undefined {
  return TOPICS.find((t) => t.id === id);
}

export function topicsForTrack(track: Track): Topic[] {
  return TOPICS.filter((t) => t.track === track).sort((a, b) => a.day - b.day);
}

export function getTrack(id: Track) {
  return TRACKS.find((t) => t.id === id);
}
