import type { Misconception, Question, PracticeItem } from '../types';

/**
 * Offline answer checking for Demo Tutor Mode.
 *
 * This is deliberately forgiving: the goal is to judge whether the learner
 * understood the idea, not whether they typed it character for character.
 */

/** Lower-case, collapse whitespace, drop trailing punctuation and quotes. */
export function normalise(input: string): string {
  return input
    .toLowerCase()
    .replace(/[‘’“”]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[."'`\s]+|[.!?,;:"'`\s]+$/g, '');
}

/** Same as `normalise` but also removes spaces, for comparing code. */
function squash(input: string): string {
  return normalise(input).replace(/\s/g, '');
}

/**
 * Does `answer` contain `term`?
 *
 * A single word has to match as a whole word, so "true" does not match inside
 * "untrue" and "int" does not match inside "print". Longer phrases and code
 * fragments are matched with spaces removed, so formatting differences in code
 * do not matter.
 */
function containsTerm(text: string, tight: string, term: string): boolean {
  const t = normalise(term);
  if (t.length === 0) return false;
  if (/^[a-z0-9]+$/.test(t)) {
    return new RegExp(`(^|[^a-z0-9])${t}([^a-z0-9]|$)`).test(text);
  }
  return tight.includes(squash(term));
}

export interface CheckResult {
  correct: boolean;
  /** The misconception matched, if the answer looks like a known wrong turn. */
  misconception?: Misconception;
  /** True when the learner clearly did not attempt an answer. */
  empty: boolean;
}

interface Checkable {
  kind: Question['kind'];
  choices?: Question['choices'];
  correctChoiceId?: string;
  accept?: string[];
  requireAll?: string[];
  reject?: string[];
  misconceptions?: Misconception[];
}

function matchesMisconception(answer: string, list?: Misconception[]): Misconception | undefined {
  if (!list) return undefined;
  const text = normalise(answer);
  const tight = squash(answer);
  return list.find((m) =>
    m.match.some((needle) => {
      const n = normalise(needle);
      return n.length > 0 && (text.includes(n) || tight.includes(squash(needle)));
    }),
  );
}

/**
 * Judge a free-text or code answer.
 *
 * - `reject` fragments veto an answer outright.
 * - `requireAll` fragments must all be present (used for code).
 * - `accept` matches if any accepted answer appears in, or contains, the input.
 */
export function checkAnswer(question: Checkable, raw: string): CheckResult {
  const answer = raw ?? '';
  const text = normalise(answer);
  const tight = squash(answer);

  if (text.length === 0) {
    return { correct: false, empty: true };
  }

  if (question.kind === 'mcq') {
    const correct = text === normalise(question.correctChoiceId ?? '');
    return {
      correct,
      empty: false,
      misconception: correct ? undefined : matchesMisconception(labelFor(question, answer), question.misconceptions),
    };
  }

  if (question.reject?.some((bad) => containsTerm(text, tight, bad))) {
    return { correct: false, empty: false, misconception: matchesMisconception(answer, question.misconceptions) };
  }

  let correct = false;

  if (question.requireAll && question.requireAll.length > 0) {
    correct = question.requireAll.every((needle) => tight.includes(squash(needle)));
  }

  if (!correct && question.accept && question.accept.length > 0) {
    correct = question.accept.some((candidate) => containsTerm(text, tight, candidate));
  }

  return {
    correct,
    empty: false,
    misconception: correct ? undefined : matchesMisconception(answer, question.misconceptions),
  };
}

/** For MCQs, look up the option text so misconception keywords can match it. */
function labelFor(question: Checkable, raw: string): string {
  const id = normalise(raw);
  const choice = question.choices?.find((c) => normalise(c.id) === id);
  return choice ? `${choice.id} ${choice.text}` : raw;
}

export function checkPracticeAnswer(item: PracticeItem, raw: string): CheckResult {
  return checkAnswer(
    {
      kind: item.kind,
      choices: item.choices,
      correctChoiceId: item.correctChoiceId,
      accept: item.accept,
      requireAll: item.requireAll,
      reject: item.reject,
    },
    raw,
  );
}
