import { X, MapPin, Star, ShoppingBag, TrendingUp, Award, BarChart2, ExternalLink } from 'lucide-react';
import type { Competitor } from '../data/dataset';

type Props = {
  competitor: Competitor;
  avgPrice: number;
  onClose: () => void;
};

const platformColor: Record<string, { bg: string; text: string; bar: string }> = {
  天猫:  { bg: 'bg-red-50',     text: 'text-red-600',    bar: '#ef4444' },
  京东:  { bg: 'bg-blue-50',    text: 'text-blue-600',   bar: '#3b82f6' },
  抖音:  { bg: 'bg-gray-100',   text: 'text-gray-700',   bar: '#6b7280' },
  拼多多:{ bg: 'bg-orange-50',  text: 'text-orange-600', bar: '#f97316' },
  亚马逊:{ bg: 'bg-yellow-50',  text: 'text-yellow-700', bar: '#eab308' },
};

function StatBlock({ label, value, sub, icon: Icon, color }: {
  label: string; value: string; sub?: string;
  icon: React.ElementType; color: string;
}) {
  return (
    <div className="bg-ink-50/60 rounded-xl p-4 flex items-start gap-3">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white`} style={{ background: color }}>
        <Icon size={16} />
      </div>
      <div>
        <div className="text-xs text-ink-400">{label}</div>
        <div className="text-lg font-bold font-mono text-ink-800">{value}</div>
        {sub && <div className="text-[10px] text-ink-400">{sub}</div>}
      </div>
    </div>
  );
}

function RatingStars({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={14}
          fill={i < full ? '#f59e0b' : i === full && half ? 'url(#half)' : 'none'}
          className={i < full || (i === full && half) ? 'text-amber-400' : 'text-ink-200'}
        />
      ))}
      <span className="ml-1.5 text-sm font-semibold text-ink-700 font-mono">{rating.toFixed(1)}</span>
      <span className="text-xs text-ink-400">/5.0</span>
    </div>
  );
}

export function CompetitorDetailModal({ competitor: c, avgPrice, onClose }: Props) {
  const pc = platformColor[c.platform] ?? { bg: 'bg-ink-100', text: 'text-ink-700', bar: '#6b7280' };
  const priceRatio = Math.round((c.avgPrice / avgPrice) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-900/50 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶部色条 */}
        <div className="h-1 w-full" style={{ background: pc.bar }} />

        {/* 标题栏 */}
        <div className="px-6 pt-5 pb-4 flex items-start justify-between gap-4 border-b border-ink-100">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-bold shadow-sm"
              style={{ background: `linear-gradient(135deg, ${pc.bar}cc, ${pc.bar})` }}
            >
              {c.shop.slice(0, 1)}
            </div>
            <div>
              <div className="font-semibold text-ink-900 text-base">{c.shop}</div>
              <div className="text-xs text-ink-400 mt-0.5 flex items-center gap-1.5">
                <span>{c.company}</span>
                <span className="text-ink-200">·</span>
                <MapPin size={11} className="text-ink-400" />
                <span>{c.region}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${pc.bg} ${pc.text}`}>
              {c.platform}
            </span>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-ink-400 hover:text-ink-700 hover:bg-ink-100 transition-colors"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* 评分 */}
        <div className="px-6 py-4 border-b border-ink-100">
          <div className="flex items-center justify-between">
            <span className="text-sm text-ink-600 font-medium">买家综合评分</span>
            <RatingStars rating={c.rating} />
          </div>
          {/* 评分分项（模拟） */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { label: '商品质量', v: Math.min(5, c.rating + (c.shop.length % 3) * 0.05) },
              { label: '服务态度', v: Math.min(5, c.rating - 0.1) },
              { label: '物流速度', v: Math.min(5, c.rating + 0.1) },
            ].map(({ label, v }) => (
              <div key={label} className="text-center">
                <div className="text-xs text-ink-400 mb-1">{label}</div>
                <div className="h-1.5 rounded-full bg-ink-100 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(v / 5) * 100}%`, background: pc.bar }}
                  />
                </div>
                <div className="text-[11px] font-mono text-ink-600 mt-0.5">{v.toFixed(1)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 核心指标 */}
        <div className="px-6 py-4 grid grid-cols-2 gap-3">
          <StatBlock
            label="月销量"
            value={c.monthlySales.toLocaleString()}
            sub="近30天"
            icon={ShoppingBag}
            color="#3377ff"
          />
          <StatBlock
            label="市场占有率"
            value={`${c.marketShare}%`}
            sub="头部 CR5 内"
            icon={BarChart2}
            color={pc.bar}
          />
          <StatBlock
            label="客单价"
            value={`¥${c.avgPrice}`}
            sub={`均价 ¥${avgPrice}（${priceRatio}%）`}
            icon={TrendingUp}
            color="#10b981"
          />
          <StatBlock
            label="竞争段位"
            value={c.marketShare >= 20 ? '头部' : c.marketShare >= 10 ? '腰部' : '尾部'}
            sub="按市占率估算"
            icon={Award}
            color="#f59e0b"
          />
        </div>

        {/* 底部操作 */}
        <div className="px-6 pb-5 flex items-center justify-between text-xs text-ink-400">
          <span>数据仅供参考，实际以平台为准</span>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ink-100 hover:bg-ink-200 text-ink-600 transition-colors text-xs"
          >
            <ExternalLink size={12} /> 关闭
          </button>
        </div>
      </div>
    </div>
  );
}
