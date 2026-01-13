import type { CheckResult } from '../lib/api';
import DotCluster from './DotCluster';
import CheckRow from './CheckRow';

interface CheckGroupProps {
  title: string;
  checks: CheckResult[];
  onRemove?: (id: string) => void;
  onEdit?: (check: CheckResult) => void;
}

export default function CheckGroup({
  title,
  checks,
  onRemove,
  onEdit,
}: CheckGroupProps) {
  const up = checks.filter((check) => check.status === 'up').length;
  const down = checks.filter((check) => check.status === 'down').length;
  const total = checks.length;

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-glow">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">{title}</h2>
        <DotCluster up={up} down={down} total={total} size="md" />
      </div>
      <div className="mt-4 space-y-3">
        {checks.map((check) => (
          <CheckRow key={check.id} check={check} onRemove={onRemove} onEdit={onEdit} />
        ))}
      </div>
    </section>
  );
}
