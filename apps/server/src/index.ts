import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProfileFromPath } from './config/loadProfile.js';
import {
  HttpSchema,
  PortSchema,
  ProcessSchema,
  type StationProfile,
} from './config/schema.js';
import { createApiRouter } from './routes/api.js';
import { setError, setProfile, setStatus } from './state/cache.js';
import { runPortCheck } from './checks/portCheck.js';
import { runHttpCheck } from './checks/httpCheck.js';
import { runProcessCheck } from './checks/processCheck.js';
import type { CheckResult } from './checks/types.js';
import { resolveProfilePath } from './utils/paths.js';

const PORT = 5180;

let currentProfile: StationProfile | null = null;
let currentProfilePath: string | null = null;
let watcher: fs.FSWatcher | null = null;
let poller: NodeJS.Timeout | null = null;

function parseProfileArg(args: string[]): string | null {
  const index = args.findIndex((arg) => arg === '--profile');
  if (index >= 0 && args[index + 1]) {
    return args[index + 1];
  }
  const inline = args.find((arg) => arg.startsWith('--profile='));
  if (inline) {
    return inline.split('=')[1] ?? null;
  }
  return null;
}

async function runChecks(profile: StationProfile) {
  const [ports, http, processes] = await Promise.all([
    Promise.all(profile.ports.map((check) => runPortCheck(check))),
    Promise.all(profile.http.map((check) => runHttpCheck(check))),
    Promise.all(profile.processes.map((check) => runProcessCheck(check))),
  ]);

  const all = [...ports, ...http, ...processes];
  const summary = all.reduce(
    (acc, result) => {
      acc.total += 1;
      if (result.status === 'up') acc.up += 1;
      if (result.status === 'down') acc.down += 1;
      return acc;
    },
    { up: 0, down: 0, total: 0 },
  );

  return { ports, http, processes, summary };
}

async function refreshStatus() {
  if (!currentProfile || !currentProfilePath) return;
  const { ports, http, processes, summary } = await runChecks(currentProfile);
  setStatus({
    ok: true,
    profile: {
      name: currentProfile.name,
      refreshSeconds: currentProfile.refreshSeconds,
      path: currentProfilePath,
    },
    updatedAt: new Date().toISOString(),
    summary,
    groups: { ports, http, processes },
  });
}

function stopWatcher() {
  if (watcher) {
    watcher.close();
    watcher = null;
  }
}

function stopPoller() {
  if (poller) {
    clearInterval(poller);
    poller = null;
  }
}

function startPoller(refreshSeconds: number) {
  stopPoller();
  poller = setInterval(() => {
    refreshStatus().catch((error) => {
      setError(`Check loop failed: ${error instanceof Error ? error.message : error}`);
    });
  }, refreshSeconds * 1000);
}

async function applyProfile(pathInput: string) {
  try {
    const resolved = resolveProfilePath(pathInput);
    const profile = await loadProfileFromPath(resolved);
    currentProfile = profile;
    currentProfilePath = resolved;
    setProfile(profile, resolved);
    await refreshStatus();
    startPoller(profile.refreshSeconds);
    stopWatcher();
    watcher = fs.watch(resolved, { persistent: false }, () => {
      applyProfile(resolved).catch((error) => {
        setError(`Profile reload failed: ${error instanceof Error ? error.message : error}`);
      });
    });
    return { ok: true as const, profile, path: resolved };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Profile load failed';
    setError(message);
    return { ok: false as const, error: message };
  }
}

async function addCheck(payload: unknown) {
  if (!currentProfile || !currentProfilePath) {
    return { ok: false as const, error: 'No profile loaded.' };
  }

  const body = payload as { kind?: string; data?: unknown };
  if (!body?.kind || !body?.data) {
    return { ok: false as const, error: 'Invalid check payload.' };
  }

  const nextProfile: StationProfile = {
    ...currentProfile,
    ports: [...currentProfile.ports],
    http: [...currentProfile.http],
    processes: [...currentProfile.processes],
  };

  try {
    if (body.kind === 'port') {
      nextProfile.ports.push(PortSchema.parse(body.data));
    } else if (body.kind === 'http') {
      nextProfile.http.push(HttpSchema.parse(body.data));
    } else if (body.kind === 'process') {
      nextProfile.processes.push(ProcessSchema.parse(body.data));
    } else {
      return { ok: false as const, error: 'Unknown check kind.' };
    }

    await fs.promises.writeFile(
      currentProfilePath,
      `${JSON.stringify(nextProfile, null, 2)}\n`,
      'utf-8',
    );
    return await applyProfile(currentProfilePath);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to add check.';
    setError(message);
    return { ok: false as const, error: message };
  }
}

