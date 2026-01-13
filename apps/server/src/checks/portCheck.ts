import net from 'node:net';
import { nowIso } from '../utils/time.js';
import type { CheckResult, PortCheck } from './types.js';

export async function runPortCheck(check: PortCheck): Promise<CheckResult> {
  const started = Date.now();
  return new Promise((resolve) => {
    const socket = new net.Socket();
    const timeoutMs = 250;
    const done = (status: 'up' | 'down', error?: string) => {
      socket.destroy();
      resolve({
        id: `port:${check.port}`,
        label: check.label ?? '',
        kind: 'port',
        status,
        detail: {
          durationMs: Date.now() - started,
          ...(error ? { error } : {}),
        },
        checkedAt: nowIso(),
      });
    };

    socket.setTimeout(timeoutMs);
    socket.once('connect', () => done('up'));
    socket.once('timeout', () => done('down', 'timeout'));
    socket.once('error', (err) => done('down', err.message));

    socket.connect(check.port, '127.0.0.1');
  });
}
