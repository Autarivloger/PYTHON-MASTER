import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Page } from '../components/Layout';
import RichText from '../components/RichText';
import ConfirmDialog from '../components/ConfirmDialog';
import TrackSwitcher from '../components/TrackSwitcher';
import { useAppState } from '../state/app-state';
import { getTopic, getTrack } from '../data/topics';
import { dayLabel, getLesson } from '../data/curriculum';
import { checkAnswer } from '../lib/answer-check';
import { askTutor, isAiConfigured } from '../lib/ai-client';
import {
  buildFeedback,
  chooseNextStep,
  chooseQuestion,
  formatQuestion,
  greetingText,
  hintMessage,
  message,
  presentLesson,
  transitionMessage,
} from '../lib/tutor-engine';
import type { ChatMessage, Lesson, Question } from '../types';
import { ArrowRightIcon, LightbulbIcon, NoteIcon, RefreshIcon } from '../components/Icons';

interface Session {
  lesson: Lesson;
  question: Question;
  isReview: boolean;
}

const BUBBLE_TONE: Record<string, string> = {
  correct: 'border-teal-200 bg-teal-50',
  retry: 'border-amber-200 bg-amber-50',
  hint: 'border-amber-200 bg-amber-50',
};

function Bubble({ msg }: { msg: ChatMessage }) {
  if (msg.role === 'system') {
    return (
      <div className="animate-fade-up py-1 text-center">
        <span className="inline-block rounded-full bg-ink-100 px-3 py-1 text-xs text-ink-600">{msg.text}</span>
      </div>
    );
  }

  if (msg.role === 'learner') {
    return (
      <div className="flex animate-fade-up justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-teal-700 px-4 py-3 text-sm text-white sm:max-w-[75%]">
          <p className="whitespace-pre-wrap break-words leading-relaxed">{msg.text}</p>
        </div>
      </div>
    );
  }

  const tone = msg.tone ? BUBBLE_TONE[msg.tone] : undefined;
  return (
    <div className="flex animate-fade-up justify-start">
      <div
        className={`max-w-[92%] rounded-2xl rounded-bl-md border px-4 py-3 text-sm text-ink-800 sm:max-w-[85%] ${
          tone ?? 'border-ink-200 bg-white'
        }`}
      >
        <RichText text={msg.text} />
      </div>
    </div>
  );
}

