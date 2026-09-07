import { TRACKS } from '../data/topics';
import { useAppState } from '../state/app-state';
import type { Track } from '../types';

/**
 * Switches which course the tutor is teaching. Progress in both courses is
 * kept — switching only changes what comes next.
 */
export function TrackSwitcher({ onSwitch }: { onSwitch?: (track: Track) => void }) {
  const { state, setActiveTrack } = useAppState();

  return (
    <div
      role="tablist"
      aria-label="Course"
      className="inline-flex rounded-xl border border-ink-300 bg-white p-1"
    >
      {TRACKS.map((track) => {
        const active = state.activeTrack === track.id;
        return (
          <button
            key={track.id}
            role="tab"
            aria-selected={active}
            type="button"
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              active ? 'bg-teal-700 text-white' : 'text-ink-700 hover:bg-ink-100'
            }`}
            onClick={() => {
              setActiveTrack(track.id);
              onSwitch?.(track.id);
            }}
          >
            {track.title}
          </button>
        );
      })}
    </div>
  );
}

export default TrackSwitcher;
