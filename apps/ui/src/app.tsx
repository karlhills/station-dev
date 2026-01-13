import { useCallback, useEffect, useMemo, useState } from 'react';
import Layout from './components/Layout';
import AddChecks from './components/AddChecks';
import SummaryDots from './components/SummaryDots';
import CheckGroup from './components/CheckGroup';
import EmptyState from './components/EmptyState';
import EditCheckModal, { type EditCheckData } from './components/EditCheckModal';
import {
  fetchProfile,
  fetchStatus,
  removeCheck,
  updateCheck,
  updateProfileName,
  type CheckResult,
  type StatusResponse,
} from './lib/api';

export default function App() {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState('');
  const [nameEditing, setNameEditing] = useState(false);
  const [editingCheck, setEditingCheck] = useState<EditCheckData | null>(null);

  const refreshSeconds = useMemo(() => {
    if (status && status.ok) {
      return status.profile.refreshSeconds || 2;
    }
    return 2;
  }, [status]);

  const loadStatus = useCallback(async () => {
    const res = await fetchStatus();
    setStatus(res);
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    if (status && status.ok && !nameEditing) {
      setNameDraft(status.profile.name);
    }
  }, [status, nameEditing]);

  useEffect(() => {
    const interval = window.setInterval(loadStatus, refreshSeconds * 1000);
    return () => window.clearInterval(interval);
  }, [loadStatus, refreshSeconds]);

  const handleRemove = async (id: string) => {
    const ok = window.confirm('Remove this check from station.json?');
    if (!ok) return;
    const res = await removeCheck(id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError(null);
    await loadStatus();
  };

  const handleEdit = async (check: CheckResult) => {
    const res = await fetchProfile();
    if (!res.ok) {
      setError(res.error);
      return;
    }

    const parseId = (id: string) => {
      if (id.startsWith('port:')) return { kind: 'port', value: id.slice(5) };
      if (id.startsWith('http:')) return { kind: 'http', value: id.slice(5) };
      if (id.startsWith('proc:')) return { kind: 'proc', value: id.slice(5) };
      return null;
    };

    const parsedId = parseId(check.id);
    if (!parsedId) {
      setError('Invalid check id.');
      return;
    }

    const { kind, value } = parsedId;
    if (kind === 'port') {
      const found = res.profile.ports?.find((item: any) => item.port === Number(value));
      setEditingCheck({
        id: check.id,
        kind: 'port',
        port: found?.port ?? Number(value),
        label: found?.label ?? '',
      });
      return;
    }

    if (kind === 'http') {
      const found = res.profile.http?.find((item: any) => item.url === value);
      setEditingCheck({
        id: check.id,
        kind: 'http',
        url: found?.url ?? value,
        label: found?.label ?? '',
        method: found?.method ?? 'GET',
        timeoutMs: found?.timeoutMs ?? 1000,
        allowInsecure: Boolean(found?.allowInsecure),
      });
      return;
    }

    if (kind === 'proc') {
      const found = res.profile.processes?.find((item: any) => item.name === value);
      setEditingCheck({
        id: check.id,
        kind: 'process',
        name: found?.name ?? value,
        label: found?.label ?? '',
      });
    }
  };

  const handleEditSave = async (id: string, payload: Record<string, unknown>) => {
    const res = await updateCheck({ id, data: payload });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError(null);
    setEditingCheck(null);
    await loadStatus();
  };
  const handleNameSave = async () => {
    if (!nameDraft.trim()) return;
    const res = await updateProfileName(nameDraft.trim());
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError(null);
    setNameEditing(false);
    await loadStatus();
  };

  const hasGroups = status && status.ok;

  return (
    <Layout
      profileName={status && status.ok ? status.profile.name : undefined}
      nameSlot={
        status && status.ok ? (
          <div className="flex items-center gap-3 text-sm text-haze-400">
            <span className="text-white">{status.profile.name}</span>
            <button
              type="button"
              onClick={() => {
                setNameDraft(status.profile.name);
                setNameEditing(true);
              }}
              className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-haze-200 hover:bg-white/10"
            >
              Edit
            </button>
          </div>
        ) : (
          <p className="text-sm text-haze-400">Waiting for a profile</p>
        )
      }
    >
      {nameEditing && status && status.ok ? (
        <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/5 p-6 shadow-glow md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-haze-400">Edit project name</p>
          </div>
          <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:items-center">
            <input
              value={nameDraft}
              onChange={(event) => setNameDraft(event.target.value)}
              className="w-full rounded-full border border-white/10 bg-night-900 px-4 py-2 text-sm text-white md:w-72"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleNameSave}
                className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setNameEditing(false);
                  setNameDraft(status.profile.name);
                }}
                className="rounded-full border border-white/10 px-4 py-2 text-sm text-haze-200 hover:bg-white/10"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <EditCheckModal
        data={editingCheck}
        onClose={() => setEditingCheck(null)}
        onSave={handleEditSave}
      />
      {status && !status.ok ? (
        <div className="rounded-2xl border border-ember/40 bg-ember/10 p-6 text-sm text-ember">
          {status.error}
        </div>
      ) : null}

      {status && status.ok ? (
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-6 shadow-glow">
          <div>
            <p className="text-sm text-haze-400">Last updated</p>
            <p className="mt-1 text-sm text-white">
              {new Date(status.updatedAt).toLocaleTimeString()}
            </p>
          </div>
          <SummaryDots
            up={status.summary.up}
            down={status.summary.down}
            total={status.summary.total}
          />
        </div>
      ) : null}


      {status && status.ok ? (
        <div className="flex justify-end">
          <AddChecks
            onAdded={loadStatus}
            onError={(message) => setError(message || null)}
          />
        </div>
      ) : null}

      {!hasGroups ? (
        <EmptyState />
      ) : (
        <div className="grid gap-6">
          {status.ok && status.groups.ports.length > 0 ? (
            <CheckGroup
              title="Ports (localhost)"
              checks={status.groups.ports}
              onRemove={handleRemove}
              onEdit={handleEdit}
            />
          ) : null}
          {status.ok && status.groups.http.length > 0 ? (
            <CheckGroup
              title="HTTP"
              checks={status.groups.http}
              onRemove={handleRemove}
              onEdit={handleEdit}
            />
          ) : null}
          {status.ok && status.groups.processes.length > 0 ? (
            <CheckGroup
              title="Processes"
              checks={status.groups.processes}
              onRemove={handleRemove}
              onEdit={handleEdit}
            />
          ) : null}
        </div>
      )}
    </Layout>
  );
}
