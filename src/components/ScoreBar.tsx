type Props = {
  label: string;
  value: number; // 0-100
  color?: string;
};

// 评分进度条（带数字）
export function ScoreBar({ label, value, color = '#3377ff' }: Props) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-ink-500">{label}</span>
        <span className="text-xs font-mono font-semibold text-ink-700">{value}</span>
      </div>
      <div className="h-1.5 rounded-full bg-ink-100 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${value}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

type LevelProps = {
  level: '蓝海' | '潜力' | '饱和';
};

const levelStyle = {
  蓝海: { bg: 'bg-accent-50', text: 'text-accent-700', dot: 'bg-accent-500' },
  潜力: { bg: 'bg-primary-50', text: 'text-primary-700', dot: 'bg-primary-500' },
  饱和: { bg: 'bg-danger-50', text: 'text-danger-600', dot: 'bg-danger-500' },
};

export function LevelBadge({ level }: LevelProps) {
  const s = levelStyle[level];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {level}
    </span>
  );
}
