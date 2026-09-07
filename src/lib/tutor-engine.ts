import type { AppState, ChatMessage, Lesson, Question } from '../types';
import { dayLabel, getLesson, lessonsForTrack, trackOf } from '../data/curriculum';
import { getTopic, getTrack } from '../data/topics';
import { makeId } from './storage';
import { nextReview } from './spaced-repetition';
import type { CheckResult } from './answer-check';

/**
 * The Demo Tutor: the built-in teaching brain that runs with no AI connection.
 *
 * Everything here is a pure function of state, so the behaviour is easy to read
 * and easy to change. The rules it follows are the ones in `policy.ts`:
 * one concept, one question, hints before answers, adapt, and revisit.
 */

export function message(
  role: ChatMessage['role'],
  text: string,
  extra: Partial<ChatMessage> = {},
): ChatMessage {
  return {
    id: makeId('msg'),
    role,
    text,
    createdAt: Date.now(),
    ...extra,
  };
}

/* ------------------------------------------------------------------ */
/* Choosing what to teach next                                         */
/* ------------------------------------------------------------------ */

export interface NextStep {
  lesson: Lesson;
  /** True when this lesson is coming back as a spaced-repetition review. */
  isReview: boolean;
  /** True when the whole path is finished and we are only reviewing now. */
  pathComplete: boolean;
}

/**
 * Pick the next thing to teach.
 *
 * A concept that is due for review always wins over new material — that is the
 * spaced repetition part of the policy. Otherwise we walk the path in order,
 * skipping anything already completed.
 */
export function chooseNextStep(state: AppState, now = Date.now()): NextStep | null {
  const track = state.activeTrack;
  const inTrack = lessonsForTrack(track);
  if (inTrack.length === 0) return null;

  // A concept that is due for review beats new material — but only within the
  // course you are currently studying.
  const due = nextReview(state.stats, now);
  if (due) {
    const lesson = getLesson(due.lessonId);
    if (lesson && trackOf(lesson) === track) {
      return { lesson, isReview: true, pathComplete: false };
    }
  }

  const completed = new Set(state.completedLessonIds);
  const upcoming = inTrack.find((lesson) => !completed.has(lesson.id));
  if (upcoming) return { lesson: upcoming, isReview: false, pathComplete: false };

  // Path finished: keep the weakest concept in rotation rather than stopping.
  const weakest = Object.values(state.stats)
    .filter((s) => s.wrong > 0)
    .map((s) => getLesson(s.lessonId))
    .filter((lesson): lesson is Lesson => Boolean(lesson) && trackOf(lesson!) === track)
    .sort((a, b) => (state.stats[a.id]?.strength ?? 0) - (state.stats[b.id]?.strength ?? 0))[0];
  return { lesson: weakest ?? inTrack[inTrack.length - 1], isReview: true, pathComplete: true };
}

/**
 * Choose which question to ask. On a strong streak the tutor reaches for the
 * stretch question; after a wrong answer it stays on the gentler one.
 */
export function chooseQuestion(lesson: Lesson, state: AppState): Question {
  const stat = state.stats[lesson.id];
  const doingWell = state.streak >= 2 || (stat ? stat.strength >= 3 : false);
  if (doingWell && lesson.stretch) return lesson.stretch;
  return lesson.question;
}

/* ------------------------------------------------------------------ */
/* Presenting a lesson                                                 */
/* ------------------------------------------------------------------ */

function difficultyNote(state: AppState, isReview: boolean, usingStretch: boolean): string | null {
  if (isReview) {
    return 'Bringing this one back — it tripped you up earlier, and spacing it out is how it sticks.';
  }
  if (usingStretch) {
    return `You are on a streak of ${state.streak}. Let me make this one a bit harder.`;
  }
  if (state.streak === 0 && Object.keys(state.stats).length > 0) {
    return 'Let us take this one slowly.';
  }
  return null;
}

/** The messages that introduce a lesson: explanation, example, one question. */
export function presentLesson(
  lesson: Lesson,
  question: Question,
  state: AppState,
  isReview: boolean,
): ChatMessage[] {
  const topic = getTopic(lesson.topicId);
  const note = difficultyNote(state, isReview, question !== lesson.question);
  const messages: ChatMessage[] = [];

  if (note) {
    messages.push(message('system', note, { lessonId: lesson.id }));
  }

  const day = dayLabel(lesson.id);
  const header = `**Day ${day} — ${lesson.title}**${topic && topic.title !== lesson.title ? `  ·  ${topic.title}` : ''}`;
  const body = lesson.explanation.join('\n\n');
  messages.push(message('tutor', `${header}\n\n${body}`, { lessonId: lesson.id }));

  const exampleText = [
    'Here is a small example.',
    '```python\n' + lesson.example.code + '\n```',
    lesson.example.output ? `Output:\n\`\`\`\n${lesson.example.output}\n\`\`\`` : '',
    lesson.example.caption ?? '',
  ]
    .filter(Boolean)
    .join('\n\n');
  messages.push(message('tutor', exampleText, { lessonId: lesson.id }));

  messages.push(
    message('tutor', formatQuestion(question), { lessonId: lesson.id, tone: 'neutral' }),
  );

  return messages;
}

