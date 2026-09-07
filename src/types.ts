/**
 * Shared domain types for My Python Tutor.
 *
 * The app is deliberately data-driven: the curriculum lives in `src/data`,
 * the teaching rules live in `src/lib`, and the UI only renders what those
 * two produce. Adding lessons should never require touching a component.
 */

export type Level = 'beginner' | 'intermediate' | 'advanced';

/**
 * A track is a self-contained course. Each one has its own day-numbered path,
 * its own progress, and its own place in the tutor.
 */
export type Track = 'python' | 'engineering';

export type QuestionKind = 'mcq' | 'short' | 'code';

export interface Choice {
  id: string;
  text: string;
}

/**
 * A wrong answer the tutor recognises. When the learner's answer matches one
 * of the `match` keywords, the tutor names the misunderstanding instead of
 * giving a generic "not quite".
 */
export interface Misconception {
  /** Lower-cased substrings. Any match counts. */
  match: string[];
  /** One or two short sentences naming the misunderstanding. */
  explain: string;
}

export interface Question {
  kind: QuestionKind;
  prompt: string;
  /** Multiple choice options (only for `kind: 'mcq'`). */
  choices?: Choice[];
  correctChoiceId?: string;
  /** Whole answers that count as correct, compared loosely. */
  accept?: string[];
  /** Every fragment must appear somewhere in the answer (code questions). */
  requireAll?: string[];
  /** If any of these appear, the answer is wrong no matter what else matched. */
  reject?: string[];
  /** Progressive hints. The tutor gives one more on each retry. */
  hints: string[];
  /** Revealed only after the hints run out or the learner asks for it. */
  answer: string;
  misconceptions?: Misconception[];
}

export interface Lesson {
  id: string;
  topicId: string;
  title: string;
  level: Level;
  /** 1 (gentlest) to 5 (hardest). Used to adapt pacing. */
  difficulty: number;
  /** One-sentence takeaway, shown in the roadmap and revision lists. */
  keyIdea: string;
  /** Short paragraphs in plain English. Kept deliberately small. */
  explanation: string[];
  example: {
    code: string;
    /** What the code prints or does, in one line. */
    output?: string;
    caption?: string;
  };
  /** The single question the tutor asks before moving on. */
  question: Question;
  /** Asked instead of `question` when the learner is on a strong streak. */
  stretch?: Question;
}

export interface Topic {
  id: string;
  title: string;
  summary: string;
  level: Level;
  track: Track;
  /**
   * Which study day this topic is. A topic that needs more than one sitting
   * simply holds more lessons — they become Day 3.1, Day 3.2 and so on, so a
   * topic is never squeezed into a single session to keep the numbering tidy.
   */
  day: number;
  /** What you should be able to do by the end of the day. Shown in the roadmap. */
  outcome?: string;
}

/* ------------------------------------------------------------------ */
/* Practice                                                            */
/* ------------------------------------------------------------------ */

export interface PracticeItem {
  id: string;
  topicId: string;
  level: Level;
  kind: QuestionKind;
  prompt: string;
  choices?: Choice[];
  correctChoiceId?: string;
  accept?: string[];
  requireAll?: string[];
  reject?: string[];
  hint: string;
  answer: string;
  explanation: string;
}

/* ------------------------------------------------------------------ */
/* Progress                                                            */
/* ------------------------------------------------------------------ */

/** Spaced-repetition record for one lesson-sized concept. */
export interface ConceptStat {
  lessonId: string;
  topicId: string;
  correct: number;
  wrong: number;
  /** 0 = shaky, 5 = solid. Drives the review interval. */
  strength: number;
  lastSeen: number;
  /** Timestamp at which this concept should be reviewed again. */
  dueAt: number;
}

export interface PracticeStats {
  attempted: number;
  correct: number;
  retries: number;
  hintsUsed: number;
}

export interface Note {
  id: string;
  lessonId: string | null;
  topicId: string | null;
  title: string;
  body: string;
  createdAt: number;
}

export type ChatRole = 'tutor' | 'learner' | 'system';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  /** Plain text. Fenced blocks (```) are rendered as code. */
  text: string;
  lessonId?: string;
  createdAt: number;
  /** Marks a message as feedback on a wrong answer, for styling. */
  tone?: 'neutral' | 'correct' | 'retry' | 'hint';
}

export interface AiSettings {
  /** Chat-completions compatible URL, e.g. http://localhost:11434/v1/chat/completions */
  endpoint: string;
  /** Kept in localStorage on this machine only. Never committed. */
  apiKey: string;
  model: string;
  /** How the key is sent: Bearer header, x-api-key header, or none. */
  authStyle: 'bearer' | 'x-api-key' | 'none';
  /** Request/response shape. */
  format: 'openai' | 'anthropic';
  /** The teaching policy sent as the system prompt. Editable. */
  systemPrompt: string;
  enabled: boolean;
}

export interface AppState {
  version: number;
  createdAt: number;
  learnerName: string;
  goal: string;
  /** Which course the tutor is currently teaching. */
  activeTrack: Track;
  currentLessonId: string | null;
  completedLessonIds: string[];
  stats: Record<string, ConceptStat>;
  practice: PracticeStats;
  notes: Note[];
  transcript: ChatMessage[];
  /** Consecutive correct answers, used to adapt difficulty. */
  streak: number;
  settings: AiSettings;
}
