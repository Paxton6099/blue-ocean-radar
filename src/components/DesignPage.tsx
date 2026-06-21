import {
  ArrowLeft,
  Target,
  Users,
  Layers,
  Database,
  GitBranch,
  CheckCircle2,
  Clock,
  Circle,
} from 'lucide-react';

type Props = { onBack: () => void };

const painPoints = [
  {
    user: '初级电商创业者',
    pain: '想入场电商但不知道选什么产品，打开市场盲目搜索，没有数据支撑，选错了赔钱',
    freq: '极高',
  },
  {
    user: '有选品经验的卖家',
    pain: '靠人工翻数据效率太低，想快速扫描多品类，找出仍然有窗口期的细分蓝海品',
    freq: '高',
  },
  {
    user: '电商运营团队',
    pain: '需要将选品报告可视化呈现给老板，现有工具不够直观，数据说服力弱',
    freq: '中',
  },
];

type RoadmapItem = { phase: string; title: string; items: string[]; status: 'done' | 'in_progress' | 'planned' };
const roadmap: RoadmapItem[] = [
  {
    phase: 'v1.0',
    title: '核心选品引擎',
    status: 'done',
    items: [
      '本地数据集构建（12 SKU × 10品类）',
      '三维蓝海评分算法（竞争40% + 增速35% + 毛利25%）',
      '关键词匹配 + 结果排序',
      '销量趋势SVG折线图',
      '竞对店铺/公司看板',
    ],
  },
  {
    phase: 'v1.1',
    title: '体验深化',
    status: 'done',
    items: [
      '自定义筛选规则（增速/竞对数/毛利率）',
      'AI 推荐理由弹窗（3条通俗化解读）',
      '新手引导面板（选品核心维度科普）',
      '一键导出CSV功能',
      '反馈留言入口（Supabase持久化）',
    ],
  },
  {
    phase: 'v1.2',
    title: '数据对接',
    status: 'planned',
    items: [
      '接入真实电商平台数据API',
      '数据自动更新（每周刷新）',
      '更多品类覆盖（扩展至100+品类）',
      '历史搜索记录',
    ],
  },
  {
    phase: 'v2.0',
    title: 'AI 深度分析',
    status: 'planned',
    items: [
      '接入大语言模型，生成深度选品报告',
      '竞对打法分析（定价/主图/标题策略）',
      '供应链推荐（1688精准匹配）',
      '选品决策看板（多产品对比）',
    ],
  },
];

const dataSources = [
  { name: '销量趋势数据', source: '基于真实市场趋势的模拟序列（±15%随机浮动）', type: '演示数据' },
  { name: '竞对数量', source: '参考2024年Q4主流平台同类SKU统计区间', type: '参考数据' },
  { name: '毛利率', source: '综合供应链成本、平台佣金、运营费用估算', type: '估算数据' },
  { name: '竞对店铺信息', source: '虚构店铺名称与公司信息，结构参考真实数据', type: '演示数据' },
];

const statusStyle = {
  done: { icon: CheckCircle2, label: '已完成', cls: 'text-accent-600 bg-accent-50 border-accent-200' },
  in_progress: { icon: Clock, label: '进行中', cls: 'text-primary-600 bg-primary-50 border-primary-200' },
  planned: { icon: Circle, label: '规划中', cls: 'text-ink-500 bg-ink-50 border-ink-200' },
};

