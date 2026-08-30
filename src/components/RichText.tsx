import { Fragment, type ReactNode } from 'react';

/**
 * A tiny renderer for the small slice of Markdown the tutor uses: fenced code
 * blocks, **bold**, _italic_ and `inline code`. Everything is rendered as
 * React elements, so nothing is ever injected as raw HTML.
 */

type Block = { kind: 'text'; content: string } | { kind: 'code'; content: string; lang?: string };

function splitBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  const fence = /```(\w+)?\n([\s\S]*?)```/g;
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = fence.exec(text)) !== null) {
    if (match.index > cursor) {
      blocks.push({ kind: 'text', content: text.slice(cursor, match.index) });
    }
    blocks.push({ kind: 'code', content: match[2].replace(/\n$/, ''), lang: match[1] });
    cursor = match.index + match[0].length;
  }

  if (cursor < text.length) {
    blocks.push({ kind: 'text', content: text.slice(cursor) });
  }
  return blocks;
}

/** Handles **bold**, _italic_ and `code` inside one line of text. */
function renderInline(line: string, keyPrefix: string): ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_)/g;
  const parts = line.split(pattern).filter((part) => part !== '');

  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={key} className="font-semibold text-ink-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={key} className="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-[0.9em] text-ink-800">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('_') && part.endsWith('_')) {
      return (
        <em key={key} className="text-ink-600">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

export function RichText({ text, className = '' }: { text: string; className?: string }) {
  const blocks = splitBlocks(text);

  return (
    <div className={`prose-code space-y-3 ${className}`}>
      {blocks.map((block, blockIndex) => {
        if (block.kind === 'code') {
          return (
            <pre key={`b-${blockIndex}`} tabIndex={0} aria-label="Code example">
              <code>{block.content}</code>
            </pre>
          );
        }

        const paragraphs = block.content.split(/\n{2,}/).filter((p) => p.trim() !== '');
        return paragraphs.map((paragraph, pIndex) => (
          <p key={`b-${blockIndex}-p-${pIndex}`} className="leading-relaxed">
            {paragraph.split('\n').map((line, lIndex, all) => (
              <Fragment key={`l-${lIndex}`}>
                {renderInline(line, `${blockIndex}-${pIndex}-${lIndex}`)}
                {lIndex < all.length - 1 ? <br /> : null}
              </Fragment>
            ))}
          </p>
        ));
      })}
    </div>
  );
}

export default RichText;
