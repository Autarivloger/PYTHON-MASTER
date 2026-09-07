import { useEffect, useRef, useState } from 'react';
import { useAppState } from '../state/app-state';
import { testConnection } from '../lib/ai-client';
import { DEFAULT_SETTINGS } from '../lib/storage';
import { TEACHING_POLICY } from '../lib/policy';
import { CloseIcon } from './Icons';
import type { AiSettings } from '../types';

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

type TestState = { status: 'idle' | 'testing' | 'ok' | 'error'; message: string };

/**
 * The settings drawer. Nothing here is required — the app teaches perfectly
 * well in Demo Tutor Mode. Anything typed here is saved to localStorage on
 * this machine only.
 */
export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const { state, setSettings, setLearnerName } = useAppState();
  const [draft, setDraft] = useState<AiSettings>(state.settings);
  const [name, setName] = useState(state.learnerName);
  const [showKey, setShowKey] = useState(false);
  const [test, setTest] = useState<TestState>({ status: 'idle', message: '' });
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      setDraft(state.settings);
      setName(state.learnerName);
      setTest({ status: 'idle', message: '' });
      closeRef.current?.focus();
    }
  }, [open, state.settings, state.learnerName]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function update(patch: Partial<AiSettings>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function save() {
    setSettings(draft);
    setLearnerName(name.trim());
    onClose();
  }

  async function runTest() {
    setTest({ status: 'testing', message: 'Contacting the endpoint…' });
    const result = await testConnection({ ...draft, enabled: true });
    setTest(
      result.ok
        ? { status: 'ok', message: `Connected. The model replied: "${result.text.slice(0, 80)}"` }
        : { status: 'error', message: result.error ?? 'Unknown error.' },
    );
  }

  const connected = draft.endpoint.trim().length > 0 && draft.enabled;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-ink-950/40"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="flex h-full w-full max-w-lg flex-col bg-white shadow-xl"
      >
        <header className="flex items-center justify-between border-b border-ink-200 px-5 py-4">
          <h2 id="settings-title" className="text-lg font-semibold text-ink-900">
            Settings
          </h2>
          <button ref={closeRef} type="button" className="btn-ghost -mr-2 px-2" onClick={onClose} aria-label="Close settings">
            <CloseIcon />
          </button>
        </header>

        <div className="flex-1 space-y-8 overflow-y-auto px-5 py-6">
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-500">You</h3>
            <div className="mt-3">
              <label className="label" htmlFor="learner-name">
                Your name (optional)
              </label>
              <input
                id="learner-name"
                className="field"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Used only in the welcome message"
                autoComplete="off"
              />
            </div>
          </section>

          <section>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-500">AI connection</h3>
                <p className="mt-1 text-sm text-ink-600">
                  Optional. Leave this empty to keep using the built-in Demo Tutor.
                </p>
              </div>
              <span
                className={`chip shrink-0 ${connected ? 'bg-teal-100 text-teal-800' : 'bg-ink-100 text-ink-700'}`}
              >
                {connected ? 'AI mode' : 'Demo mode'}
              </span>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="label" htmlFor="ai-endpoint">
                  API endpoint URL
                </label>
                <input
                  id="ai-endpoint"
                  className="field font-mono text-[13px]"
                  value={draft.endpoint}
                  onChange={(event) => update({ endpoint: event.target.value })}
                  placeholder="http://localhost:11434/v1/chat/completions"
                  autoComplete="off"
                  spellCheck={false}
                />
                <p className="mt-1.5 text-xs text-ink-500">
                  Any chat-completions compatible URL. A local model server needs no key at all.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="ai-format">
                    Request format
                  </label>
                  <select
                    id="ai-format"
                    className="field"
                    value={draft.format}
                    onChange={(event) => update({ format: event.target.value as AiSettings['format'] })}
                  >
                    <option value="openai">OpenAI-compatible</option>
                    <option value="anthropic">Anthropic messages</option>
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="ai-auth">
                    Send the key as
                  </label>
                  <select
                    id="ai-auth"
                    className="field"
                    value={draft.authStyle}
                    onChange={(event) => update({ authStyle: event.target.value as AiSettings['authStyle'] })}
                  >
                    <option value="bearer">Authorization: Bearer</option>
                    <option value="x-api-key">x-api-key header</option>
                    <option value="none">No key needed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label" htmlFor="ai-model">
                  Model name
                </label>
                <input
                  id="ai-model"
                  className="field font-mono text-[13px]"
                  value={draft.model}
                  onChange={(event) => update({ model: event.target.value })}
                  placeholder="llama3.1 / gpt-4o-mini / claude-sonnet-4-5"
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>

              <div>
                <label className="label" htmlFor="ai-key">
                  API key
                </label>
                <div className="flex gap-2">
                  <input
                    id="ai-key"
                    className="field font-mono text-[13px]"
                    type={showKey ? 'text' : 'password'}
                    value={draft.apiKey}
                    onChange={(event) => update({ apiKey: event.target.value })}
                    placeholder="Leave empty for a local model"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <button type="button" className="btn-secondary shrink-0" onClick={() => setShowKey((v) => !v)}>
                    {showKey ? 'Hide' : 'Show'}
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-ink-500">
                  Stored in this browser&apos;s localStorage on this computer. It is never committed to the project
                  and is only ever sent to the endpoint you typed above.
                </p>
              </div>

              <label className="flex items-start gap-3 rounded-xl bg-ink-50 p-3">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-ink-300 text-teal-700 focus:ring-teal-600"
                  checked={draft.enabled}
                  onChange={(event) => update({ enabled: event.target.checked })}
                />
                <span className="text-sm text-ink-700">
                  Use this connection for tutoring.
                  <span className="block text-xs text-ink-500">
                    If a request fails, the tutor quietly falls back to the built-in lessons.
                  </span>
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={runTest}
                  disabled={draft.endpoint.trim().length === 0 || test.status === 'testing'}
                >
                  {test.status === 'testing' ? 'Testing…' : 'Test connection'}
                </button>
                {test.status !== 'idle' && test.status !== 'testing' && (
                  <span
                    role="status"
                    className={`text-sm ${test.status === 'ok' ? 'text-teal-800' : 'text-red-800'}`}
                  >
                    {test.message}
                  </span>
                )}
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-500">Teaching policy</h3>
            <p className="mt-1 text-sm text-ink-600">
              Sent as the system prompt when an AI connection is used. The Demo Tutor follows these same rules.
            </p>
            <textarea
              className="field mt-3 min-h-[160px] leading-relaxed"
              value={draft.systemPrompt}
              onChange={(event) => update({ systemPrompt: event.target.value })}
              aria-label="Teaching policy"
            />
            <button
              type="button"
              className="btn-ghost mt-2 px-0 text-sm text-teal-800 hover:bg-transparent hover:underline"
              onClick={() => update({ systemPrompt: TEACHING_POLICY })}
            >
              Restore the default policy
            </button>
          </section>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-ink-200 px-5 py-4">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setDraft({ ...DEFAULT_SETTINGS, systemPrompt: draft.systemPrompt })}
          >
            Clear connection
          </button>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn-primary" onClick={save}>
              Save settings
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}

export default SettingsPanel;
