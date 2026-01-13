import type { CheckResult } from '../lib/api';
import { fallbackLabel, formatDetail } from '../lib/format';

const statusClass = {
  up: 'bg-leaf',
  down: 'bg-ember',
};

interface CheckRowProps {
  check: CheckResult;
  onRemove?: (id: string) => void;
  onEdit?: (check: CheckResult) => void;
}

export default function CheckRow({ check, onRemove, onEdit }: CheckRowProps) {
  const detail = formatDetail(check);
  return (
    <div className="flex items-center justify-between rounded-xl border border-white/5 bg-night-900/70 px-4 py-3">
      <div className="flex items-center gap-3">
        <span className={`h-2.5 w-2.5 rounded-full ${statusClass[check.status]}`} />
        <div>
          <p className="text-sm text-white">{fallbackLabel(check)}</p>
          <p className="text-xs text-haze-400">{check.kind.toUpperCase()}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <p className="text-xs text-haze-400">{detail || '—'}</p>
        {onEdit ? (
          <button
            type="button"
            onClick={() => onEdit(check)}
            className="rounded-full border border-white/10 px-2 py-1 text-xs text-haze-200 hover:bg-white/10"
            aria-label={`Edit ${fallbackLabel(check)}`}
          >
            Edit
          </button>
        ) : null}
        {onRemove ? (
          <button
            type="button"
            onClick={() => onRemove(check.id)}
            className="rounded-full border border-white/10 px-2 py-1 text-xs text-haze-200 hover:bg-white/10"
            aria-label={`Remove ${fallbackLabel(check)}`}
          >
            X
          </button>
        ) : null}
      </div>
    </div>
  );
}
