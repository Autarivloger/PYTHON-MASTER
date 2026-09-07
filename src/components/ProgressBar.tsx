interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  /** Shown to the right of the bar, e.g. "6 of 34". */
  caption?: string;
  size?: 'sm' | 'md';
}

export function ProgressBar({ value, max, label, caption, size = 'md' }: ProgressBarProps) {
  const safeMax = Math.max(1, max);
  const percent = Math.min(100, Math.round((value / safeMax) * 100));

  return (
    <div>
      {(label || caption) && (
        <div className="mb-2 flex items-baseline justify-between gap-3">
          {label && <span className="text-sm font-medium text-ink-800">{label}</span>}
          {caption && <span className="text-sm tabular-nums text-ink-600">{caption}</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progress'}
        className={`w-full overflow-hidden rounded-full bg-ink-200 ${size === 'sm' ? 'h-1.5' : 'h-2.5'}`}
      >
        <div
          className="h-full rounded-full bg-teal-600 transition-[width] duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default ProgressBar;