export function formatQuestion(question: Question): string {
  const lines = [`**Question.** ${question.prompt}`];
  if (question.kind === 'mcq' && question.choices) {
    lines.push(question.choices.map((c) => `${c.id}) ${c.text}`).join('\n'));
    lines.push('_Answer with the letter, or type the option._');
  } else if (question.kind === 'code') {
    lines.push('_Write the code in the box below. Close enough counts — I am reading for the idea._');
  }
  return lines.join('\n\n');
}

/* ------------------------------------------------------------------ */
/* Responding to an answer                                             */
/* ------------------------------------------------------------------ */

export interface FeedbackOutcome {
  messages: ChatMessage[];
  /** True when the learner got it and the lesson can be marked complete. */
  advance: boolean;
  /** True when the tutor has now shown the full answer. */
  revealed: boolean;
}

const PRAISE_FIRST_TRY = [
  'Correct.',
  'Exactly right.',
  'That is it.',
  'Spot on.',
];

const PRAISE_AFTER_RETRY = [
  'Yes — that is it now.',
  'Correct. Getting there after a wrong turn is how this sticks.',
  'That is right. Good persistence.',
];

function pick(list: string[], seed: number): string {
  return list[Math.abs(seed) % list.length];
}

/**
 * Build the tutor's reply to an answer.
 *
 * On a wrong answer this never shows the final answer until the hints have run
 * out — naming the misunderstanding and handing over one more hint instead.
 */
export function buildFeedback(
  lesson: Lesson,
  question: Question,
  result: CheckResult,
  retries: number,
): FeedbackOutcome {
  if (result.empty) {
    return {
      messages: [
        message('tutor', 'Have a go before I say anything — even a half-formed guess tells me what to explain next.', {
          lessonId: lesson.id,
          tone: 'retry',
        }),
      ],
      advance: false,
      revealed: false,
    };
  }

  if (result.correct) {
    const praise = retries === 0 ? pick(PRAISE_FIRST_TRY, lesson.id.length) : pick(PRAISE_AFTER_RETRY, retries);
    return {
      messages: [
        message('tutor', `${praise} ${question.answer}\n\n**Key idea:** ${lesson.keyIdea}`, {
          lessonId: lesson.id,
          tone: 'correct',
        }),
      ],
      advance: true,
      revealed: true,
    };
  }

  const hintIndex = Math.min(retries, question.hints.length - 1);
  const outOfHints = retries >= question.hints.length;

  if (outOfHints) {
    return {
      messages: [
        message(
          'tutor',
          [
            'Not quite — and we have used the hints, so here is the whole thing.',
            result.misconception ? `**What went wrong:** ${result.misconception.explain}` : '',
            `**Answer:** ${question.answer}`,
            'Read that once more, then I will bring this concept back a little later to check it landed.',
          ]
            .filter(Boolean)
            .join('\n\n'),
          { lessonId: lesson.id, tone: 'retry' },
        ),
      ],
      advance: false,
      revealed: true,
    };
  }

  const opening = result.misconception
    ? `Not quite. ${result.misconception.explain}`
    : retries === 0
      ? 'Not quite — but you are close enough that a nudge should do it.'
      : 'Still not there. Let me narrow it down.';

  return {
    messages: [
      message(
        'tutor',
        `${opening}\n\n**Hint:** ${question.hints[hintIndex]}\n\nHave another go.`,
        { lessonId: lesson.id, tone: 'retry' },
      ),
    ],
    advance: false,
    revealed: false,
  };
}

/** The message shown when the learner asks for a hint without answering. */
export function hintMessage(lesson: Lesson, question: Question, hintsShown: number): ChatMessage {
  const index = Math.min(hintsShown, question.hints.length - 1);
  return message('tutor', `**Hint:** ${question.hints[index]}`, {
    lessonId: lesson.id,
    tone: 'hint',
  });
}

/** Bridge message shown between a completed lesson and the next one. */
export function transitionMessage(from: Lesson, state: AppState): ChatMessage | null {
  const upcoming = chooseNextStep(state);
  if (!upcoming) return null;
  if (upcoming.lesson.id === from.id) return null;
  return message('system', `Next up — Day ${dayLabel(upcoming.lesson.id)}: ${upcoming.lesson.title}`, {
    lessonId: upcoming.lesson.id,
  });
}

/** The opening line of the conversation. */
export function greetingText(state: AppState): string {
  const name = state.learnerName.trim();
  const hello = name ? `Hello ${name}.` : 'Hello.';
  const course = getTrack(state.activeTrack)?.title ?? 'Python';
  const done = lessonsForTrack(state.activeTrack).filter((lesson) =>
    state.completedLessonIds.includes(lesson.id),
  ).length;

  if (done > 0) {
    return `${hello} Welcome back to **${course}** — you have finished ${done} lesson${done === 1 ? '' : 's'} in this course so far. Let us pick up where we left off.`;
  }

  return `${hello} We are starting **${course}**. We go one concept at a time: I explain it simply, show a small example, then ask you one question and wait for your answer. If you get it wrong I will tell you what the misunderstanding was and give you a hint — not the answer — so you can try again.\n\nDays are themes, not deadlines. A day with several lessons runs 3.1, 3.2, 3.3 — take as long over each as it deserves.`;
}
