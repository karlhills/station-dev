interface DotClusterProps {
  up: number;
  down: number;
  total: number;
  size?: 'sm' | 'md';
}

export default function DotCluster({ up, down, total, size = 'sm' }: DotClusterProps) {
  const dotSize = size === 'sm' ? 'h-2 w-2' : 'h-3 w-3';
  const textSize = size === 'sm' ? 'text-[10px]' : 'text-xs';

  return (
    <div className={`flex items-center gap-3 ${textSize} text-haze-400`}>
      <span className="flex items-center gap-2">
        <span className={`${dotSize} rounded-full bg-leaf`} />
        {up}
      </span>
      <span className="flex items-center gap-2">
        <span className={`${dotSize} rounded-full bg-ember`} />
        {down}
      </span>
      <span className="flex items-center gap-2">
        <span className={`${dotSize} rounded-full bg-white/30`} />
        {total}
      </span>
    </div>
  );
}
