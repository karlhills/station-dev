export type CheckStatus = 'up' | 'down';
export type CheckKind = 'port' | 'http' | 'process';

export type CheckResult = {
  id: string;
  label: string;
  kind: CheckKind;
  status: CheckStatus;
  detail?: {
    durationMs?: number;
    statusCode?: number;
    error?: string;
  };
  checkedAt: string;
};

export type StatusResponse =
  | {
      ok: true;
      profile: { name: string; refreshSeconds: number; path: string };
      updatedAt: string;
      summary: { up: number; down: number; total: number };
      groups: {
        ports: CheckResult[];
        http: CheckResult[];
        processes: CheckResult[];
      };
    }
  | { ok: false; error: string };

export type ProfileResponse =
  | {
      ok: true;
      profile: { name: string; refreshSeconds: number; ports?: unknown[]; http?: unknown[]; processes?: unknown[] };
      path: string;
    }
  | { ok: false; error: string };

export async function fetchStatus(): Promise<StatusResponse> {
  const res = await fetch('/api/status');
  return res.json();
}

export async function fetchProfile(): Promise<ProfileResponse> {
  const res = await fetch('/api/profile');
  return res.json();
}

export async function updateProfile(path: string): Promise<ProfileResponse> {
  const res = await fetch('/api/profile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path }),
  });
  return res.json();
}

export async function addCheck(payload: {
  kind: CheckKind;
  data: Record<string, unknown>;
}): Promise<ProfileResponse> {
  const res = await fetch('/api/checks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function removeCheck(id: string): Promise<ProfileResponse> {
  const res = await fetch('/api/checks', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id }),
  });
  return res.json();
}

export async function updateProfileName(name: string): Promise<ProfileResponse> {
  const res = await fetch('/api/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  return res.json();
}

export async function updateCheck(payload: {
  id: string;
  data: Record<string, unknown>;
}): Promise<ProfileResponse> {
  const res = await fetch('/api/checks', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}
