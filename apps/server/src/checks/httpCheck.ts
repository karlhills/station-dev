import http from 'node:http';
import https from 'node:https';
import { nowIso } from '../utils/time.js';
import type { CheckResult, HttpCheck } from './types.js';

export async function runHttpCheck(check: HttpCheck): Promise<CheckResult> {
  const started = Date.now();
  const url = new URL(check.url);
  const lib = url.protocol === 'https:' ? https : http;
  const options: https.RequestOptions = {
    method: check.method,
  };
  if (url.protocol === 'https:' && check.allowInsecure) {
    options.rejectUnauthorized = false;
  }

  return new Promise((resolve) => {
    const req = lib.request(url, options, (res) => {
      const statusCode = res.statusCode ?? 0;
      res.resume();
      const durationMs = Date.now() - started;
      const ok = statusCode >= 200 && statusCode < 400;
      resolve({
        id: `http:${check.url}`,
        label: check.label ?? '',
        kind: 'http',
        status: ok ? 'up' : 'down',
        detail: {
          statusCode,
          durationMs,
        },
        checkedAt: nowIso(),
      });
    });

    req.setTimeout(check.timeoutMs, () => {
      req.destroy(new Error('timeout'));
    });

    req.on('error', (error) => {
      const durationMs = Date.now() - started;
      resolve({
        id: `http:${check.url}`,
        label: check.label ?? '',
        kind: 'http',
        status: 'down',
        detail: {
          durationMs,
          error: error instanceof Error ? error.message : 'request failed',
        },
        checkedAt: nowIso(),
      });
    });

    req.end();
  });
}
