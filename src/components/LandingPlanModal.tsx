import { X, Search, FileText, DollarSign, Rocket, Package, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '../data/dataset';

type Props = {
  product: Product;
  onClose: () => void;
};

type PlanData = {
  sourcing: {
    keywords: string[];
    requirements: string[];
  };
  listing: {
    douyinTitle: string;
    pddTitle: string;
    hotKeywords: string[];
  };
  pricing: {
    min: number;
    max: number;
    strategy: string;
  };
  coldStart: {
    step: string;
    detail: string;
  }[];
};

function generatePlan(p: Product): PlanData {
  const catShort = p.category.length > 4 ? p.category.slice(0, 4) : p.category;
  const nameCore = p.name.replace(/[（(].+?[)）]/g, '').trim();
  const priceFloor = Math.round(p.avgPrice * 0.65);
  const priceCeil = Math.round(p.avgPrice * 0.88);
  const costEst = Math.round(p.avgPrice * (1 - p.grossMargin / 100));

  const sourcingKeywordMap: Record<string, string[]> = {
    default: [
      `${nameCore} 厂家直销`,
      `${catShort} 批发 一件代发`,
      `${nameCore} OEM定制`,
      `${catShort} 源头工厂`,
      `${nameCore} 白牌`,
    ],
  };

  const keywords = sourcingKeywordMap.default;

  const requirements: string[] = [];
  if (p.avgPrice < 50) {
    requirements.push('优选支持一件代发的档口，起订量 ≤ 5件');
    requirements.push('确认含运费到仓价格 ≤ ¥' + costEst);
  } else if (p.avgPrice < 200) {
    requirements.push('优选支持小批量混批(10-50件)的工厂');
    requirements.push('确认出厂价含包装不超过 ¥' + costEst);
  } else {
    requirements.push('建议联系源头工厂拿样确认品质后再下单');
    requirements.push('首批建议 20-30件试款，验证市场反馈');
  }
  requirements.push('要求提供质检报告 / 合格证，避免平台下架风险');
  if (p.grossMargin >= 50) {
    requirements.push('该品类毛利空间大，可适当选择品质更优的供应商做差异化');
  }

  const douyinTitle = generateDouyinTitle(p, nameCore, catShort);
  const pddTitle = generatePddTitle(p, nameCore, catShort);
  const hotKws = generateHotKeywords(p, nameCore, catShort);

  const pricingStrategy = p.difficulty === '低'
    ? `该品类竞争门槛低，建议前期用引流款定价(¥${priceFloor})打开销量，后期逐步提价至 ¥${priceCeil}`
    : p.difficulty === '中'
    ? `市场有一定竞争，建议定价略低于头部均价(¥${p.avgPrice})，用 ¥${priceFloor}-¥${priceCeil} 切入中间价格带`
    : `高门槛品类，不建议打价格战。定价 ¥${priceCeil} 左右，突出品质和差异化卖点`;

  const coldStart = generateColdStart(p, priceFloor);

  return {
    sourcing: { keywords, requirements },
    listing: { douyinTitle, pddTitle, hotKeywords: hotKws },
    pricing: { min: priceFloor, max: priceCeil, strategy: pricingStrategy },
    coldStart,
  };
}

function generateDouyinTitle(p: Product, nameCore: string, catShort: string): string {
  const modifiers: string[] = [];
  if (p.growthRate > 50) modifiers.push('爆款');
  if (p.grossMargin >= 50) modifiers.push('高品质');
  if (p.avgPrice < 50) modifiers.push('平价');
  if (p.difficulty === '低') modifiers.push('新手友好');

  const scenes = getCategoryScenes(catShort);
  const mod = modifiers.length > 0 ? modifiers[0] : '热卖';

  return `【${mod}${catShort}】${nameCore} ${scenes[0]} ${scenes[1]} 包邮`;
}

function generatePddTitle(p: Product, nameCore: string, catShort: string): string {
  const scenes = getCategoryScenes(catShort);
  const priceTag = p.avgPrice < 30 ? '9.9起' : p.avgPrice < 100 ? '工厂直销' : '品质保证';
  return `${nameCore} ${scenes[0]} ${priceTag} ${catShort} ${scenes[1]} 包邮`;
}

function generateHotKeywords(p: Product, nameCore: string, catShort: string): string[] {
  const scenes = getCategoryScenes(catShort);
  return [
    nameCore,
    catShort,
    ...scenes.slice(0, 2),
    p.growthRate > 50 ? '新款' : '热卖',
    p.avgPrice < 50 ? '平价好物' : '品质之选',
    '包邮',
    '直发',
  ].slice(0, 6);
}

function getCategoryScenes(cat: string): string[] {
  const map: Record<string, string[]> = {
    '猫砂': ['除臭无尘', '大容量', '结团快', '猫咪用品'],
    '精华': ['抗老修复', '提亮肤色', '补水保湿', '护肤必备'],
    '折叠': ['便携户外', '家用收纳', '轻便小巧', '露营必备'],
    '花胶': ['即食滋补', '胶原养颜', '女性养生', '营养健康'],
    '咖啡': ['浓香醇厚', '办公提神', '速溶便捷', '下午茶'],
    '收纳': ['桌面整理', '大容量', '简约风', '家居好物'],
    '耳机': ['降噪通话', '超长续航', '高音质', '运动佩戴'],
    '手机': ['防摔保护', '超薄透气', '新款适配', '数码配件'],
  };

  for (const [key, scenes] of Object.entries(map)) {
    if (cat.includes(key)) return scenes;
  }
  return ['新款热卖', '品质优选', '性价比高', '厂家直发'];
}

function generateColdStart(p: Product, promotionalPrice: number): { step: string; detail: string }[] {
  if (p.avgPrice < 50) {
    return [
      {
        step: '第1-2天：上架+基础销量破零',
        detail: `将定价设为 ¥${promotionalPrice}(引流价)，找3-5个朋友下单并晒图好评。抖音同步发2条实拍短视频(15秒以内)，展示产品使用场景。`,
      },
      {
        step: '第3-5天：千川/多多搜索小额投流测款',
        detail: `日预算控制在 ¥30-50，抖音用"成交"为目标跑千川，拼多多开搜索推广抢类目长尾词。观察点击率和转化率，点击率>3% 说明主图OK。`,
      },
      {
        step: '第6-7天：优化+放量决策',
        detail: `如果ROI>1.5，将日预算提升至 ¥80-100；如果ROI<1，优化主图/标题后继续测。同时补充3-5条买家秀评价，提升转化信任度。`,
      },
    ];
  }
  if (p.avgPrice < 200) {
    return [
      {
        step: '第1-2天：精细化上架+种草内容',
        detail: `主图突出核心卖点和使用场景，详情页至少8张图。同步在抖音发3条种草视频(展示开箱/使用效果)，小红书发1篇图文笔记。`,
      },
      {
        step: '第3-5天：达人寄样+付费推广',
        detail: `联系3-5个1-5万粉的品类垂直达人寄样合作(佣金20-30%)。同时日投 ¥50-80 千川/搜索推广，重点投放精准长尾关键词。`,
      },
      {
        step: '第6-7天：评价积累+活动报名',
        detail: `确保评价≥10条后报名平台活动(拼多多秒杀/抖音限时闪购)。关注自然流量占比变化，自然流量>30%说明链接权重在提升。`,
      },
    ];
  }
  return [
    {
      step: '第1-2天：品质背书+内容矩阵搭建',
      detail: `高客单品类信任度是关键。上架时突出质检证书、品牌授权、售后保障。拍摄1条专业测评视频+2条使用场景视频。`,
    },
    {
      step: '第3-5天：精准投放+私域引流',
      detail: `千川选"支付ROI"目标，定向25-45岁有消费力人群，日投 ¥100-150。详情页放客服二维码引导加微信，沉淀到私域方便复购。`,
    },
    {
      step: '第6-7天：老客复购+口碑裂变',
      detail: `给已购用户发满意度回访，邀请晒单返现 ¥5-10。微信私域推"老客专享价"促复购。根据7天数据决定是否加大投入。`,
    },
  ];
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      onClick={handleCopy}
      className="shrink-0 w-6 h-6 rounded flex items-center justify-center text-ink-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
      title="复制"
    >
      {copied ? <Check size={12} className="text-accent-500" /> : <Copy size={12} />}
    </button>
  );
}

