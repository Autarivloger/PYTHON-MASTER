import { Link } from 'react-router-dom';
import { Page } from '../components/Layout';
import ProgressBar from '../components/ProgressBar';
import TrackSwitcher from '../components/TrackSwitcher';
import { useAppState } from '../state/app-state';
import { dayLabel, getLesson, lessonsForTrack, trackLessonCount } from '../data/curriculum';
import { TRACKS, getTopic, getTrack, topicsForTrack } from '../data/topics';
import { accuracy, formatDue, isDue, weakConcepts } from '../lib/spaced-repetition';
import { chooseNextStep } from '../lib/tutor-engine';
import { POLICY_RULES } from '../lib/policy';
import { ArrowRightIcon, CheckIcon, LightbulbIcon } from '../components/Icons';

function levelForProgress(completed: number, total: number): string {
  const share = total === 0 ? 0 : completed / total;
  if (share >= 0.85) return 'Advanced';
  if (share >= 0.5) return 'Intermediate';
  if (share >= 0.2) return 'Early intermediate';
  return 'Beginner';
}

export function HomePage() {
  const { state } = useAppState();
  const track = state.activeTrack;
  const trackInfo = getTrack(track);
  const completedIds = new Set(state.completedLessonIds);

  const trackLessons = lessonsForTrack(track);
  const total = trackLessonCount(track);
  const completed = trackLessons.filter((l) => completedIds.has(l.id)).length;

  const step = chooseNextStep(state);
  const trackStats = Object.fromEntries(
    Object.entries(state.stats).filter(([, stat]) => getTopic(stat.topicId)?.track === track),
  );
  const weak = weakConcepts(trackStats).slice(0, 5);
  const rate = accuracy(trackStats);
  const started = state.completedLessonIds.length > 0 || state.transcript.length > 0;
  const greeting = state.learnerName ? `Welcome back, ${state.learnerName}` : 'Welcome back';

  const days = topicsForTrack(track);
  const currentDay = step ? getTopic(step.lesson.topicId)?.day : undefined;

  return (
    <Page
      title={started ? greeting : 'Welcome to My Python Tutor'}
      description="One concept at a time, at your own pace. Nothing is compressed to fit a day, and nothing leaves your computer."
      actions={<TrackSwitcher />}
    >
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Progress card */}
        <section className="card p-5 sm:p-6 lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">
            {trackInfo?.title}
          </p>
          <p className="mt-1 text-sm text-ink-600">{trackInfo?.description}</p>

          <div className="mt-5 flex flex-wrap items-start justify-between gap-4 border-t border-ink-200 pt-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Current level</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">
                {levelForProgress(completed, total)}
              </p>
              <p className="mt-1 text-sm text-ink-600">Goal: {trackInfo?.goal ?? state.goal}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Accuracy</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-ink-900">
                {rate > 0 ? `${rate}%` : '—'}
              </p>
              <p className="mt-1 text-sm text-ink-600">across all answers</p>
            </div>
          </div>

          <div className="mt-6">
            <ProgressBar
              value={completed}
              max={total}
              label="Lessons completed"
              caption={`${completed} of ${total}`}
            />
          </div>

          <div className="mt-6 rounded-xl border border-ink-200 bg-ink-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
              {started ? 'Up next' : 'Starting point'}
            </p>
            {step ? (
              <>
                <p className="mt-1.5 text-base font-medium text-ink-900">
                  Day {dayLabel(step.lesson.id)} — {step.lesson.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink-600">
                  {step.isReview
                    ? 'A concept you found tricky, coming back around for review.'
                    : step.lesson.keyIdea}
                </p>
              </>
            ) : (
              <p className="mt-1.5 text-base font-medium text-ink-900">All caught up</p>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/tutor" className="btn-primary">
              {started ? 'Continue learning' : 'Start learning'}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link to="/practice" className="btn-secondary">
              Practice questions
            </Link>
          </div>
        </section>

        {/* Weak concepts */}
        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <LightbulbIcon className="h-5 w-5 text-amber-600" />
            <h2 className="text-base font-semibold text-ink-900">Concepts to review</h2>
          </div>

          {weak.length === 0 ? (
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              {completed === 0
                ? 'Nothing here yet. Anything you get wrong in a lesson shows up here, and the tutor brings it back later.'
                : 'Nothing needs review right now. Keep going and this list will look after itself.'}
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {weak.map((stat) => {
                const lesson = getLesson(stat.lessonId);
                const topic = getTopic(stat.topicId);
                if (!lesson) return null;
                const due = isDue(stat);
                return (
                  <li key={stat.lessonId} className="rounded-xl border border-ink-200 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-snug text-ink-900">
                          Day {dayLabel(lesson.id)} — {lesson.title}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-500">{topic?.title}</p>
                      </div>
                      <span
                        className={`chip shrink-0 ${due ? 'bg-amber-100 text-amber-900' : 'bg-ink-100 text-ink-600'}`}
                      >
                        {formatDue(stat)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-ink-600">{lesson.keyIdea}</p>
                  </li>
                );
              })}
            </ul>
          )}

          <Link
            to="/progress"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-teal-800 hover:underline"
          >
            See the full roadmap
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </section>

        {/* How the tutor works */}
        <section className="card p-5 sm:p-6 lg:col-span-2">
          <h2 className="text-base font-semibold text-ink-900">How your tutor works</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {POLICY_RULES.map((rule) => (
              <li key={rule} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-700">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                {rule}
              </li>
            ))}
          </ul>

          <div className="mt-5 grid gap-3 border-t border-ink-200 pt-5 sm:grid-cols-2">
            {TRACKS.map((t) => {
              const lessons = lessonsForTrack(t.id);
              const done = lessons.filter((l) => completedIds.has(l.id)).length;
              return (
                <div key={t.id} className="rounded-xl border border-ink-200 p-3.5">
                  <p className="text-sm font-medium text-ink-900">{t.title}</p>
                  <p className="mt-0.5 text-xs text-ink-500">{t.tagline}</p>
                  <p className="mt-2 text-xs tabular-nums text-ink-600">
                    {done} of {lessons.length} lessons · {topicsForTrack(t.id).length} days
                  </p>
                  <div className="mt-2">
                    <ProgressBar value={done} max={lessons.length} size="sm" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Day list */}
        <section className="card p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink-900">The days ahead</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-600">
            A day is a theme, not a deadline. Spend a week on one if it deserves a week.
          </p>
          <ol className="mt-3 space-y-1.5">
            {days.map((topic) => {
              const lessons = trackLessons.filter((l) => l.topicId === topic.id);
              const done = lessons.length > 0 && lessons.every((l) => completedIds.has(l.id));
              const isCurrent = topic.day === currentDay;
              return (
                <li key={topic.id} className="flex items-start gap-2.5 text-sm">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-medium ${
                      done
                        ? 'bg-teal-600 text-white'
                        : isCurrent
                          ? 'bg-amber-200 text-amber-900'
                          : 'bg-ink-200 text-ink-600'
                    }`}
                    aria-hidden="true"
                  >
                    {done ? '✓' : topic.day}
                  </span>
                  <span className={done ? 'text-ink-500' : 'text-ink-800'}>
                    {topic.title}
                    <span className="text-ink-400"> · {lessons.length}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </Page>
  );
}

export default HomePage;
