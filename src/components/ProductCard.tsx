import {
  TrendingUp,
  Users,
  Percent,
  Target,
  ShoppingCart,
  Tags,
  Star,
  Lightbulb,
  Rocket,
  type LucideIcon,
} from 'lucide-react';
import type { Product } from '../data/dataset';
import type { ScoreBreakdown } from '../data/algorithm';
import { TrendChart } from './TrendChart';
import { ScoreBar, LevelBadge } from './ScoreBar';

type Props = {
  product: Product;
  score: ScoreBreakdown;
  rank: number;
  onViewCompetitors?: () => void;
  onViewReason?: () => void;
  onViewPlan?: () => void;
};

const difficultyColor = {
  低: 'text-accent-600 bg-accent-50',
  中: 'text-warning-600 bg-warning-50',
  高: 'text-danger-600 bg-danger-50',
};

function Stat({
  icon: Icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  accent: string;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${accent}`}>
        <Icon size={16} />
      </div>
      <div>
        <div className="text-xs text-ink-400">{label}</div>
        <div className="text-sm font-semibold text-ink-800 font-mono">{value}</div>
        {sub && <div className="text-[10px] text-ink-400">{sub}</div>}
      </div>
    </div>
  );
}

export function ProductCard({ product: p, score, rank, onViewCompetitors, onViewReason, onViewPlan }: Props) {
  const isBlue = score.level === '蓝海';
  const trendColor = isBlue ? '#10b981' : score.level === '潜力' ? '#3377ff' : '#ef4444';

  return (
    <div
      className="rounded-xl bg-white shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden animate-fade-in-up relative border border-ink-200"
    >
      {/* 顶部：排名 + 名称 + 标签 */}
      <div className="px-5 pb-4 pt-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="shrink-0 w-9 h-9 rounded-lg text-white flex items-center justify-center font-mono text-sm font-bold shadow-sm bg-gradient-to-br from-primary-500 to-primary-700">
              {rank}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-[15px] font-semibold text-ink-900">{p.name}</h3>
                <LevelBadge level={score.level} />
                {isBlue && (
                  <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    <Star size={9} fill="currentColor" strokeWidth={0} />
                    蓝海优选
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1 text-xs text-ink-400">
                <span className="px-1.5 py-0.5 rounded bg-ink-100 text-ink-600">{p.category}</span>
                <span>客单价 ¥{p.avgPrice}</span>
                <span>·</span>
                <span className={`px-1.5 py-0.5 rounded ${difficultyColor[p.difficulty]}`}>
                  进入门槛{p.difficulty}
                </span>
              </div>
            </div>
          </div>
          {/* 蓝海总分 */}
          <div className="text-right shrink-0">
            <div className="text-xs text-ink-400">蓝海指数</div>
            <div
              className="text-2xl font-bold font-mono leading-tight"
              style={{ color: trendColor }}
            >
              {score.total}
            </div>
          </div>
        </div>

        {/* 标签 */}
        <div className="flex items-center gap-1.5 mt-3 flex-wrap">
          <Tags size={12} className="text-ink-300" />
          {p.tags.map((t) => (
            <span
              key={t}
              className={`px-1.5 py-0.5 rounded text-[10px] border ${
                isBlue && t === '低竞争'
                  ? 'text-amber-700 bg-amber-50 border-amber-200'
                  : isBlue && t === '高增速'
                  ? 'text-accent-700 bg-accent-50 border-accent-100'
                  : 'text-ink-500 bg-ink-50 border-ink-100'
              }`}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* 评分三维 */}
      <div className="px-5 py-3 border-y border-ink-100 bg-ink-50/30 grid grid-cols-3 gap-4">
        <ScoreBar label="低竞争" value={score.competition} color="#10b981" />
        <ScoreBar label="高增速" value={score.growth} color="#3377ff" />
        <ScoreBar label="高毛利" value={score.margin} color="#f59e0b" />
      </div>

      {/* 关键指标 */}
      <div className="px-5 py-4 grid grid-cols-3 gap-x-4 gap-y-3">
        <Stat
          icon={ShoppingCart}
          label="月销量"
          value={p.monthlySales.toLocaleString()}
          sub="近30天"
          accent="bg-primary-50 text-primary-600"
        />
        <Stat
          icon={TrendingUp}
          label="增速"
          value={`+${p.growthRate}%`}
          sub="环比3月"
          accent="bg-accent-50 text-accent-600"
        />
        <Stat
          icon={Users}
          label="竞对数"
          value={`${p.competitorCount}`}
          sub="同类竞店"
          accent="bg-warning-50 text-warning-600"
        />
        <Stat
          icon={Percent}
          label="参考毛利"
          value={`${p.grossMargin}%`}
          sub="毛利率"
          accent="bg-primary-50 text-primary-600"
        />
        <Stat
          icon={Target}
          label="需求指数"
          value={`${p.demandIndex}`}
          sub="0-100"
          accent="bg-accent-50 text-accent-600"
        />
        <Stat
          icon={ShoppingCart}
          label="饱和度"
          value={`${p.saturation}`}
          sub="越低越好"
          accent="bg-ink-100 text-ink-600"
        />
      </div>

      {/* 销量趋势图 */}
      <div className="px-5 pb-4">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-ink-600">近6个月销量趋势</span>
          <span className="text-xs text-accent-600 font-mono">↑ {p.growthRate}%</span>
        </div>
        <TrendChart data={p.trend} color={trendColor} />
      </div>

      {/* 操作栏 */}
      {(onViewCompetitors || onViewReason || (isBlue && onViewPlan)) && (
        <div className="px-4 py-3 border-t border-ink-100 bg-ink-50/40 flex items-center gap-2">
          {onViewCompetitors && (
            <button
              onClick={(e) => { e.stopPropagation(); onViewCompetitors(); }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-colors bg-primary-50 text-primary-700 hover:bg-primary-100 border border-primary-100"
            >
              <TrendingUp size={13} />
              查看竞对看板
            </button>
          )}
          {onViewReason && (
            <button
              onClick={(e) => { e.stopPropagation(); onViewReason(); }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium bg-warning-50 text-warning-700 hover:bg-warning-100 border border-warning-100 transition-colors"
            >
              <Lightbulb size={13} />
              AI 推荐理由
            </button>
          )}
          {isBlue && onViewPlan && (
            <button
              onClick={(e) => { e.stopPropagation(); onViewPlan(); }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium bg-accent-50 text-accent-700 hover:bg-accent-100 border border-accent-100 transition-colors"
            >
              <Rocket size={13} />
              生成落地计划
            </button>
          )}
        </div>
      )}
    </div>
  );
}
