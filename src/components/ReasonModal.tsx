import { X, Lightbulb, TrendingUp, Users, DollarSign, CheckCircle2 } from 'lucide-react';
import type { Product } from '../data/dataset';
import type { ScoreBreakdown } from '../data/algorithm';
import { LevelBadge } from './ScoreBar';

type Props = {
  product: Product;
  score: ScoreBreakdown;
  onClose: () => void;
};

function generateReasons(p: Product, score: ScoreBreakdown): {
  icon: typeof TrendingUp;
  color: string;
  bg: string;
  title: string;
  body: string;
}[] {
  const profit = Math.round(p.avgPrice * (p.grossMargin / 100));
  return [
    {
      icon: TrendingUp,
      color: 'text-primary-600',
      bg: 'bg-primary-50',
      title: `增速强劲，需求明确`,
      body: `该品类近3个月销量环比增长 ${p.growthRate}%，增速处于同类目前 ${score.growth > 75 ? '25%' : '40%'} 水平。趋势持续向上，说明市场需求正在快速放量，现在入场能吃到增量红利。`,
    },
    {
      icon: Users,
      color: 'text-accent-600',
      bg: 'bg-accent-50',
      title: `竞争稀薄，窗口期未关闭`,
      body: `当前同类在售商家仅 ${p.competitorCount} 家，市场饱和度仅 ${p.saturation}/100，属于典型的蓝海窗口期。头部商家CR5市占率约 ${p.competitors.reduce((s,c) => s + c.marketShare, 0).toFixed(1)}%，市场集中度低，新入局者有机会通过差异化抢占份额。`,
    },
    {
      icon: DollarSign,
      color: 'text-warning-600',
      bg: 'bg-warning-50',
      title: `毛利健康，利润空间充足`,
      body: `市场参考客单价 ¥${p.avgPrice}，预估单件毛利约 ¥${profit}，毛利率 ${p.grossMargin}%，${p.grossMargin >= 50 ? '高于行业平均水平' : '处于合理区间'}。${p.difficulty === '低' ? '品类进入门槛低，前期投入可控，适合快速起量验证。' : `品类进入门槛${p.difficulty}，建议重点打造产品差异化卖点。`}`,
    },
  ];
}

export function ReasonModal({ product: p, score, onClose }: Props) {
  const reasons = generateReasons(p, score);
  const profit = Math.round(p.avgPrice * (p.grossMargin / 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[560px] max-h-[90vh] overflow-y-auto scrollbar-thin animate-fade-in-up">
        {/* 头部 */}
        <div className="sticky top-0 bg-white border-b border-ink-100 px-6 py-4 flex items-start justify-between rounded-t-2xl">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Lightbulb size={15} className="text-warning-500" />
              <span className="text-sm font-semibold text-ink-800">AI 选品推荐理由</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-ink-700 font-medium">{p.name}</span>
              <LevelBadge level={score.level} />
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-400 hover:bg-ink-100 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* 核心数据速览 */}
        <div className="px-6 pt-4 pb-3 grid grid-cols-4 gap-3">
          {[
            { label: '蓝海指数', value: score.total, unit: '', color: 'text-accent-600' },
            { label: '增速', value: `+${p.growthRate}`, unit: '%', color: 'text-primary-600' },
            { label: '竞对数', value: p.competitorCount, unit: '家', color: 'text-ink-700' },
            { label: '预估单利', value: `¥${profit}`, unit: '', color: 'text-warning-600' },
          ].map((d) => (
            <div key={d.label} className="rounded-lg bg-ink-50 px-3 py-2.5 text-center">
              <div className={`text-base font-bold font-mono ${d.color}`}>{d.value}{d.unit}</div>
              <div className="text-[10px] text-ink-400 mt-0.5">{d.label}</div>
            </div>
          ))}
        </div>

        {/* 推荐理由 */}
        <div className="px-6 pb-5 space-y-3">
          {reasons.map((r, i) => (
            <div key={i} className="rounded-xl border border-ink-100 p-4">
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg ${r.bg} ${r.color} flex items-center justify-center shrink-0 mt-0.5`}>
                  <r.icon size={16} />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <CheckCircle2 size={12} className="text-accent-500" />
                    <span className="text-[13px] font-semibold text-ink-800">
                      理由 {i + 1}：{r.title}
                    </span>
                  </div>
                  <p className="text-sm text-ink-600 leading-relaxed">{r.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 底部免责 */}
        <div className="px-6 py-3 border-t border-ink-100 bg-ink-50/50 rounded-b-2xl">
          <p className="text-[11px] text-ink-400 text-center">
            以上分析基于本地演示数据，仅供学习参考，不构成投资建议。实盘决策请结合真实平台数据。
          </p>
        </div>
      </div>
    </div>
  );
}
