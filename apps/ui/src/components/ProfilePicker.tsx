import { useState } from 'react';

interface ProfilePickerProps {
  path?: string;
  error?: string | null;
  onChange: (path: string) => void;
}

export default function ProfilePicker({ path, error, onChange }: ProfilePickerProps) {
  const [nextPath, setNextPath] = useState('');

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-glow">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-haze-400">Profile path</p>
          <p className="mt-1 font-mono text-sm text-white">
            {path ?? 'No profile loaded'}
          </p>
        </div>
        <div className="flex w-full gap-3 md:w-auto">
          <input
            value={nextPath}
            onChange={(event) => setNextPath(event.target.value)}
            placeholder="/absolute/path/to/station.json"
            className="w-full rounded-full border border-white/10 bg-night-900 px-4 py-2 text-sm text-white placeholder:text-haze-400 focus:outline-none focus:ring-2 focus:ring-white/20 md:w-72"
          />
          <button
            type="button"
            onClick={() => {
              if (nextPath.trim()) {
                onChange(nextPath.trim());
                setNextPath('');
              }
            }}
            className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20"
          >
            Change
          </button>
        </div>
      </div>
      {error ? <p className="mt-3 text-sm text-ember">{error}</p> : null}
    </section>
  );
}
