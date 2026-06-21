import { useMemo, useState } from 'react';
import {
  Search,
  Radar,
  Sparkles,
  TrendingUp,
  X,
  Database,
  Zap,
  Filter,
  Download,
  HelpCircle,
  MessageSquarePlus,
  BookOpen,
} from 'lucide-react';
import { rankByBlueOcean, hotKeywords } from './data/algorithm';
import type { ScoreBreakdown } from './data/algorithm';
import type { Product } from './data/dataset';
import { ProductCard } from './components/ProductCard';
import { FilterBar, type FilterConfig } from './components/FilterBar';
import { ReasonModal } from './components/ReasonModal';
import { GuidePanel } from './components/GuidePanel';
import { FeedbackModal } from './components/FeedbackModal';
import { DesignPage } from './components/DesignPage';
import { CompetitorModal } from './components/CompetitorModal';
import { LandingPlanModal } from './components/LandingPlanModal';

function exportCSV(data: { product: Product; score: ScoreBreakdown }[], keyword: string) {
  const headers = ['排名', '产品名称', '品类', '蓝海指数', '评级', '月销量', '增速%', '竞对数', '毛利率%', '客单价', '需求指数', '饱和度', '进入门槛'];
  const rows = data.map((r, i) => [
    i + 1,
    r.product.name,
    r.product.category,
    r.score.total,
    r.score.level,
    r.product.monthlySales,
    r.product.growthRate,
    r.product.competitorCount,
    r.product.grossMargin,
    r.product.avgPrice,
    r.product.demandIndex,
    r.product.saturation,
    r.product.difficulty,
  ]);
  const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `蓝海雷达_${keyword || '全量'}_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [keyword, setKeyword] = useState('');
  const [activeKeyword, setActiveKeyword] = useState('');
  const [filterConfig, setFilterConfig] = useState<FilterConfig>({ minGrowth: 0, maxCompetitors: 850, minMargin: 0 });
  const [reasonTarget, setReasonTarget] = useState<{ product: Product; score: ScoreBreakdown } | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showDesign, setShowDesign] = useState(false);
  const [competitorTarget, setCompetitorTarget] = useState<Product | null>(null);
  const [planTarget, setPlanTarget] = useState<Product | null>(null);

  const rawResults = useMemo(() => rankByBlueOcean(activeKeyword), [activeKeyword]);

  const results = useMemo(() =>
    rawResults.filter(
      (r) =>
        r.product.growthRate >= filterConfig.minGrowth &&
        r.product.competitorCount <= filterConfig.maxCompetitors &&
        r.product.grossMargin >= filterConfig.minMargin
    ),
    [rawResults, filterConfig]
  );

  const blueCount = results.filter((r) => r.score.level === '蓝海').length;
  const avgMargin = results.length
    ? Math.round(results.reduce((s, r) => s + r.product.grossMargin, 0) / results.length)
    : 0;
  const avgGrowth = results.length
    ? Math.round(results.reduce((s, r) => s + r.product.growthRate, 0) / results.length * 10) / 10
    : 0;

  function handleSearch(kw?: string) {
    const k = (kw ?? keyword).trim();
    setActiveKeyword(k);
  }

  function reset() {
    setKeyword('');
    setActiveKeyword('');
  }

  if (showDesign) return <DesignPage onBack={() => setShowDesign(false)} />;

  return (
    <div className="min-h-screen">
      {/* 顶栏 */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/80 border-b border-ink-200">
        <div className="max-w-[1280px] mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-sm">
              <Radar size={18} className="text-white" />
            </div>
            <div>
              <div className="text-[15px] font-semibold text-ink-900 leading-none">蓝海雷达</div>
              <div className="text-[10px] text-ink-400 mt-0.5">AI 电商选品工具</div>
            </div>
          </div>
          <nav className="flex items-center gap-1">
            <span className="hidden md:flex items-center gap-1.5 text-xs text-ink-400 mr-3">
              <Database size={13} /> 1.2k SKU
              <span className="mx-1 text-ink-200">|</span>
              <Zap size={13} className="text-accent-500" /> 算法 v2.1
            </span>
            <button
              onClick={() => setShowDesign(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-ink-600 hover:bg-ink-100 transition-colors"
              aria-label="查看产品设计说明"
            >
              <BookOpen size={13} /> 产品设计说明
            </button>
            <button
              onClick={() => setShowGuide(!showGuide)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${showGuide ? 'bg-primary-50 text-primary-700' : 'text-ink-600 hover:bg-ink-100'}`}
              aria-label={showGuide ? '关闭新手指南' : '打开新手指南'}
              aria-expanded={showGuide}
            >
              <HelpCircle size={13} /> 新手指南
            </button>
            <button
              onClick={() => setShowFeedback(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-ink-600 hover:bg-ink-100 transition-colors"
              aria-label="提交反馈"
            >
              <MessageSquarePlus size={13} /> 反馈
            </button>
          </nav>
        </div>
      </header>

      {/* Hero 搜索区 */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-primary-100/60 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-accent-100/40 rounded-full blur-3xl" />
        <div className="relative max-w-[1280px] mx-auto px-6 pt-10 pb-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-medium mb-4">
              <Sparkles size={13} /> AI 智能选品 · 蓝海机会挖掘
            </span>
            <h1 className="text-[26px] leading-tight font-bold text-ink-900">
              从海量品类中，<span className="text-primary-600">3秒锁定</span>低竞争高毛利蓝海产品
            </h1>
            <p className="text-sm text-ink-500 mt-2">
              输入品类关键词，通过「低竞争 · 高增速 · 高毛利」三维算法筛选潜力商品，点击产品卡片查看竞对看板 + AI推荐理由。
            </p>
          </div>

          <div className="mt-5 max-w-2xl">
            <div className="relative flex items-center group">
              <Search
                size={18}
                className="absolute left-4 text-ink-400 group-focus-within:text-primary-500 transition-colors"
              />
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="输入品类关键词，如：猫砂盆、精华液、折叠椅、花胶..."
                className="w-full h-12 pl-11 pr-28 rounded-xl bg-white border border-ink-200 text-sm text-ink-800 placeholder:text-ink-400 shadow-card focus:outline-none focus:border-primary-400 focus:shadow-glow transition-all"
                aria-label="搜索品类关键词"
              />
              <button
                onClick={() => handleSearch()}
                className="absolute right-1.5 top-1.5 bottom-1.5 px-4 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium transition-colors flex items-center gap-1.5"
                aria-label="开始分析"
              >
                <Sparkles size={14} /> 分析
              </button>
            </div>
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <span className="text-xs text-ink-400">热门：</span>
              {hotKeywords.map((k) => (
                <button
                  key={k}
                  onClick={() => { setKeyword(k); handleSearch(k); }}
                  className="px-2.5 py-1 rounded-md text-xs text-ink-600 bg-white border border-ink-200 hover:border-primary-300 hover:text-primary-600 transition-colors"
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 结果区 */}
      <main className="max-w-[1280px] mx-auto px-6 pb-16">
        {activeKeyword === '' ? (
          <EmptyState />
        ) : (
          <>
            {/* 筛选栏 */}
            <FilterBar config={filterConfig} onChange={setFilterConfig} />

            {results.length === 0 ? (
              <NoResults onReset={reset} keyword={activeKeyword} />
            ) : (
              <>
                {/* 概览栏 */}
                <div className="flex items-center justify-between flex-wrap gap-4 mb-5">
                  <div className="flex items-center gap-2">
                    <Filter size={15} className="text-ink-400" />
                    <span className="text-sm text-ink-700">
                      「<span className="font-semibold text-ink-900">{activeKeyword}</span>」命中{' '}
                      <span className="font-semibold text-ink-900">{results.length}</span> 个产品
                      {rawResults.length !== results.length && (
                        <span className="text-ink-400 ml-1">（筛选后，共 {rawResults.length} 个）</span>
                      )}
                    </span>
                    <button onClick={reset} className="ml-1 inline-flex items-center text-xs text-ink-400 hover:text-ink-600" aria-label="清除搜索">
                      <X size={12} /> 清除
                    </button>
                  </div>
                  <div className="flex items-center gap-4">
                    <Summary label="蓝海产品" value={`${blueCount}`} unit="个" accent="text-accent-600" />
                    <Summary label="平均增速" value={`+${avgGrowth}`} unit="%" accent="text-primary-600" />
                    <Summary label="平均毛利" value={`${avgMargin}`} unit="%" accent="text-warning-600" />
                    <button
                      onClick={() => exportCSV(results, activeKeyword)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-ink-200 bg-white text-xs text-ink-600 hover:border-primary-300 hover:text-primary-600 transition-colors"
                      aria-label="导出搜索结果为CSV文件"
                    >
                      <Download size={12} /> 导出CSV
                    </button>
                  </div>
                </div>

                {/* 产品列表 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {results.map((r, i) => (
                    <ProductCard
                      key={r.product.id}
                      product={r.product}
                      score={r.score}
                      rank={i + 1}
                      onViewCompetitors={() => setCompetitorTarget(r.product)}
                      onViewReason={() => setReasonTarget(r)}
                      onViewPlan={() => setPlanTarget(r.product)}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>

      {/* 页脚 */}
      <footer className="border-t border-ink-200 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 py-5 flex items-center justify-between flex-wrap gap-4">
          <span className="text-xs text-ink-400">蓝海雷达 · AI 电商选品 Demo · 数据仅供演示</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFeedback(true)}
              className="flex items-center gap-1.5 text-xs text-ink-500 hover:text-primary-600 transition-colors"
            >
              <MessageSquarePlus size={13} />
              提交选品需求 / 使用建议
            </button>
            <span className="text-ink-200">|</span>
            <button
              onClick={() => setShowDesign(true)}
              className="flex items-center gap-1.5 text-xs text-ink-500 hover:text-primary-600 transition-colors"
            >
              <BookOpen size={13} /> 产品设计说明
            </button>
          </div>
        </div>
      </footer>

      {/* 浮层：新手指南 */}
      {showGuide && <GuidePanel onClose={() => setShowGuide(false)} />}

      {/* 弹窗：AI 推荐理由 */}
      {reasonTarget && (
        <ReasonModal
          product={reasonTarget.product}
          score={reasonTarget.score}
          onClose={() => setReasonTarget(null)}
        />
      )}

      {/* 弹窗：反馈留言 */}
      {showFeedback && <FeedbackModal onClose={() => setShowFeedback(false)} />}

      {/* 弹窗：竞对看板 */}
      {competitorTarget && (
        <CompetitorModal
          product={competitorTarget}
          onClose={() => setCompetitorTarget(null)}
        />
      )}

      {/* 弹窗：落地计划 */}
      {planTarget && (
        <LandingPlanModal
          product={planTarget}
          onClose={() => setPlanTarget(null)}
        />
      )}
    </div>
  );
}

function Summary({ label, value, unit, accent }: {
  label: string; value: string; unit: string; accent: string;
}) {
  return (
    <div className="flex items-baseline gap-1">
      <span className="text-xs text-ink-400">{label}</span>
      <span className={`text-base font-semibold font-mono ${accent}`}>{value}</span>
      <span className="text-xs text-ink-400">{unit}</span>
    </div>
  );
}

function EmptyState() {
  const examples = [
    { k: '猫砂', desc: '智能猫砂盆赛道' },
    { k: '精华', desc: '抗老精华液品类' },
    { k: '折叠椅', desc: '轻量化折叠椅' },
    { k: '花胶', desc: '即食花胶滋补品' },
  ];
  return (
    <div className="rounded-2xl border border-dashed border-ink-200 bg-white/60 py-16 px-6 text-center mt-6">
      <div className="w-14 h-14 rounded-2xl bg-primary-50 text-primary-500 flex items-center justify-center mx-auto mb-4">
        <Radar size={26} />
      </div>
      <h3 className="text-base font-semibold text-ink-800">开始挖掘你的蓝海机会</h3>
      <p className="text-sm text-ink-400 mt-1.5 max-w-md mx-auto">
        输入品类关键词，AI 将基于本地数据集自动评分排序，为你推荐低竞争、高增速、高毛利的潜力产品。
      </p>
      <div className="mt-6 flex items-center justify-center gap-3 flex-wrap">
        {examples.map((e) => (
          <div key={e.k} className="text-left px-3 py-2 rounded-lg border border-ink-200 bg-white">
            <div className="text-sm font-medium text-ink-800">{e.k}</div>
            <div className="text-[11px] text-ink-400">{e.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NoResults({ onReset }: { onReset: () => void; keyword: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink-200 bg-white/60 py-16 px-6 text-center">
      <div className="w-14 h-14 rounded-2xl bg-warning-50 text-warning-500 flex items-center justify-center mx-auto mb-4">
        <Search size={26} />
      </div>
      <h3 className="text-base font-semibold text-ink-800">筛选条件过严，未找到符合的产品</h3>
      <p className="text-sm text-ink-400 mt-1.5">尝试放宽筛选条件，或更换关键词</p>
      <button
        onClick={onReset}
        className="mt-5 px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors"
      >
        重置搜索
      </button>
    </div>
  );
}
