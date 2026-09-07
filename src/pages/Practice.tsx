import { useMemo, useState } from 'react';
import { Page } from '../components/Layout';
import RichText from '../components/RichText';
import { useAppState } from '../state/app-state';
import { PRACTICE_ITEMS } from '../data/practice';
import { getTopic, topicsForTrack } from '../data/topics';
import { checkPracticeAnswer } from '../lib/answer-check';
import { weakConcepts } from '../lib/spaced-repetition';
import TrackSwitcher from '../components/TrackSwitcher';
import { CheckIcon, LightbulbIcon, RefreshIcon } from '../components/Icons';
import type { PracticeItem } from '../types';

type Verdict = 'unanswered' | 'correct' | 'wrong';

/** Deterministic shuffle so the order is stable while you work through a set. */
function orderItems(items: PracticeItem[], weakTopics: string[]): PracticeItem[] {
  if (weakTopics.length === 0) return items;
  const weak = items.filter((item) => weakTopics.includes(item.topicId));
  const rest = items.filter((item) => !weakTopics.includes(item.topicId));
  return [...weak, ...rest];
}

export function PracticePage() {
  const { state, recordPractice } = useAppState();
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState('');
  const [verdict, setVerdict] = useState<Verdict>('unanswered');
  const [attempts, setAttempts] = useState(0);
  const [hintShown, setHintShown] = useState(false);
  const [answerShown, setAnswerShown] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const trackTopics = useMemo(() => topicsForTrack(state.activeTrack), [state.activeTrack]);
  const trackTopicIds = useMemo(() => new Set(trackTopics.map((t) => t.id)), [trackTopics]);

  const weakTopics = useMemo(
    () =>
      Array.from(new Set(weakConcepts(state.stats).map((s) => s.topicId))).filter((id) =>
        trackTopicIds.has(id),
      ),
    [state.stats, trackTopicIds],
  );

  const items = useMemo(() => {
    const inTrack = PRACTICE_ITEMS.filter((item) => trackTopicIds.has(item.topicId));
    const filtered =
      topicFilter === 'all'
        ? inTrack
        : topicFilter === 'review'
          ? inTrack.filter((item) => weakTopics.includes(item.topicId))
          : inTrack.filter((item) => item.topicId === topicFilter);
    return orderItems(filtered, topicFilter === 'all' ? weakTopics : []);
  }, [topicFilter, weakTopics, trackTopicIds]);

  const item = items[Math.min(index, Math.max(0, items.length - 1))];

  function resetQuestionState() {
    setDraft('');
    setVerdict('unanswered');
    setAttempts(0);
    setHintShown(false);
    setAnswerShown(false);
    setFeedback(null);
  }

  function changeFilter(value: string) {
    setTopicFilter(value);
    setIndex(0);
    resetQuestionState();
  }

  function submit(raw: string) {
    if (!item || verdict === 'correct') return;
    const text = raw.trim();
    if (text.length === 0) return;

    const result = checkPracticeAnswer(item, text);
    const isRetry = attempts > 0;
    setAttempts((n) => n + 1);
    recordPractice({
      attempted: isRetry ? 0 : 1,
      correct: result.correct ? 1 : 0,
      retries: isRetry ? 1 : 0,
    });

    if (result.correct) {
      setVerdict('correct');
      setFeedback(item.explanation);
    } else {
      setVerdict('wrong');
      setFeedback(
        attempts === 0
          ? 'Not quite. Try the hint before you look at the answer — a nudge sticks better than a reveal.'
          : 'Still not right. Read the hint once more, then take another look at the wording of the question.',
      );
    }
  }

  function useHint() {
    if (hintShown) return;
    setHintShown(true);
    recordPractice({ hints: 1 });
  }

  function next() {
    setIndex((i) => (i + 1) % Math.max(1, items.length));
    resetQuestionState();
  }

  const accuracyPercent =
    state.practice.attempted > 0
      ? Math.round((state.practice.correct / state.practice.attempted) * 100)
      : 0;

  return (
    <Page
      title="Practice"
      description="Short questions and small coding exercises. The hint always comes before the answer."
      actions={<TrackSwitcher onSwitch={() => changeFilter('all')} />}
    >
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card p-5 sm:p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label htmlFor="topic-filter" className="sr-only">
                Filter by topic
              </label>
              <select
                id="topic-filter"
                className="field w-auto min-w-[200px]"
                value={topicFilter}
                onChange={(event) => changeFilter(event.target.value)}
              >
                <option value="all">All topics</option>
                {weakTopics.length > 0 && <option value="review">Needs review ({weakTopics.length})</option>}
                {trackTopics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    Day {topic.day} — {topic.title}
                  </option>
                ))}
              </select>
            </div>
            {items.length > 0 && (
              <p className="text-sm tabular-nums text-ink-600">
                Question {Math.min(index + 1, items.length)} of {items.length}
              </p>
            )}
          </div>

          {!item ? (
            <p className="mt-8 text-sm text-ink-600">
              No questions match this filter yet. Choose another topic, or work through a few lessons first.
            </p>
          ) : (
            <div className="mt-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip bg-ink-100 text-ink-700">{getTopic(item.topicId)?.title}</span>
                <span className="chip bg-ink-100 text-ink-700 capitalize">{item.level}</span>
                <span className="chip bg-ink-100 text-ink-700">
                  {item.kind === 'mcq' ? 'Multiple choice' : item.kind === 'code' ? 'Write code' : 'Short answer'}
                </span>
              </div>

              <h2 className="mt-4 text-lg font-medium leading-relaxed text-ink-900">
                <RichText text={item.prompt} />
              </h2>

              {item.kind === 'mcq' && item.choices ? (
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {item.choices.map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      className="rounded-xl border border-ink-300 bg-white px-3.5 py-3 text-left text-sm text-ink-800 transition-colors hover:border-teal-600 hover:bg-teal-50 disabled:opacity-60"
                      onClick={() => submit(choice.id)}
                      disabled={verdict === 'correct'}
                    >
                      <span className="mr-1.5 font-semibold text-teal-800">{choice.id})</span>
                      {choice.text}
                    </button>
                  ))}
                </div>
              ) : (
                <form
                  className="mt-5"
                  onSubmit={(event) => {
                    event.preventDefault();
                    submit(draft);
                  }}
                >
                  <label htmlFor="practice-answer" className="label">
                    Your answer
                  </label>
                  <textarea
                    id="practice-answer"
                    className={`field min-h-[80px] resize-y ${item.kind === 'code' ? 'font-mono text-[13px]' : ''}`}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder={item.kind === 'code' ? 'Write your code here…' : 'Type your answer…'}
                    disabled={verdict === 'correct'}
                    spellCheck={item.kind !== 'code'}
                  />
                  <button
                    type="submit"
                    className="btn-primary mt-3"
                    disabled={draft.trim().length === 0 || verdict === 'correct'}
                  >
                    Check answer
                  </button>
                </form>
              )}

              {feedback && (
                <div
                  role="status"
                  className={`mt-5 rounded-xl border p-4 text-sm leading-relaxed ${
                    verdict === 'correct'
                      ? 'border-teal-200 bg-teal-50 text-teal-900'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  <p className="flex items-start gap-2">
                    {verdict === 'correct' && <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />}
                    <span>{feedback}</span>
                  </p>
                </div>
              )}

              {hintShown && verdict !== 'correct' && (
                <p className="mt-3 rounded-xl bg-ink-50 p-4 text-sm leading-relaxed text-ink-700">
                  <span className="font-medium">Hint:</span> {item.hint}
                </p>
              )}

              {answerShown && verdict !== 'correct' && (
                <div className="mt-3 rounded-xl border border-ink-200 p-4 text-sm leading-relaxed text-ink-800">
                  <p className="font-medium">Answer</p>
                  <div className="mt-1.5 font-mono text-[13px] whitespace-pre-wrap">{item.answer}</div>
                  <p className="mt-2 text-ink-600">{item.explanation}</p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-ink-200 pt-5">
                <button type="button" className="btn-secondary" onClick={useHint} disabled={hintShown || verdict === 'correct'}>
                  <LightbulbIcon className="h-4 w-4" />
                  {hintShown ? 'Hint shown' : 'Show hint'}
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setAnswerShown(true)}
                  disabled={!hintShown || answerShown || verdict === 'correct'}
                  title={!hintShown ? 'Try the hint first' : undefined}
                >
                  Show answer
                </button>
                <button type="button" className="btn-primary ml-auto" onClick={next}>
                  {verdict === 'correct' ? 'Next question' : 'Skip'}
                </button>
              </div>
            </div>
          )}
        </section>

        <aside className="space-y-5">
          <section className="card p-5">
            <h2 className="text-base font-semibold text-ink-900">Your practice record</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-ink-600">Questions answered</dt>
                <dd className="font-medium tabular-nums text-ink-900">{state.practice.attempted}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-600">Correct</dt>
                <dd className="font-medium tabular-nums text-ink-900">{state.practice.correct}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-600">Retries</dt>
                <dd className="font-medium tabular-nums text-ink-900">{state.practice.retries}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-600">Hints used</dt>
                <dd className="font-medium tabular-nums text-ink-900">{state.practice.hintsUsed}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-ink-200 pt-3">
                <dt className="text-ink-600">Accuracy</dt>
                <dd className="font-semibold tabular-nums text-ink-900">
                  {state.practice.attempted > 0 ? `${accuracyPercent}%` : '—'}
                </dd>
              </div>
            </dl>
          </section>

          <section className="card p-5">
            <div className="flex items-center gap-2">
              <RefreshIcon className="h-5 w-5 text-amber-600" />
              <h2 className="text-base font-semibold text-ink-900">Needs review</h2>
            </div>
            {weakTopics.length === 0 ? (
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                Nothing flagged yet. Topics you get wrong in a lesson show up here so you can drill them.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {weakTopics.map((topicId) => (
                  <li key={topicId}>
                    <button
                      type="button"
                      className="w-full rounded-xl border border-ink-200 px-3 py-2.5 text-left text-sm text-ink-800 hover:border-teal-600 hover:bg-teal-50"
                      onClick={() => changeFilter(topicId)}
                    >
                      {getTopic(topicId)?.title ?? topicId}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </Page>
  );
}

export default PracticePage;