function RoadmapCard({ item }: { item: RoadmapItem }) {
  const s = statusStyle[item.status];
  return (
    <div className={`rounded-xl border p-4 ${item.status === 'done' ? 'border-accent-100 bg-accent-50/20' : item.status === 'in_progress' ? 'border-primary-100 bg-primary-50/20' : 'border-ink-200 bg-white'}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-xs font-mono text-ink-400 mb-0.5">{item.phase}</div>
          <div className="text-sm font-semibold text-ink-800">{item.title}</div>
        </div>
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium ${s.cls}`}>
          <s.icon size={11} />{s.label}
        </span>
      </div>
      <ul className="space-y-1.5">
        {item.items.map((it) => (
          <li key={it} className="flex items-start gap-2 text-xs text-ink-600">
            <span className={`mt-0.5 w-1.5 h-1.5 rounded-full shrink-0 ${item.status === 'done' ? 'bg-accent-500' : item.status === 'in_progress' ? 'bg-primary-500' : 'bg-ink-300'}`} />
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DesignPage({ onBack }: Props) {
  return (
    <div className="min-h-screen bg-ink-50">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-ink-200">
        <div className="max-w-[960px] mx-auto px-6 h-14 flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-800 transition-colors"
          >
            <ArrowLeft size={16} /> 返回选品工具
          </button>
          <span className="text-ink-300">/</span>
          <span className="text-sm font-medium text-ink-800">产品设计说明</span>
        </div>
      </div>

      <div className="max-w-[960px] mx-auto px-6 py-10 space-y-10">
        {/* 封面 */}
        <div className="rounded-2xl bg-gradient-to-br from-primary-600 to-primary-800 text-white p-8">
          <div className="text-xs font-mono opacity-70 mb-2">PRODUCT DESIGN DOC v1.1</div>
          <h1 className="text-2xl font-bold mb-2">蓝海雷达 · AI电商选品工具</h1>
          <p className="text-sm text-white/80 max-w-lg leading-relaxed">
            面向初级至中级电商创业者的选品决策工具，通过三维蓝海评分算法将复杂的市场数据转化为直观的选品建议，降低决策门槛，提高入场成功率。
          </p>
          <div className="flex gap-4 mt-5 text-xs text-white/70">
            <span>设计周期：2周</span>
            <span>·</span>
            <span>目标用户：初级电商创业者</span>
            <span>·</span>
            <span>定位：选品决策辅助 Demo</span>
          </div>
        </div>

        {/* 用户痛点 */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-danger-50 text-danger-600 flex items-center justify-center">
              <Users size={16} />
            </div>
            <h2 className="text-base font-semibold text-ink-900">用户痛点调研</h2>
          </div>
          <div className="space-y-3">
            {painPoints.map((p, i) => (
              <div key={i} className="rounded-xl border border-ink-200 bg-white p-4 flex items-start gap-4">
                <div className="shrink-0 text-xs font-bold text-ink-400 font-mono w-5">0{i + 1}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[13px] font-semibold text-ink-800">{p.user}</span>
                    <span className={`text-[11px] px-1.5 py-0.5 rounded ${p.freq === '极高' ? 'bg-danger-50 text-danger-600' : p.freq === '高' ? 'bg-warning-50 text-warning-600' : 'bg-ink-100 text-ink-600'}`}>
                      频率 {p.freq}
                    </span>
                  </div>
                  <p className="text-sm text-ink-600">{p.pain}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-xl bg-ink-50 border border-ink-200 px-4 py-3 text-sm text-ink-600">
            <strong className="text-ink-800">核心结论：</strong>用户核心诉求是「快速找到风险低、利润高的产品」，而非深度分析数据——因此工具设计方向是<strong>降低理解门槛 + 加速决策</strong>，而不是堆叠数据面板。
          </div>
        </section>

        {/* 核心功能设计逻辑 */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center">
              <Target size={16} />
            </div>
            <h2 className="text-base font-semibold text-ink-900">核心功能设计逻辑</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: '搜索即结果',
                desc: '用户输入品类关键词后，系统直接返回排序好的蓝海产品列表，无需额外操作。降低新用户上手门槛。',
                color: 'border-primary-200 bg-primary-50/30',
              },
              {
                title: '算法可解释',
                desc: '每张产品卡片展示三维评分依据（低竞争/高增速/高毛利），用户知道为什么某产品得高分，建立信任感。',
                color: 'border-accent-200 bg-accent-50/30',
              },
              {
                title: '渐进式披露',
                desc: '默认展示核心指标，点击卡片展开竞对看板+推荐理由，避免首屏信息过载，符合用户决策节奏。',
                color: 'border-warning-200 bg-warning-50/30',
              },
            ].map((c) => (
              <div key={c.title} className={`rounded-xl border p-4 ${c.color}`}>
                <div className="text-sm font-semibold text-ink-800 mb-2">{c.title}</div>
                <p className="text-xs text-ink-600 leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Roadmap */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-accent-50 text-accent-600 flex items-center justify-center">
              <GitBranch size={16} />
            </div>
            <h2 className="text-base font-semibold text-ink-900">功能 Roadmap</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roadmap.map((item) => (
              <RoadmapCard key={item.phase} item={item} />
            ))}
          </div>
        </section>

        {/* 数据来源 */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-ink-100 text-ink-600 flex items-center justify-center">
              <Database size={16} />
            </div>
            <h2 className="text-base font-semibold text-ink-900">数据集来源说明</h2>
          </div>
          <div className="rounded-xl border border-ink-200 overflow-hidden bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-ink-400 bg-ink-50 border-b border-ink-100">
                  <th className="px-5 py-2.5 text-left font-medium">数据字段</th>
                  <th className="px-4 py-2.5 text-left font-medium">说明</th>
                  <th className="px-5 py-2.5 text-left font-medium">数据性质</th>
                </tr>
              </thead>
              <tbody>
                {dataSources.map((d, i) => (
                  <tr key={i} className="border-t border-ink-100 hover:bg-ink-50/40 transition-colors">
                    <td className="px-5 py-3 text-[13px] font-medium text-ink-700">{d.name}</td>
                    <td className="px-4 py-3 text-xs text-ink-500">{d.source}</td>
                    <td className="px-5 py-3">
                      <span className={`text-[11px] px-2 py-0.5 rounded ${d.type === '演示数据' ? 'bg-ink-100 text-ink-600' : d.type === '参考数据' ? 'bg-primary-50 text-primary-700' : 'bg-warning-50 text-warning-600'}`}>
                        {d.type}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-ink-400 mt-2 px-1">
            当前为 Demo 版本，数据均为本地演示数据。v1.2 版本将对接真实电商平台数据 API，实现每周自动更新。
          </p>
        </section>

        {/* 算法说明 */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-warning-50 text-warning-600 flex items-center justify-center">
              <Layers size={16} />
            </div>
            <h2 className="text-base font-semibold text-ink-900">蓝海评分算法说明</h2>
          </div>
          <div className="rounded-xl border border-ink-200 bg-white p-5">
            <div className="font-mono text-sm text-ink-700 bg-ink-50 rounded-lg p-4 mb-4 leading-loose">
              <div className="text-ink-400 text-xs mb-2">// 蓝海指数 = 三维加权求和</div>
              蓝海指数 = 竞争得分 × 0.40 + 增速得分 × 0.35 + 毛利得分 × 0.25
              <div className="mt-3 space-y-1 text-xs text-ink-500">
                <div>竞争得分 = 100 − 饱和度（饱和度越低 → 得分越高）</div>
                <div>增速得分 = min(growthRate / 60 × 100, 100)</div>
                <div>毛利得分 = min(grossMargin / 50 × 100, 100)</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              {[
                { range: '≥ 70', level: '蓝海', color: 'bg-accent-50 text-accent-700 border-accent-200' },
                { range: '50–69', level: '潜力', color: 'bg-primary-50 text-primary-700 border-primary-200' },
                { range: '< 50', level: '饱和', color: 'bg-danger-50 text-danger-700 border-danger-200' },
              ].map((g) => (
                <div key={g.level} className={`rounded-lg border py-2.5 ${g.color}`}>
                  <div className="font-bold font-mono text-base">{g.range}</div>
                  <div className="mt-0.5">{g.level}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="border-t border-ink-200 bg-white py-4 text-center text-xs text-ink-400">
        蓝海雷达 · 产品设计说明文档 v1.1 · 仅供求职作品集展示
      </div>
    </div>
  );
}
