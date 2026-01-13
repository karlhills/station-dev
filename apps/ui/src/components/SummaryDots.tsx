interface SummaryDotsProps {
  up: number;
  down: number;
  total: number;
}

export default function SummaryDots({ up, down, total }: SummaryDotsProps) {
  return (
    <div className="flex items-center gap-4 text-xs text-haze-400">
      <span className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-leaf"></span>
        {up} up
      </span>
      <span className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-ember"></span>
        {down} down
      </span>
      <span className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-white/30"></span>
        {total} total
      </span>
    </div>
  );
}
