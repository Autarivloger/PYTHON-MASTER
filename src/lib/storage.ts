import type { AppState, AiSettings } from '../types';
import { TEACHING_POLICY } from './policy';

/**
 * localStorage persistence. Everything the app knows lives in one key on this
 * machine — no server, no account, no network.
 */

export const STORAGE_KEY = 'my-python-tutor:v1';
export const STATE_VERSION = 1;

export const DEFAULT_SETTINGS: AiSettings = {
  endpoint: '',
  apiKey: '',
  model: '',
  authStyle: 'bearer',
  format: 'openai',
  systemPrompt: TEACHING_POLICY,
  enabled: false,
};

export function createInitialState(now = Date.now()): AppState {
  return {
    version: STATE_VERSION,
    createdAt: now,
    learnerName: '',
    goal: 'Master Python',
    activeTrack: 'python',
    currentLessonId: null,
    completedLessonIds: [],
    stats: {},
    practice: { attempted: 0, correct: 0, retries: 0, hintsUsed: 0 },
    notes: [],
    transcript: [],
    streak: 0,
    settings: { ...DEFAULT_SETTINGS },
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Merge whatever is on disk over a fresh default state, so a state saved by an
 * older version of the app (or a partially hand-edited one) still loads.
 */
export function loadState(): AppState {
  const base = createInitialState();
  if (typeof window === 'undefined') return base;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;

    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) return base;

    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(isPlainObject(parsed.settings) ? parsed.settings : {}) },
      practice: { ...base.practice, ...(isPlainObject(parsed.practice) ? parsed.practice : {}) },
      stats: isPlainObject(parsed.stats) ? (parsed.stats as AppState['stats']) : base.stats,
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? (parsed.completedLessonIds as string[])
        : base.completedLessonIds,
      notes: Array.isArray(parsed.notes) ? (parsed.notes as AppState['notes']) : base.notes,
      transcript: Array.isArray(parsed.transcript) ? (parsed.transcript as AppState['transcript']) : base.transcript,
      version: STATE_VERSION,
    };
  } catch {
    // Corrupt or unreadable storage should never block the app from opening.
    return base;
  }
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private-browsing modes and full quotas both throw here. Losing the save
    // is bad but crashing the lesson you are in the middle of is worse.
  }
}

export function clearState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* nothing useful to do */
  }
}

/** A stable-enough id for messages and notes without pulling in a dependency. */
export function makeId(prefix = 'id'): string {
  const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (cryptoObj && 'randomUUID' in cryptoObj) {
    return `${prefix}-${cryptoObj.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
