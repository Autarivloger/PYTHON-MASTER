import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Page } from '../components/Layout';
import ProgressBar from '../components/ProgressBar';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAppState } from '../state/app-state';
import { LESSON_COUNT, getLesson, topicsWithLessons } from '../data/curriculum';
import { getTopic } from '../data/topics';
import { accuracy, formatDue, weakConcepts } from '../lib/spaced-repetition';
import { ArrowRightIcon, CheckIcon } from '../components/Icons';
import type { Level } from '../types';

const LEVEL_LABEL: Record<Level, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

const LEVEL_STYLE: Record<Level, string> = {
  beginner: 'bg-teal-100 text-teal-900',
  intermediate: 'bg-sky-100 text-sky-900',
  advanced: 'bg-violet-100 text-violet-900',
};

export function ProgressPage() {
  const { state, resetAll, removeNote } = useAppState();
  const [resetOpen, setResetOpen] = useState(false);

  const completed = new Set(state.completedLessonIds);
  const roadmap = topicsWithLessons();
  const weak = weakConcepts(state.stats);
  const rate = accuracy(state.stats);
  const answered = Object.values(state.stats).reduce((sum, s) => sum + s.correct + s.wrong, 0);

  return (
    <Page
      title="Progress"
      description="Your roadmap from beginner to advanced, what you have finished, and what is worth another look."
      actions={
        <button type="button" className="btn-danger" onClick={() => setResetOpen(true)}>
          Reset progress
        </button>
      }
    >
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card p-5 sm:p-6 lg:col-span-3">
          <div className="grid gap-6 sm:grid-cols-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Lessons completed</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-ink-900">
                {completed.size}
                <span className="text-base font-normal text-ink-500"> / {LESSON_COUNT}</span>
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Lesson accuracy</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-ink-900">
                {answered > 0 ? `${rate}%` : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Questions answered</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-ink-900">{answered}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">To revisit</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-ink-900">{weak.length}</p>
            </div>
          </div>
          <div className="mt-6">
            <ProgressBar value={completed.size} max={LESSON_COUNT} label="Overall progress" />
          </div>
        </section>

        {/* Roadmap */}
        <section className="card p-5 sm:p-6 lg:col-span-2">
          <h2 className="text-base font-semibold text-ink-900">Learning roadmap</h2>
          <p className="mt-1 text-sm text-ink-600">Beginner to advanced, in the order the tutor teaches it.</p>

          <ol className="mt-5 space-y-5">
            {roadmap.map((topic) => {
              const done = topic.lessons.filter((lesson) => completed.has(lesson.id)).length;
              const allDone = done === topic.lessons.length && topic.lessons.length > 0;
              return (
                <li key={topic.id}>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-ink-900">{topic.title}</h3>
                    <span className={`chip ${LEVEL_STYLE[topic.level]}`}>{LEVEL_LABEL[topic.level]}</span>
                    {allDone && (
                      <span className="chip bg-teal-100 text-teal-900">
                        <CheckIcon className="h-3.5 w-3.5" />
                        Complete
                      </span>
                    )}
                    <span className="ml-auto text-xs tabular-nums text-ink-500">
                      {done}/{topic.lessons.length}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink-600">{topic.summary}</p>
                  <div className="mt-2">
                    <ProgressBar value={done} max={topic.lessons.length} size="sm" />
                  </div>
                  <ul className="mt-3 space-y-1.5">
                    {topic.lessons.map((lesson) => {
                      const isDone = completed.has(lesson.id);
                      return (
                        <li key={lesson.id} className="flex items-start gap-2.5 text-sm">
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${
                              isDone ? 'bg-teal-600 text-white' : 'border border-ink-300 bg-white'
                            }`}
                            aria-hidden="true"
                          >
                            {isDone ? '✓' : ''}
                          </span>
                          <span className={isDone ? 'text-ink-500' : 'text-ink-800'}>{lesson.title}</span>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ol>
        </section>

        <aside className="space-y-5">
          <section className="card p-5">
            <h2 className="text-base font-semibold text-ink-900">Topics to revisit</h2>
            {weak.length === 0 ? (
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                Nothing on the review list. Anything you answer wrongly lands here and comes back on a schedule.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {weak.map((stat) => {
                  const lesson = getLesson(stat.lessonId);
                  if (!lesson) return null;
                  return (
                    <li key={stat.lessonId} className="rounded-xl border border-ink-200 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-ink-900">{lesson.title}</p>
                        <span className="chip shrink-0 bg-ink-100 text-ink-600">{formatDue(stat)}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-500">{getTopic(stat.topicId)?.title}</p>
                      <p className="mt-2 text-xs tabular-nums text-ink-600">
                        {stat.correct} right · {stat.wrong} wrong · strength {stat.strength}/5
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
            <Link
              to="/tutor"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-teal-800 hover:underline"
            >
              Go to the tutor
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </section>

          <section className="card p-5">
            <h2 className="text-base font-semibold text-ink-900">Saved notes</h2>
            {state.notes.length === 0 ? (
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                No notes yet. You can save one from the tutor page while a concept is in front of you.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {state.notes.map((note) => (
                  <li key={note.id} className="rounded-xl border border-ink-200 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-ink-900">{note.title}</p>
                      <button
                        type="button"
                        className="shrink-0 text-xs text-ink-500 hover:text-red-700 hover:underline"
                        onClick={() => removeNote(note.id)}
                      >
                        Delete
                      </button>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-ink-700">{note.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={resetOpen}
        title="Reset all progress?"
        body="This permanently deletes your completed lessons, review schedule, practice record, saved notes and chat history from this browser. Your AI connection settings are kept. This cannot be undone."
        confirmLabel="Yes, reset everything"
        cancelLabel="Keep my progress"
        destructive
        onConfirm={() => {
          resetAll();
          setResetOpen(false);
        }}
        onCancel={() => setResetOpen(false)}
      />
    </Page>
  );
}

export default ProgressPage;
