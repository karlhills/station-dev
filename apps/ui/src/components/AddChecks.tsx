import { useState } from 'react';
import { addCheck } from '../lib/api';

interface AddChecksProps {
  onAdded: () => Promise<void>;
  onError: (message: string) => void;
}

export default function AddChecks({ onAdded, onError }: AddChecksProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'port' | 'http' | 'process'>('port');
  const [port, setPort] = useState('');
  const [portLabel, setPortLabel] = useState('');
  const [portPreset, setPortPreset] = useState('');
  const portPresets = [
    { value: '3000', label: 'React/Next' },
    { value: '5173', label: 'Vite' },
    { value: '8000', label: 'Python' },
    { value: '8080', label: 'HTTP alt' },
    { value: '5432', label: 'Postgres' },
    { value: '3306', label: 'MySQL' },
    { value: '6379', label: 'Redis' },
    { value: '27017', label: 'MongoDB' },
  ];
  const [processName, setProcessName] = useState('');
  const [processLabel, setProcessLabel] = useState('');
  const [processPreset, setProcessPreset] = useState('');
  const [httpUrl, setHttpUrl] = useState('');
  const [httpLabel, setHttpLabel] = useState('');
  const [httpMethod, setHttpMethod] = useState<'GET' | 'HEAD'>('GET');
  const [httpTimeout, setHttpTimeout] = useState('1000');
  const [httpInsecure, setHttpInsecure] = useState(false);
  const processPresets = [
    { value: 'node', label: 'Node' },
    { value: 'npm', label: 'npm' },
    { value: 'pnpm', label: 'pnpm' },
    { value: 'yarn', label: 'yarn' },
    { value: 'python', label: 'Python' },
    { value: 'uvicorn', label: 'Uvicorn' },
    { value: 'gunicorn', label: 'Gunicorn' },
    { value: 'rails', label: 'Rails' },
    { value: 'ruby', label: 'Ruby' },
    { value: 'java', label: 'Java' },
    { value: 'dotnet', label: '.NET' },
    { value: 'docker', label: 'Docker' },
    { value: 'postgres', label: 'Postgres' },
    { value: 'mysqld', label: 'MySQL' },
    { value: 'redis-server', label: 'Redis' },
  ];

  const handleAddPort = async () => {
    const value = Number(port);
    if (!value) return;
    const res = await addCheck({
      kind: 'port',
      data: { port: value, label: portLabel || undefined },
    });
    if (!res.ok) {
      onError(res.error);
      return;
    }
    setPort('');
    setPortLabel('');
    setPortPreset('');
    onError('');
    setOpen(false);
    await onAdded();
  };

  const handleAddProcess = async () => {
    if (!processName.trim()) return;
    const res = await addCheck({
      kind: 'process',
      data: { name: processName.trim(), label: processLabel || undefined },
    });
    if (!res.ok) {
      onError(res.error);
      return;
    }
    setProcessName('');
    setProcessLabel('');
    setProcessPreset('');
    onError('');
    setOpen(false);
    await onAdded();
  };

  const handleAddHttp = async () => {
    if (!httpUrl.trim()) return;
    const res = await addCheck({
      kind: 'http',
      data: {
        url: httpUrl.trim(),
        label: httpLabel || undefined,
        method: httpMethod,
        timeoutMs: Number(httpTimeout) || 1000,
        allowInsecure: httpInsecure,
      },
    });
    if (!res.ok) {
      onError(res.error);
      return;
    }
    setHttpUrl('');
    setHttpLabel('');
    setHttpInsecure(false);
    onError('');
    setOpen(false);
    await onAdded();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full border border-white/10 bg-white/10 px-5 py-2 text-sm font-medium text-white hover:bg-white/20"
      >
        Add check
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6">
          <div className="w-full max-w-2xl rounded-2xl border border-white/10 bg-night-900 shadow-glow">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-white">Add a check</h3>
                <p className="text-xs text-haze-400">Writes to your station.json</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white"
              >
                Close
              </button>
            </div>

            <div className="flex gap-2 px-6 pt-4">
              {(['port', 'http', 'process'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTab(item)}
                  className={`rounded-full px-4 py-1 text-xs uppercase tracking-wide ${
                    tab === item
                      ? 'bg-white/15 text-white'
                      : 'border border-white/10 text-haze-400'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="px-6 pb-6 pt-4">
              {tab === 'port' ? (
                <div className="rounded-xl border border-white/10 bg-night-950/70 p-4">
                  <p className="text-xs uppercase tracking-wide text-haze-400">
                    Port (localhost)
                  </p>
                  <div className="mt-3 grid gap-2 md:grid-cols-2">
                    <select
                      value={portPreset}
                      onChange={(event) => {
                        const value = event.target.value;
                        setPortPreset(value);
                        if (value) {
                          setPort(value);
                          const match = portPresets.find((item) => item.value === value);
                          if (match) setPortLabel(match.label);
                        }
                      }}
                      className="w-full rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
                    >
                      <option value="">Choose a common port</option>
                      {portPresets.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.value} - {item.label}
                        </option>
                      ))}
                    </select>
                    <input
                      value={port}
                      onChange={(event) => {
                        setPort(event.target.value);
                        setPortPreset('');
                      }}
                      placeholder="Enter custom port"
                      className="w-full rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <input
                    value={port}
                    onChange={(event) => setPort(event.target.value)}
                    placeholder="3306"
                    className="sr-only"
                  />
                  <input
                    value={portLabel}
                    onChange={(event) => setPortLabel(event.target.value)}
                    placeholder="Label (optional)"
                    className="mt-2 w-full rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddPort}
                    className="mt-3 w-full rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/20"
                  >
                    Add port
                  </button>
                </div>
              ) : null}

              {tab === 'http' ? (
                <div className="rounded-xl border border-white/10 bg-night-950/70 p-4">
                  <p className="text-xs uppercase tracking-wide text-haze-400">HTTP</p>
                  <input
                    value={httpUrl}
                    onChange={(event) => setHttpUrl(event.target.value)}
                    placeholder="http://localhost:3000/health"
                    className="mt-3 w-full rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
                  />
                  <input
                    value={httpLabel}
                    onChange={(event) => setHttpLabel(event.target.value)}
                    placeholder="Label (optional)"
                    className="mt-2 w-full rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
                  />
                <div className="mt-2 flex gap-2">
                    <select
                      value={httpMethod}
                      onChange={(event) => setHttpMethod(event.target.value as 'GET' | 'HEAD')}
                      className="w-24 rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
                    >
                      <option value="GET">GET</option>
                      <option value="HEAD">HEAD</option>
                    </select>
                    <input
                      value={httpTimeout}
                      onChange={(event) => setHttpTimeout(event.target.value)}
                      placeholder="Timeout ms"
                      className="w-full rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
                    />
                </div>
                <label className="mt-2 flex items-center gap-2 text-xs text-haze-400">
                  <input
                    type="checkbox"
                    checked={httpInsecure}
                    onChange={(event) => setHttpInsecure(event.target.checked)}
                    className="h-4 w-4 rounded border-white/20 bg-night-900 text-white"
                  />
                  Allow self-signed HTTPS
                </label>
                <button
                    type="button"
                    onClick={handleAddHttp}
                    className="mt-3 w-full rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/20"
                  >
                    Add HTTP
                  </button>
                </div>
              ) : null}

              {tab === 'process' ? (
                <div className="rounded-xl border border-white/10 bg-night-950/70 p-4">
                  <p className="text-xs uppercase tracking-wide text-haze-400">Process</p>
                  <div className="mt-3 grid gap-2 md:grid-cols-2">
                    <select
                      value={processPreset}
                      onChange={(event) => {
                        const value = event.target.value;
                        setProcessPreset(value);
                        if (value) {
                          setProcessName(value);
                          const match = processPresets.find((item) => item.value === value);
                          if (match) setProcessLabel(match.label);
                        }
                      }}
                      className="w-full rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
                    >
                      <option value="">Choose a common process</option>
                      {processPresets.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                    <input
                      value={processName}
                      onChange={(event) => {
                        setProcessName(event.target.value);
                        setProcessPreset('');
                      }}
                      placeholder="Enter process name"
                      className="w-full rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <input
                    value={processLabel}
                    onChange={(event) => setProcessLabel(event.target.value)}
                    placeholder="Label (optional)"
                    className="mt-2 w-full rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddProcess}
                    className="mt-3 w-full rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/20"
                  >
                    Add process
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
