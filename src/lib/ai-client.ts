import type { AiSettings, ChatMessage, Lesson } from '../types';

/**
 * Optional connection to an AI model.
 *
 * The app works fully without this. When you fill in an endpoint in Settings,
 * the tutor sends the conversation there and uses the reply instead of the
 * built-in feedback. The key is read from localStorage on your machine — it is
 * never written into the source, never committed, and never sent anywhere
 * except the endpoint you typed in yourself.
 */

export interface AiResult {
  ok: boolean;
  text: string;
  error?: string;
}

export function isAiConfigured(settings: AiSettings): boolean {
  return settings.enabled && settings.endpoint.trim().length > 0;
}

interface WireMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/** Map our transcript roles onto the roles chat APIs expect. */
function toWireMessages(transcript: ChatMessage[], limit = 20): WireMessage[] {
  return transcript
    .filter((m) => m.role !== 'system')
    .slice(-limit)
    .map((m) => ({
      role: m.role === 'tutor' ? ('assistant' as const) : ('user' as const),
      content: m.text,
    }));
}

function buildHeaders(settings: AiSettings): HeadersInit {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const key = settings.apiKey.trim();
  if (key.length === 0 || settings.authStyle === 'none') return headers;
  if (settings.authStyle === 'x-api-key') {
    headers['x-api-key'] = key;
    headers['anthropic-version'] = '2023-06-01';
  } else {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

function buildBody(settings: AiSettings, system: string, messages: WireMessage[]): string {
  if (settings.format === 'anthropic') {
    return JSON.stringify({
      model: settings.model || 'claude-sonnet-4-5',
      max_tokens: 1024,
      system,
      messages,
    });
  }
  return JSON.stringify({
    model: settings.model || 'gpt-4o-mini',
    messages: [{ role: 'system' as const, content: system }, ...messages],
    temperature: 0.4,
  });
}

function readReply(settings: AiSettings, data: unknown): string {
  const payload = data as Record<string, unknown>;
  if (settings.format === 'anthropic') {
    const content = payload?.content;
    if (Array.isArray(content)) {
      return content
        .map((part) => (typeof part === 'object' && part && 'text' in part ? String((part as { text: unknown }).text) : ''))
        .join('')
        .trim();
    }
    return '';
  }
  const choices = payload?.choices;
  if (Array.isArray(choices) && choices.length > 0) {
    const first = choices[0] as { message?: { content?: unknown }; text?: unknown };
    if (first.message && typeof first.message.content === 'string') return first.message.content.trim();
    if (typeof first.text === 'string') return first.text.trim();
  }
  return '';
}

/**
 * Ask the configured model for the next tutor turn. Any failure returns
 * `ok: false` so the caller can fall back to the Demo Tutor rather than
 * leaving the learner stuck.
 */
export async function askTutor(
  settings: AiSettings,
  transcript: ChatMessage[],
  context: { lesson?: Lesson; learnerAnswer?: string },
): Promise<AiResult> {
  if (!isAiConfigured(settings)) {
    return { ok: false, text: '', error: 'No AI endpoint configured.' };
  }

  const lessonContext = context.lesson
    ? `\n\nCurrent concept: ${context.lesson.title}. Key idea: ${context.lesson.keyIdea}. Stay on this one concept until the learner answers the question correctly.`
    : '';

  const system = `${settings.systemPrompt}${lessonContext}`;
  const messages = toWireMessages(transcript);
  if (context.learnerAnswer) {
    messages.push({ role: 'user', content: context.learnerAnswer });
  }

  try {
    const response = await fetch(settings.endpoint.trim(), {
      method: 'POST',
      headers: buildHeaders(settings),
      body: buildBody(settings, system, messages),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      return {
        ok: false,
        text: '',
        error: `Endpoint returned ${response.status}. ${detail.slice(0, 200)}`,
      };
    }

    const data: unknown = await response.json();
    const text = readReply(settings, data);
    if (!text) return { ok: false, text: '', error: 'The endpoint replied, but the response had no text in it.' };
    return { ok: true, text };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { ok: false, text: '', error: `Could not reach the endpoint: ${detail}` };
  }
}

/** A one-shot request used by the "Test connection" button in Settings. */
export async function testConnection(settings: AiSettings): Promise<AiResult> {
  return askTutor(settings, [
    { id: 'test', role: 'learner', text: 'Reply with the single word: connected', createdAt: Date.now() },
  ], {});
}