async function removeCheck(payload: unknown) {
  if (!currentProfile || !currentProfilePath) {
    return { ok: false as const, error: 'No profile loaded.' };
  }

  const body = payload as { id?: string };
  if (!body?.id) {
    return { ok: false as const, error: 'Check id is required.' };
  }

  const parseId = (id: string) => {
    if (id.startsWith('port:')) return { kind: 'port', value: id.slice(5) };
    if (id.startsWith('http:')) return { kind: 'http', value: id.slice(5) };
    if (id.startsWith('proc:')) return { kind: 'proc', value: id.slice(5) };
    return null;
  };

  const parsedId = parseId(body.id);
  if (!parsedId) {
    return { ok: false as const, error: 'Invalid check id.' };
  }

  const nextProfile: StationProfile = {
    ...currentProfile,
    ports: [...currentProfile.ports],
    http: [...currentProfile.http],
    processes: [...currentProfile.processes],
  };

  const { kind, value } = parsedId;

  if (kind === 'port') {
    const portValue = Number(value);
    nextProfile.ports = nextProfile.ports.filter((check) => check.port !== portValue);
  } else if (kind === 'http') {
    nextProfile.http = nextProfile.http.filter((check) => check.url !== value);
  } else if (kind === 'proc') {
    nextProfile.processes = nextProfile.processes.filter((check) => check.name !== value);
  } else {
    return { ok: false as const, error: 'Unknown check kind.' };
  }

  try {
    await fs.promises.writeFile(
      currentProfilePath,
      `${JSON.stringify(nextProfile, null, 2)}\n`,
      'utf-8',
    );
    return await applyProfile(currentProfilePath);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to remove check.';
    setError(message);
    return { ok: false as const, error: message };
  }
}

async function updateProfile(payload: unknown) {
  if (!currentProfile || !currentProfilePath) {
    return { ok: false as const, error: 'No profile loaded.' };
  }

  const body = payload as { name?: string };
  const name = body?.name?.trim();
  if (!name) {
    return { ok: false as const, error: 'Name is required.' };
  }

  const nextProfile: StationProfile = {
    ...currentProfile,
    name,
  };

  try {
    await fs.promises.writeFile(
      currentProfilePath,
      `${JSON.stringify(nextProfile, null, 2)}\n`,
      'utf-8',
    );
    return await applyProfile(currentProfilePath);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to update profile.';
    setError(message);
    return { ok: false as const, error: message };
  }
}

async function updateCheck(payload: unknown) {
  if (!currentProfile || !currentProfilePath) {
    return { ok: false as const, error: 'No profile loaded.' };
  }

  const body = payload as { id?: string; data?: unknown };
  if (!body?.id || !body?.data) {
    return { ok: false as const, error: 'Check id and data are required.' };
  }

  const parseId = (id: string) => {
    if (id.startsWith('port:')) return { kind: 'port', value: id.slice(5) };
    if (id.startsWith('http:')) return { kind: 'http', value: id.slice(5) };
    if (id.startsWith('proc:')) return { kind: 'proc', value: id.slice(5) };
    return null;
  };

  const parsedId = parseId(body.id);
  if (!parsedId) {
    return { ok: false as const, error: 'Invalid check id.' };
  }

  const nextProfile: StationProfile = {
    ...currentProfile,
    ports: [...currentProfile.ports],
    http: [...currentProfile.http],
    processes: [...currentProfile.processes],
  };

  try {
    const { kind, value } = parsedId;
    if (kind === 'port') {
      const parsed = PortSchema.parse(body.data);
      const portValue = Number(value);
      const index = nextProfile.ports.findIndex((check) => check.port === portValue);
      if (index < 0) return { ok: false as const, error: 'Port check not found.' };
      nextProfile.ports[index] = parsed;
    } else if (kind === 'http') {
      const parsed = HttpSchema.parse(body.data);
      const index = nextProfile.http.findIndex((check) => check.url === value);
      if (index < 0) return { ok: false as const, error: 'HTTP check not found.' };
      nextProfile.http[index] = parsed;
    } else if (kind === 'proc') {
      const parsed = ProcessSchema.parse(body.data);
      const index = nextProfile.processes.findIndex((check) => check.name === value);
      if (index < 0) return { ok: false as const, error: 'Process check not found.' };
      nextProfile.processes[index] = parsed;
    } else {
      return { ok: false as const, error: 'Unknown check kind.' };
    }

    await fs.promises.writeFile(
      currentProfilePath,
      `${JSON.stringify(nextProfile, null, 2)}\n`,
      'utf-8',
    );
    return await applyProfile(currentProfilePath);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to update check.';
    setError(message);
    return { ok: false as const, error: message };
  }
}

function getUiDist() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  return path.resolve(__dirname, '../../ui/dist');
}

async function start() {
  const app = express();
  app.use(express.json());

  if (process.env.NODE_ENV !== 'production') {
    app.use(cors({ origin: 'http://localhost:5173' }));
  }

  const profileArg = parseProfileArg(process.argv);
  const defaultPath = path.resolve(process.cwd(), 'station.json');
  const initialPath = profileArg ?? defaultPath;

  await applyProfile(initialPath);

  app.use(
    '/api',
    createApiRouter(
      async (pathValue) => applyProfile(pathValue),
      async (payload) => addCheck(payload),
      async (payload) => removeCheck(payload),
      async (payload) => updateProfile(payload),
      async (payload) => updateCheck(payload),
    ),
  );

  if (process.env.NODE_ENV === 'production') {
    const uiDist = getUiDist();
    app.use(express.static(uiDist));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(uiDist, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Station server running on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  setError(`Server boot failed: ${error instanceof Error ? error.message : error}`);
  console.error(error);
  process.exit(1);
});
