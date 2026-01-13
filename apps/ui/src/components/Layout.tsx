import type { ReactNode } from 'react';

interface LayoutProps {
  profileName?: string;
  nameSlot?: ReactNode;
  children: ReactNode;
}

export default function Layout({ profileName, nameSlot, children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-night-950 via-night-900 to-night-800 text-haze-200">
      <div className="mx-auto max-w-5xl px-6 pb-16 pt-10">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 64 64"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <circle cx="22" cy="22" r="6" fill="currentColor" />
                  <circle cx="42" cy="22" r="6" fill="currentColor" />
                  <circle cx="22" cy="42" r="6" fill="currentColor" />
                  <circle cx="42" cy="42" r="6" fill="currentColor" />
                </svg>
              </span>
              <h1 className="text-3xl font-semibold tracking-tight text-white">Station</h1>
              <span className="rounded-full border border-white/15 bg-white/5 px-2 py-1 text-xs uppercase tracking-wide text-haze-200">
                Local only
              </span>
            </div>
            {nameSlot ? (
              <div className="mt-2">{nameSlot}</div>
            ) : (
              <p className="mt-2 text-sm text-haze-400">
                {profileName ? `Profile: ${profileName}` : 'Waiting for a profile'}
              </p>
            )}
          </div>
        </header>
        <main className="mt-10 space-y-8">{children}</main>
      </div>
    </div>
  );
}