export function TutorPage() {
  const {
    state,
    appendMessages,
    resetTranscript,
    setCurrentLesson,
    recordAttemptFor,
    completeLesson,
    addNote,
  } = useAppState();

  const [session, setSession] = useState<Session | null>(null);
  const [retries, setRetries] = useState(0);
  const [hintsShown, setHintsShown] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [restartOpen, setRestartOpen] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const started = useRef(false);
  const lastTrack = useRef(state.activeTrack);

  const aiOn = isAiConfigured(state.settings);

  /** Present a lesson: set up local session state and post the messages. */
  const beginLesson = useCallback(
    (lesson: Lesson, isReview: boolean, extra: ChatMessage[] = []) => {
      const question = chooseQuestion(lesson, state);
      setSession({ lesson, question, isReview });
      setRetries(0);
      setHintsShown(0);
      setAnswered(false);
      setDraft('');
      setCurrentLesson(lesson.id);
      appendMessages([...extra, ...presentLesson(lesson, question, state, isReview)]);
    },
    [appendMessages, setCurrentLesson, state],
  );

  // Start the conversation once, or silently resume the lesson in progress.
  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const resumeLesson = getLesson(state.currentLessonId);
    const resumable =
      resumeLesson && state.transcript.length > 0 && !state.completedLessonIds.includes(resumeLesson.id);

    if (resumable && resumeLesson) {
      // Re-ask the question so what is on screen always matches the live
      // session, even if the difficulty choice has shifted since last time.
      const question = chooseQuestion(resumeLesson, state);
      setSession({ lesson: resumeLesson, question, isReview: false });
      appendMessages([
        message('system', `Picking up where we left off: ${resumeLesson.title}`, { lessonId: resumeLesson.id }),
        message('tutor', formatQuestion(question), { lessonId: resumeLesson.id }),
      ]);
      return;
    }

    const step = chooseNextStep(state);
    if (!step) return;
    const opener = state.transcript.length === 0 ? [message('tutor', greetingText(state))] : [];
    beginLesson(step.lesson, step.isReview, opener);
    // Intentionally runs once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the newest message in view. On desktop the log is a fixed-height
  // scroller, so 'nearest' scrolls the log; on mobile the card grows and the
  // page is the scroller, so the same call scrolls the window instead.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [state.transcript.length, pending]);

  // Switching course clears the transcript in the reducer; start the new
  // course's first unfinished lesson here.
  useEffect(() => {
    if (lastTrack.current === state.activeTrack) return;
    lastTrack.current = state.activeTrack;
    const step = chooseNextStep(state);
    if (step) beginLesson(step.lesson, step.isReview, [message('tutor', greetingText(state))]);
  }, [state, beginLesson]);

  const topic = useMemo(() => (session ? getTopic(session.lesson.topicId) : undefined), [session]);
  const lessonNotes = useMemo(
    () => state.notes.filter((note) => note.lessonId === session?.lesson.id),
    [state.notes, session],
  );

  /** `raw` is what gets marked; `display` is what appears in the transcript. */
  async function submitAnswer(raw: string, display?: string) {
    if (!session || pending) return;
    const text = raw.trim();
    if (text.length === 0) return;
    const shown = (display ?? text).trim();

    const { lesson, question } = session;
    const result = checkAnswer(question, text);
    const feedback = buildFeedback(lesson, question, result, retries);

    appendMessages([message('learner', shown, { lessonId: lesson.id })]);
    setDraft('');

    if (result.empty) {
      appendMessages(feedback.messages);
      return;
    }

    recordAttemptFor(lesson.id, lesson.topicId, result.correct, retries);

    if (result.correct) {
      completeLesson(lesson.id);
      setAnswered(true);
    } else {
      setRetries((n) => n + 1);
      if (feedback.revealed) {
        // The hints are spent and the answer has been explained, so the concept
        // has been taught. It stays weak in the stats, which is what puts it
        // back in the review queue later.
        completeLesson(lesson.id);
        setAnswered(true);
      }
    }

    if (aiOn) {
      setPending(true);
      setAiNotice(null);
      const reply = await askTutor(state.settings, [...state.transcript, message('learner', shown)], {
        lesson,
        learnerAnswer: undefined,
      });
      setPending(false);

      if (reply.ok) {
        appendMessages([
          message('tutor', reply.text, {
            lessonId: lesson.id,
            tone: result.correct ? 'correct' : 'retry',
          }),
        ]);
        return;
      }
      setAiNotice(`${reply.error} Falling back to the built-in tutor for this answer.`);
    }

    appendMessages(feedback.messages);
  }

  function giveHint() {
    if (!session) return;
    appendMessages([hintMessage(session.lesson, session.question, hintsShown)]);
    setHintsShown((n) => Math.min(n + 1, session.question.hints.length - 1));
    inputRef.current?.focus();
  }

  function revealAnswer() {
    if (!session) return;
    appendMessages([
      message(
        'tutor',
        `**Answer:** ${session.question.answer}\n\nNo harm done — I will bring this concept back later to check it stuck.`,
        { lessonId: session.lesson.id, tone: 'retry' },
      ),
    ]);
    // Count it as taught but leave the weak stats alone, so it returns for review.
    completeLesson(session.lesson.id);
    setAnswered(true);
  }

  function goToNext() {
    const step = chooseNextStep(state);
    if (!step || !session) return;
    const bridge = transitionMessage(session.lesson, state);
    beginLesson(step.lesson, step.isReview, bridge ? [bridge] : []);
  }

  function restart() {
    resetTranscript();
    setCurrentLesson(null);
    const step = chooseNextStep(state);
    setRestartOpen(false);
    if (step) beginLesson(step.lesson, step.isReview, [message('tutor', greetingText(state))]);
  }

  function saveNote() {
    if (!session || noteDraft.trim().length === 0) return;
    addNote({
      lessonId: session.lesson.id,
      topicId: session.lesson.topicId,
      title: session.lesson.title,
      body: noteDraft.trim(),
    });
    setNoteDraft('');
  }

  const question = session?.question;
  const canHint = Boolean(question && hintsShown < question.hints.length && !answered);

  return (
    <Page
      title="Tutor"
      description={
        aiOn
          ? 'Connected to your AI endpoint. The built-in lessons still set the path, so you always have somewhere to go.'
          : 'Demo Tutor Mode — the built-in lessons and feedback. Add an AI endpoint in Settings whenever you like.'
      }
      actions={
        <div className="flex flex-wrap items-center gap-3">
          <TrackSwitcher />
          <button type="button" className="btn-secondary" onClick={() => setRestartOpen(true)}>
            <RefreshIcon className="h-4 w-4" />
            Restart conversation
          </button>
        </div>
      }
    >
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Conversation */}
        <section className="card flex min-h-[65vh] flex-col lg:col-span-2 lg:h-[calc(100dvh-12rem)]">
          <div
            className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-5 sm:px-5"
            role="log"
            aria-live="polite"
            aria-label="Tutoring conversation"
          >
            {state.transcript.map((msg) => (
              <Bubble key={msg.id} msg={msg} />
            ))}

            {pending && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md border border-ink-200 bg-white px-4 py-3 text-sm text-ink-500">
                  Thinking…
                </div>
              </div>
            )}

            {aiNotice && (
              <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
                {aiNotice}
              </p>
            )}

          </div>

          {/* Answer area */}
          <div className="border-t border-ink-200 px-4 py-4 sm:px-5">
            {answered ? (
              <button type="button" className="btn-primary w-full sm:w-auto" onClick={goToNext} autoFocus>
                Continue to the next concept
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            ) : question?.kind === 'mcq' && question.choices ? (
              <div className="space-y-2">
                <p className="text-sm font-medium text-ink-800">Choose your answer</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {question.choices.map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      className="rounded-xl border border-ink-300 bg-white px-3.5 py-3 text-left text-sm text-ink-800 transition-colors hover:border-teal-600 hover:bg-teal-50 disabled:opacity-50"
                      onClick={() => void submitAnswer(choice.id, `${choice.id}) ${choice.text}`)}
                      disabled={pending}
                    >
                      <span className="mr-1.5 font-semibold text-teal-800">{choice.id})</span>
                      {choice.text}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void submitAnswer(draft);
                }}
              >
                <label htmlFor="answer" className="label">
                  Your answer
                </label>
                <textarea
                  id="answer"
                  ref={inputRef}
                  className={`field min-h-[84px] resize-y ${question?.kind === 'code' ? 'font-mono text-[13px]' : ''}`}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                      event.preventDefault();
                      void submitAnswer(draft);
                    }
                  }}
                  placeholder={
                    question?.kind === 'code' ? 'Write your code here…' : 'Answer in your own words…'
                  }
                  disabled={pending}
                  spellCheck={question?.kind !== 'code'}
                />
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button type="submit" className="btn-primary" disabled={pending || draft.trim().length === 0}>
                    Send answer
                  </button>
                  <button type="button" className="btn-secondary" onClick={giveHint} disabled={!canHint || pending}>
                    <LightbulbIcon className="h-4 w-4" />
                    Hint
                  </button>
                  {retries >= 2 && (
                    <button type="button" className="btn-ghost text-sm" onClick={revealAnswer}>
                      I am stuck — show the answer
                    </button>
                  )}
                  <span className="ml-auto hidden text-xs text-ink-500 sm:block">Ctrl + Enter to send</span>
                </div>
              </form>
            )}
          </div>
        </section>

        {/* Side panel */}
        <aside className="space-y-5">
          <section className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
              {session ? `Day ${dayLabel(session.lesson.id)}` : 'Current concept'}
            </p>
            <h2 className="mt-1.5 text-lg font-semibold text-ink-900">{session?.lesson.title ?? '—'}</h2>
            {topic && topic.title !== session?.lesson.title && (
              <p className="mt-0.5 text-sm text-ink-600">{topic.title}</p>
            )}
            {session && (
              <>
                <p className="mt-3 rounded-xl bg-ink-50 p-3 text-sm leading-relaxed text-ink-700">
                  {session.lesson.keyIdea}
                </p>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-ink-500">Difficulty</dt>
                    <dd className="mt-0.5 font-medium text-ink-800">{session.lesson.difficulty} / 5</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-500">Streak</dt>
                    <dd className="mt-0.5 font-medium text-ink-800">{state.streak} correct</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-500">Tries on this one</dt>
                    <dd className="mt-0.5 font-medium text-ink-800">{retries}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-500">Mode</dt>
                    <dd className="mt-0.5 font-medium text-ink-800">{aiOn ? 'AI tutor' : 'Demo tutor'}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs text-ink-500">Course</dt>
                    <dd className="mt-0.5 font-medium text-ink-800">{getTrack(state.activeTrack)?.title}</dd>
                  </div>
                </dl>
              </>
            )}
          </section>

          <section className="card p-5">
            <div className="flex items-center gap-2">
              <NoteIcon className="h-5 w-5 text-ink-500" />
              <h2 className="text-base font-semibold text-ink-900">Notes</h2>
            </div>
            <p className="mt-1 text-sm text-ink-600">Saved on this computer, kept with the lesson.</p>
            <textarea
              className="field mt-3 min-h-[80px] resize-y"
              value={noteDraft}
              onChange={(event) => setNoteDraft(event.target.value)}
              placeholder="Something you want to remember about this concept…"
              aria-label="New note"
            />
            <button
              type="button"
              className="btn-secondary mt-2 w-full"
              onClick={saveNote}
              disabled={noteDraft.trim().length === 0 || !session}
            >
              Save note
            </button>

            {lessonNotes.length > 0 && (
              <ul className="mt-4 space-y-2">
                {lessonNotes.map((note) => (
                  <li key={note.id} className="rounded-xl border border-ink-200 p-3 text-sm text-ink-700">
                    <p className="whitespace-pre-wrap leading-relaxed">{note.body}</p>
                    <p className="mt-1.5 text-xs text-ink-500">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={restartOpen}
        title="Restart the conversation?"
        body="This clears the chat history on screen. Your completed lessons, notes and review schedule are all kept."
        confirmLabel="Restart chat"
        onConfirm={restart}
        onCancel={() => setRestartOpen(false)}
      />
    </Page>
  );
}

export default TutorPage;
