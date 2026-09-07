import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import type { AiSettings, AppState, ChatMessage, Note, Track } from '../types';
import { clearState, createInitialState, loadState, makeId, saveState } from '../lib/storage';
import { newStat, recordAttempt } from '../lib/spaced-repetition';

/**
 * One reducer holds everything, and every change is written straight back to
 * localStorage. That keeps "what is saved" and "what is on screen" identical.
 */

/** Counters to add to the practice record. Every field is optional. */
export interface PracticeDelta {
  attempted?: number;
  correct?: number;
  retries?: number;
  hints?: number;
}

type Action =
  | { type: 'set-settings'; settings: Partial<AiSettings> }
  | { type: 'set-learner-name'; name: string }
  | { type: 'set-active-track'; track: Track }
  | { type: 'append-messages'; messages: ChatMessage[] }
  | { type: 'reset-transcript' }
  | { type: 'set-current-lesson'; lessonId: string | null }
  | { type: 'record-attempt'; lessonId: string; topicId: string; correct: boolean; retries: number }
  | { type: 'complete-lesson'; lessonId: string }
  | { type: 'record-practice'; delta: PracticeDelta }
  | { type: 'add-note'; note: Omit<Note, 'id' | 'createdAt'> }
  | { type: 'remove-note'; id: string }
  | { type: 'reset-all' };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'set-settings':
      return { ...state, settings: { ...state.settings, ...action.settings } };

    case 'set-learner-name':
      return { ...state, learnerName: action.name };

    case 'set-active-track':
      if (state.activeTrack === action.track) return state;
      // Switching course clears the on-screen conversation but keeps every
      // completed lesson, note and review date in both tracks.
      return { ...state, activeTrack: action.track, transcript: [], currentLessonId: null, streak: 0 };

    case 'append-messages':
      return { ...state, transcript: [...state.transcript, ...action.messages] };

    case 'reset-transcript':
      return { ...state, transcript: [] };

    case 'set-current-lesson':
      return { ...state, currentLessonId: action.lessonId };

    case 'record-attempt': {
      const existing = state.stats[action.lessonId] ?? newStat(action.lessonId, action.topicId);
      const updated = recordAttempt(existing, { correct: action.correct, retries: action.retries });
      return {
        ...state,
        stats: { ...state.stats, [action.lessonId]: updated },
        streak: action.correct ? state.streak + 1 : 0,
      };
    }

    case 'complete-lesson': {
      if (state.completedLessonIds.includes(action.lessonId)) return state;
      return { ...state, completedLessonIds: [...state.completedLessonIds, action.lessonId] };
    }

    case 'record-practice':
      return {
        ...state,
        practice: {
          attempted: state.practice.attempted + (action.delta.attempted ?? 0),
          correct: state.practice.correct + (action.delta.correct ?? 0),
          retries: state.practice.retries + (action.delta.retries ?? 0),
          hintsUsed: state.practice.hintsUsed + (action.delta.hints ?? 0),
        },
      };

    case 'add-note':
      return {
        ...state,
        notes: [{ ...action.note, id: makeId('note'), createdAt: Date.now() }, ...state.notes],
      };

    case 'remove-note':
      return { ...state, notes: state.notes.filter((n) => n.id !== action.id) };

    case 'reset-all': {
      clearState();
      // Keep the AI connection settings — resetting progress should not make
      // you re-type an endpoint and key.
      const fresh = createInitialState();
      return {
        ...fresh,
        settings: state.settings,
        learnerName: state.learnerName,
        activeTrack: state.activeTrack,
      };
    }

    default:
      return state;
  }
}

interface AppStateContextValue {
  state: AppState;
  setSettings: (settings: Partial<AiSettings>) => void;
  setLearnerName: (name: string) => void;
  setActiveTrack: (track: Track) => void;
  appendMessages: (messages: ChatMessage[]) => void;
  resetTranscript: () => void;
  setCurrentLesson: (lessonId: string | null) => void;
  recordAttemptFor: (lessonId: string, topicId: string, correct: boolean, retries: number) => void;
  completeLesson: (lessonId: string) => void;
  recordPractice: (delta: PracticeDelta) => void;
  addNote: (note: Omit<Note, 'id' | 'createdAt'>) => void;
  removeNote: (id: string) => void;
  resetAll: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const value = useMemo<AppStateContextValue>(
    () => ({
      state,
      setSettings: (settings) => dispatch({ type: 'set-settings', settings }),
      setLearnerName: (name) => dispatch({ type: 'set-learner-name', name }),
      setActiveTrack: (track) => dispatch({ type: 'set-active-track', track }),
      appendMessages: (messages) => dispatch({ type: 'append-messages', messages }),
      resetTranscript: () => dispatch({ type: 'reset-transcript' }),
      setCurrentLesson: (lessonId) => dispatch({ type: 'set-current-lesson', lessonId }),
      recordAttemptFor: (lessonId, topicId, correct, retries) =>
        dispatch({ type: 'record-attempt', lessonId, topicId, correct, retries }),
      completeLesson: (lessonId) => dispatch({ type: 'complete-lesson', lessonId }),
      recordPractice: (delta) => dispatch({ type: 'record-practice', delta }),
      addNote: (note) => dispatch({ type: 'add-note', note }),
      removeNote: (id) => dispatch({ type: 'remove-note', id }),
      resetAll: () => dispatch({ type: 'reset-all' }),
    }),
    [state],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const context = useContext(AppStateContext);
  if (!context) throw new Error('useAppState must be used inside <AppStateProvider>');
  return context;
}

/** Convenience hook for the many places that only read state. */
export function useProgress() {
  const { state } = useAppState();
  return useCallback(() => state, [state])();
}
