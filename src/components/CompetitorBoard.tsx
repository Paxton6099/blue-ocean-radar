import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { Competitor } from '../data/dataset';
import { CompetitorDetailModal } from './CompetitorDetailModal';

type Props = {
  competitors: Competitor[];
  avgPrice: number;
};

const platformColor: Record<string, string> = {
  天猫: 'bg-red-50 text-red-600',
  京东: 'bg-blue-50 text-blue-600',
  抖音: 'bg-gray-100 text-gray-700',
  拼多多: 'bg-orange-50 text-orange-600',
  亚马逊: 'bg-yellow-50 text-yellow-700',
};

export function CompetitorBoard({ competitors, avgPrice }: Props) {
  const [sortBy, setSortBy] = useState<'share' | 'sales' | 'rating'>('share');
  const [detail, setDetail] = useState<Competitor | null>(null);

  const sorted = [...competitors].sort((a, b) => {
    if (sortBy === 'share') return b.marketShare - a.marketShare;
    if (sortBy === 'sales') return b.monthlySales - a.monthlySales;
    return b.rating - a.rating;
  });

  const totalShare = competitors.reduce((s, c) => s + c.marketShare, 0);

  return (
    <>
      <div className="rounded-xl border border-ink-200 bg-white shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-ink-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-ink-800">竞对店铺/公司看板</h3>
            <p className="text-xs text-ink-400 mt-0.5">
              共 {competitors.length} 家头部竞对 · CR5 集中度 {totalShare.toFixed(1)}%
            </p>
          </div>
          <div className="flex items-center gap-1 text-xs">
            {([
              ['share', '市占率'],
              ['sales', '销量'],
              ['rating', '评分'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setSortBy(key)}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  sortBy === key
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-ink-500 hover:bg-ink-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-ink-400 bg-ink-50/60">
                <th className="px-5 py-2.5 text-left font-medium">店铺 / 公司</th>
                <th className="px-3 py-2.5 text-left font-medium">平台</th>
                <th className="px-3 py-2.5 text-left font-medium">地区</th>
                <th className="px-3 py-2.5 text-right font-medium">市占率</th>
                <th className="px-3 py-2.5 text-right font-medium">月销量</th>
                <th className="px-3 py-2.5 text-right font-medium">客单价</th>
                <th className="px-3 py-2.5 text-right font-medium">评分</th>
                <th className="px-5 py-2.5 text-right font-medium" />
              </tr>
            </thead>
            <tbody>
              {sorted.map((c, i) => (
                <tr
                  key={i}
                  className="border-t border-ink-100 hover:bg-ink-50/70 transition-colors group"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-100 to-primary-200 text-primary-700 flex items-center justify-center text-xs font-semibold">
                        {c.shop.slice(0, 1)}
                      </div>
                      <div>
                        <div className="font-medium text-ink-800 text-[13px]">{c.shop}</div>
                        <div className="text-xs text-ink-400">{c.company}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded text-xs ${platformColor[c.platform] ?? 'bg-ink-100 text-ink-600'}`}>
                      {c.platform}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-ink-500 text-xs">{c.region}</td>
                  <td className="px-3 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-12 h-1 rounded-full bg-ink-100 overflow-hidden">
                        <div
                          className="h-full bg-primary-500 rounded-full"
                          style={{ width: `${(c.marketShare / 30) * 100}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs text-ink-700 w-10 text-right">{c.marketShare}%</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-ink-700 text-xs">{c.monthlySales.toLocaleString()}</td>
                  <td className="px-3 py-3 text-right font-mono text-ink-700 text-xs">¥{c.avgPrice}</td>
                  <td className="px-3 py-3 text-right">
                    <span className="font-mono text-xs text-accent-600">{c.rating.toFixed(1)}</span>
                    <span className="text-ink-300 text-xs">/5</span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => setDetail(c)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 border border-primary-100 transition-all opacity-0 group-hover:opacity-100 whitespace-nowrap"
                    >
                      <ExternalLink size={11} />
                      查看详情
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-ink-100 bg-ink-50/40 flex items-center justify-between text-xs text-ink-500">
          <span>参考均价 ¥{avgPrice} · 数据更新于本周</span>
          <span>悬浮行可查看竞对详情</span>
        </div>
      </div>

      {detail && (
        <CompetitorDetailModal
          competitor={detail}
          avgPrice={avgPrice}
          onClose={() => setDetail(null)}
        />
      )}
    </>
  );
}
