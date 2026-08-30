import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useAppState } from '../state/app-state';
import { isAiConfigured } from '../lib/ai-client';
import SettingsPanel from './SettingsPanel';
import { ChartIcon, ChatIcon, HomeIcon, PracticeIcon, SettingsIcon } from './Icons';

const NAV = [
  { to: '/', label: 'Home', Icon: HomeIcon, end: true },
  { to: '/tutor', label: 'Tutor', Icon: ChatIcon, end: false },
  { to: '/practice', label: 'Practice', Icon: PracticeIcon, end: false },
  { to: '/progress', label: 'Progress', Icon: ChartIcon, end: false },
];

function navClass({ isActive }: { isActive: boolean }): string {
  return [
    'flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-teal-50 text-teal-900' : 'text-ink-700 hover:bg-ink-100',
  ].join(' ');
}

function mobileNavClass({ isActive }: { isActive: boolean }): string {
  return [
    'flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors',
    isActive ? 'text-teal-800' : 'text-ink-600',
  ].join(' ');
}

export function Layout({ children }: { children: ReactNode }) {
  const { state } = useAppState();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const aiOn = isAiConfigured(state.settings);

  return (
    <div className="min-h-dvh bg-ink-50">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Skip to content
      </a>

      <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col lg:flex-row">
        {/* Sidebar (desktop) / top bar (mobile) */}
        <header className="lg:w-64 lg:shrink-0 lg:border-r lg:border-ink-200 lg:bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-ink-200 bg-white px-4 py-3.5 lg:border-b-0 lg:px-5 lg:py-6">
            <div className="min-w-0">
              <p className="truncate text-base font-semibold tracking-tight text-ink-900">My Python Tutor</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-500">
                <span
                  className={`inline-block h-1.5 w-1.5 rounded-full ${aiOn ? 'bg-teal-600' : 'bg-ink-400'}`}
                  aria-hidden="true"
                />
                {aiOn ? 'AI tutor connected' : 'Demo Tutor Mode'}
              </p>
            </div>
            <button
              type="button"
              className="btn-ghost shrink-0 px-2"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
            >
              <SettingsIcon />
            </button>
          </div>

          <nav aria-label="Main" className="hidden lg:block lg:px-3 lg:py-4">
            <ul className="space-y-1">
              {NAV.map(({ to, label, Icon, end }) => (
                <li key={to}>
                  <NavLink to={to} end={end} className={navClass}>
                    <Icon className="h-[18px] w-[18px]" />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-xl bg-ink-50 p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Private by design</p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-600">
                Everything you do here is stored in this browser on this computer. No account, no server, no
                tracking.
              </p>
            </div>
          </nav>
        </header>

        <main id="main" className="flex-1 pb-20 lg:pb-0">
          {children}
        </main>
      </div>

      {/* Bottom nav (mobile) */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 flex border-t border-ink-200 bg-white/95 backdrop-blur lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {NAV.map(({ to, label, Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={mobileNavClass}>
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

/** Standard page shell: title, optional description, and the page body. */
export function Page({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">{title}</h1>
          {description && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-600">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </div>
  );
}

export default Layout;
