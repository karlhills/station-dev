import type { CheckResult } from './api';

export function formatDetail(result: CheckResult): string {
  if (!result.detail) return '';
  const parts: string[] = [];
  if (typeof result.detail.statusCode === 'number') {
    parts.push(`HTTP ${result.detail.statusCode}`);
  }
  if (typeof result.detail.durationMs === 'number') {
    parts.push(`${result.detail.durationMs}ms`);
  }
  if (result.detail.error) {
    parts.push(result.detail.error);
  }
  return parts.join(' · ');
}

export function fallbackLabel(result: CheckResult): string {
  if (result.label) return result.label;
  if (result.kind === 'port') return `Port ${result.id.replace('port:', '')}`;
  if (result.kind === 'http') return result.id.replace('http:', '');
  return result.id.replace('proc:', '');
}
