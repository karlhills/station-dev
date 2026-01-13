import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { nowIso } from '../utils/time.js';
import type { CheckResult, ProcessCheck } from './types.js';

const execAsync = promisify(exec);

export async function runProcessCheck(check: ProcessCheck): Promise<CheckResult> {
  const started = Date.now();
  const query = check.name.toLowerCase();
  const command = process.platform === 'win32' ? 'tasklist' : 'ps -A -o comm=';

  try {
    const { stdout } = await execAsync(command);
    const haystack = stdout.toLowerCase();
    const found = haystack.includes(query);

    return {
      id: `proc:${check.name}`,
      label: check.label ?? '',
      kind: 'process',
      status: found ? 'up' : 'down',
      detail: {
        durationMs: Date.now() - started,
      },
      checkedAt: nowIso(),
    };
  } catch (error) {
    return {
      id: `proc:${check.name}`,
      label: check.label ?? '',
      kind: 'process',
      status: 'down',
      detail: {
        durationMs: Date.now() - started,
        error: error instanceof Error ? error.message : 'process scan failed',
      },
      checkedAt: nowIso(),
    };
  }
}