export function LandingPlanModal({ product: p, onClose }: Props) {
  const plan = generatePlan(p);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[640px] max-h-[90vh] overflow-y-auto scrollbar-thin animate-fade-in-up">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-ink-100 px-6 py-4 flex items-start justify-between rounded-t-2xl z-10">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Rocket size={15} className="text-primary-500" />
              <span className="text-sm font-semibold text-ink-800">新手落地计划 SOP</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-ink-700 font-medium">{p.name}</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-ink-100 text-ink-600">{p.category}</span>
              <span className="text-[11px] text-ink-400">客单价 ¥{p.avgPrice}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-400 hover:bg-ink-100 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Module 1: Sourcing */}
          <section className="rounded-xl border border-ink-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-primary-50/60 border-b border-ink-100">
              <div className="w-6 h-6 rounded-md bg-primary-100 text-primary-600 flex items-center justify-center">
                <Search size={13} />
              </div>
              <span className="text-[13px] font-semibold text-ink-800">1688 货源搜索指南</span>
            </div>
            <div className="px-4 py-3.5 space-y-3">
              <div>
                <div className="text-xs text-ink-500 mb-2">推荐搜索关键词</div>
                <div className="flex flex-wrap gap-1.5">
                  {plan.sourcing.keywords.map((kw) => (
                    <div key={kw} className="flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-md bg-ink-50 border border-ink-100 text-xs text-ink-700">
                      <span>{kw}</span>
                      <CopyButton text={kw} />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs text-ink-500 mb-1.5">找货门槛要求</div>
                <ul className="space-y-1">
                  {plan.sourcing.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-ink-600">
                      <span className="shrink-0 w-4 h-4 rounded bg-accent-50 text-accent-600 flex items-center justify-center text-[10px] font-bold mt-0.5">{i + 1}</span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Module 2: Listing */}
          <section className="rounded-xl border border-ink-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-accent-50/60 border-b border-ink-100">
              <div className="w-6 h-6 rounded-md bg-accent-100 text-accent-600 flex items-center justify-center">
                <FileText size={13} />
              </div>
              <span className="text-[13px] font-semibold text-ink-800">上架标题模板 + 高转化关键词</span>
            </div>
            <div className="px-4 py-3.5 space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-ink-500">抖音标题参考</span>
                  <CopyButton text={plan.listing.douyinTitle} />
                </div>
                <div className="px-3 py-2 rounded-lg bg-ink-50 border border-ink-100 text-xs text-ink-700 leading-relaxed font-medium">
                  {plan.listing.douyinTitle}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-ink-500">拼多多标题参考</span>
                  <CopyButton text={plan.listing.pddTitle} />
                </div>
                <div className="px-3 py-2 rounded-lg bg-ink-50 border border-ink-100 text-xs text-ink-700 leading-relaxed font-medium">
                  {plan.listing.pddTitle}
                </div>
              </div>
              <div>
                <div className="text-xs text-ink-500 mb-1.5">高转化关键词</div>
                <div className="flex flex-wrap gap-1.5">
                  {plan.listing.hotKeywords.map((kw) => (
                    <span key={kw} className="px-2 py-0.5 rounded-md bg-accent-50 border border-accent-100 text-xs text-accent-700 font-medium">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Module 3: Pricing */}
          <section className="rounded-xl border border-ink-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-warning-50/60 border-b border-ink-100">
              <div className="w-6 h-6 rounded-md bg-warning-100 text-warning-600 flex items-center justify-center">
                <DollarSign size={13} />
              </div>
              <span className="text-[13px] font-semibold text-ink-800">新手定价参考</span>
            </div>
            <div className="px-4 py-3.5">
              <div className="flex items-center gap-4 mb-3">
                <div className="flex-1 rounded-lg bg-ink-50 border border-ink-100 px-3 py-2 text-center">
                  <div className="text-[10px] text-ink-400">引流价</div>
                  <div className="text-base font-bold text-primary-600 font-mono">¥{plan.pricing.min}</div>
                </div>
                <div className="text-ink-300 text-xs">~</div>
                <div className="flex-1 rounded-lg bg-ink-50 border border-ink-100 px-3 py-2 text-center">
                  <div className="text-[10px] text-ink-400">正常售价</div>
                  <div className="text-base font-bold text-warning-600 font-mono">¥{plan.pricing.max}</div>
                </div>
                <div className="text-ink-300 text-xs">vs</div>
                <div className="flex-1 rounded-lg bg-ink-50 border border-ink-100 px-3 py-2 text-center">
                  <div className="text-[10px] text-ink-400">市场均价</div>
                  <div className="text-base font-bold text-ink-600 font-mono">¥{p.avgPrice}</div>
                </div>
              </div>
              <p className="text-xs text-ink-600 leading-relaxed">{plan.pricing.strategy}</p>
            </div>
          </section>

          {/* Module 4: Cold Start */}
          <section className="rounded-xl border border-ink-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-primary-50/40 border-b border-ink-100">
              <div className="w-6 h-6 rounded-md bg-primary-100 text-primary-600 flex items-center justify-center">
                <Rocket size={13} />
              </div>
              <span className="text-[13px] font-semibold text-ink-800">前7天冷启动出单 3 步法</span>
            </div>
            <div className="px-4 py-3.5 space-y-3">
              {plan.coldStart.map((s, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="shrink-0 w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-white flex items-center justify-center text-xs font-bold mt-0.5">
                    {i + 1}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-ink-800 mb-0.5">{s.step}</div>
                    <p className="text-xs text-ink-600 leading-relaxed">{s.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-ink-100 bg-ink-50/50 rounded-b-2xl flex items-center justify-between">
          <p className="text-[11px] text-ink-400">
            SOP 基于品类属性自动生成，仅供参考。实际运营请结合平台规则和市场实况调整。
          </p>
          <div className="flex items-center gap-1.5">
            <Package size={11} className="text-ink-300" />
            <span className="text-[10px] text-ink-400">毛利率 {p.grossMargin}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
