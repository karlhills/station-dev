import type { StationProfile } from '../config/schema.js';
import type { CheckResult } from '../checks/types.js';

export type StatusPayload = {
  ok: true;
  profile: { name: string; refreshSeconds: number; path: string };
  updatedAt: string;
  summary: { up: number; down: number; total: number };
  groups: {
    ports: CheckResult[];
    http: CheckResult[];
    processes: CheckResult[];
  };
};

export type ErrorPayload = { ok: false; error: string };

let profile: StationProfile | null = null;
let profilePath: string | null = null;
let lastStatus: StatusPayload | null = null;
let lastError: string | null = null;

export function setProfile(nextProfile: StationProfile, path: string) {
  profile = nextProfile;
  profilePath = path;
  lastError = null;
}

export function setStatus(payload: StatusPayload) {
  lastStatus = payload;
  lastError = null;
}

export function setError(message: string) {
  lastError = message;
}

export function getStatus(): StatusPayload | ErrorPayload {
  if (lastError) {
    return { ok: false, error: lastError };
  }
  if (lastStatus) {
    return lastStatus;
  }
  if (profile && profilePath) {
    return {
      ok: true,
      profile: { name: profile.name, refreshSeconds: profile.refreshSeconds, path: profilePath },
      updatedAt: new Date().toISOString(),
      summary: { up: 0, down: 0, total: 0 },
      groups: { ports: [], http: [], processes: [] },
    };
  }
  return { ok: false, error: 'No profile loaded' };
}

export function getProfile():
  | { ok: true; profile: StationProfile; path: string }
  | { ok: false; error: string } {
  if (profile && profilePath) {
    return { ok: true, profile, path: profilePath };
  }
  return { ok: false, error: lastError ?? 'No profile loaded' };
}
