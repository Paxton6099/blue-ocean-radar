import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { DEFAULT_FILTER_CONFIG } from '../data/constants';

export type FilterConfig = {
  minGrowth: number;
  maxCompetitors: number;
  minMargin: number;
};

type Props = {
  config: FilterConfig;
  onChange: (c: FilterConfig) => void;
};

type SliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  prefix?: string;
  color: string;
  onChange: (v: number) => void;
};

function Slider({ label, value, min, max, step, unit, prefix = '', color, onChange }: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex-1 min-w-[160px]">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-ink-500">{label}</span>
        <span className="text-xs font-mono font-semibold text-ink-800">
          {prefix}{value}{unit}
        </span>
      </div>
      <div className="relative h-1.5 rounded-full bg-ink-150 bg-ink-200">
        <div
          className="absolute left-0 top-0 h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 shadow-sm pointer-events-none"
          style={{ left: `calc(${pct}% - 7px)`, borderColor: color }}
        />
      </div>
    </div>
  );
}

const DEFAULT = DEFAULT_FILTER_CONFIG;

export function FilterBar({ config, onChange }: Props) {
  const isChanged =
    config.minGrowth !== DEFAULT.minGrowth ||
    config.maxCompetitors !== DEFAULT.maxCompetitors ||
    config.minMargin !== DEFAULT.minMargin;

  return (
    <div className="rounded-xl border border-ink-200 bg-white shadow-card px-5 py-4 mb-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={15} className="text-ink-500" />
          <span className="text-sm font-medium text-ink-700">自定义筛选规则</span>
          <span className="text-[11px] text-ink-400 bg-ink-50 px-1.5 py-0.5 rounded">实时生效</span>
        </div>
        {isChanged && (
          <button
            onClick={() => onChange(DEFAULT)}
            className="text-xs text-ink-400 hover:text-ink-600 flex items-center gap-1 transition-colors"
          >
            <RotateCcw size={11} /> 重置
          </button>
        )}
      </div>
      <div className="flex items-start gap-6 flex-wrap">
        <Slider
          label="最低增速"
          value={config.minGrowth}
          min={0}
          max={100}
          step={5}
          unit="%"
          prefix="≥ "
          color="#3377ff"
          onChange={(v) => onChange({ ...config, minGrowth: v })}
        />
        <Slider
          label="最多竞对数"
          value={config.maxCompetitors}
          min={5}
          max={850}
          step={10}
          unit="家"
          prefix="≤ "
          color="#10b981"
          onChange={(v) => onChange({ ...config, maxCompetitors: v })}
        />
        <Slider
          label="最低毛利率"
          value={config.minMargin}
          min={0}
          max={80}
          step={5}
          unit="%"
          prefix="≥ "
          color="#f59e0b"
          onChange={(v) => onChange({ ...config, minMargin: v })}
        />
      </div>
    </div>
  );
}
