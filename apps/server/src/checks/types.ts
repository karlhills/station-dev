export type CheckKind = 'port' | 'http' | 'process';
export type CheckStatus = 'up' | 'down';

export type PortCheck = { port: number; label?: string };
export type HttpCheck = {
  url: string;
  label?: string;
  method: 'GET' | 'HEAD';
  timeoutMs: number;
  allowInsecure: boolean;
};
export type ProcessCheck = { name: string; label?: string };

export type CheckDetail = {
  durationMs?: number;
  statusCode?: number;
  error?: string;
};

export type CheckResult = {
  id: string;
  label: string;
  kind: CheckKind;
  status: CheckStatus;
  detail?: CheckDetail;
  checkedAt: string;
};
