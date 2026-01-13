import { useEffect, useState } from 'react';
import type { CheckKind } from '../lib/api';

export type EditCheckData = {
  id: string;
  kind: CheckKind;
  label?: string;
  port?: number;
  url?: string;
  method?: 'GET' | 'HEAD';
  timeoutMs?: number;
  allowInsecure?: boolean;
  name?: string;
};

interface EditCheckModalProps {
  data: EditCheckData | null;
  onClose: () => void;
  onSave: (id: string, payload: Record<string, unknown>) => Promise<void>;
}

export default function EditCheckModal({ data, onClose, onSave }: EditCheckModalProps) {
  const [port, setPort] = useState('');
  const [portLabel, setPortLabel] = useState('');
  const [processName, setProcessName] = useState('');
  const [processLabel, setProcessLabel] = useState('');
  const [httpUrl, setHttpUrl] = useState('');
  const [httpLabel, setHttpLabel] = useState('');
  const [httpMethod, setHttpMethod] = useState<'GET' | 'HEAD'>('GET');
  const [httpTimeout, setHttpTimeout] = useState('1000');
  const [httpInsecure, setHttpInsecure] = useState(false);

  useEffect(() => {
    if (!data) return;
    setPort(data.port ? String(data.port) : '');
    setPortLabel(data.label ?? '');
    setProcessName(data.name ?? '');
    setProcessLabel(data.label ?? '');
    setHttpUrl(data.url ?? '');
    setHttpLabel(data.label ?? '');
    setHttpMethod(data.method ?? 'GET');
    setHttpTimeout(String(data.timeoutMs ?? 1000));
    setHttpInsecure(Boolean(data.allowInsecure));
  }, [data]);

  if (!data) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6">
      <div className="w-full max-w-2xl rounded-2xl border border-white/10 bg-night-900 shadow-glow">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-white">Edit {data.kind}</h3>
            <p className="text-xs text-haze-400">Updates your station.json</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white"
          >
            Close
          </button>
        </div>

        <div className="px-6 pb-6 pt-4">
          {data.kind === 'port' ? (
            <div className="rounded-xl border border-white/10 bg-night-950/70 p-4">
              <p className="text-xs uppercase tracking-wide text-haze-400">
                Port (localhost)
              </p>
              <input
                value={port}
                onChange={(event) => setPort(event.target.value)}
                placeholder="3306"
                className="mt-3 w-full rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
              />
              <input
                value={portLabel}
                onChange={(event) => setPortLabel(event.target.value)}
                placeholder="Label (optional)"
                className="mt-2 w-full rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
              />
              <button
                type="button"
                onClick={async () => {
                  await onSave(data.id, {
                    port: Number(port),
                    label: portLabel || undefined,
                  });
                }}
                className="mt-3 w-full rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/20"
              >
                Save port
              </button>
            </div>
          ) : null}

          {data.kind === 'http' ? (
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
                onClick={async () => {
                  await onSave(data.id, {
                    url: httpUrl.trim(),
                    label: httpLabel || undefined,
                    method: httpMethod,
                    timeoutMs: Number(httpTimeout) || 1000,
                    allowInsecure: httpInsecure,
                  });
                }}
                className="mt-3 w-full rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/20"
              >
                Save HTTP
              </button>
            </div>
          ) : null}

          {data.kind === 'process' ? (
            <div className="rounded-xl border border-white/10 bg-night-950/70 p-4">
              <p className="text-xs uppercase tracking-wide text-haze-400">Process</p>
              <input
                value={processName}
                onChange={(event) => setProcessName(event.target.value)}
                placeholder="mysqld"
                className="mt-3 w-full rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
              />
              <input
                value={processLabel}
                onChange={(event) => setProcessLabel(event.target.value)}
                placeholder="Label (optional)"
                className="mt-2 w-full rounded-lg border border-white/10 bg-night-900 px-3 py-2 text-sm text-white"
              />
              <button
                type="button"
                onClick={async () => {
                  await onSave(data.id, {
                    name: processName.trim(),
                    label: processLabel || undefined,
                  });
                }}
                className="mt-3 w-full rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/20"
              >
                Save process
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
