import { useState, useEffect } from 'react';
import { X, Search, FileText, DollarSign, Rocket, Package, Copy, Check, Loader2, AlertCircle } from 'lucide-react';
import type { Product } from '../data/dataset';
import { generateLandingPlan } from '../lib/deepseek';

type Props = {
  product: Product;
  onClose: () => void;
};

type Phase = {
  phase: string;
  items: string[];
};

// 生成模板计划（当没有配置 API 或加载失败时使用）
function generateFallbackPlan(p: Product): Phase[] {
  const priceFloor = Math.round(p.avgPrice * 0.65);
  const priceCeil = Math.round(p.avgPrice * 0.88);

  if (p.avgPrice < 50) {
    return [
      {
        phase: '启动期（1-2周）',
        items: [
          `将定价设为 ¥${priceFloor}(引流价)，找3-5个朋友下单并晒图好评`,
          '抖音同步发2条实拍短视频(15秒以内)，展示产品使用场景',
          '联系1688供应商，要求支持一件代发，起订量≤5件',
        ],
      },
      {
        phase: '成长期（3-8周）',
        items: [
          '日预算控制在 ¥30-50，抖音用"成交"为目标跑千川',
          '拼多多开搜索推广抢类目长尾词，观察点击率和转化率',
          '补充3-5条买家秀评价，提升转化信任度',
          '点击率>3%说明主图OK，逐步提升日预算至¥80-100',
        ],
      },
      {
        phase: '稳定期（9-12周）',
        items: [
          '确保评价≥15条，报名平台活动(拼多多秒杀/抖音限时闪购)',
          '关注自然流量占比变化，>30%说明链接权重在提升',
          '根据ROI决定是否加大投放，或拓展相似品类',
        ],
      },
    ];
  }
  if (p.avgPrice < 200) {
    return [
      {
        phase: '启动期（1-2周）',
        items: [
          '主图突出核心卖点和使用场景，详情页至少8张图',
          '同步在抖音发3条种草视频(展示开箱/使用效果)',
          '小红书发1篇图文笔记进行种草',
          '联系3-5个1-5万粉的品类垂直达人寄样合作',
        ],
      },
      {
        phase: '成长期（3-8周）',
        items: [
          '达人佣金设置20-30%，优先选择带货能力强的达人',
          '日投 ¥50-80 千川/搜索推广，重点投放精准长尾关键词',
          '确保评价≥10条后报名平台活动',
          '关注自然流量占比变化，逐步提升自然流量占比',
        ],
      },
      {
        phase: '稳定期（9-12周）',
        items: [
          '建立稳定的达人合作矩阵',
          '根据数据反馈优化主图和详情页',
          '考虑拓展相关品类或升级产品线',
        ],
      },
    ];
  }
  return [
    {
      phase: '启动期（1-2周）',
      items: [
        '高客单品类信任度是关键，上架时突出质检证书、品牌授权、售后保障',
        '拍摄1条专业测评视频+2条使用场景视频',
        '联系源头工厂拿样确认品质，首批建议20-30件试款',
      ],
    },
    {
      phase: '成长期（3-8周）',
      items: [
        '千川选"支付ROI"目标，定向25-45岁有消费力人群，日投¥100-150',
        '详情页放客服二维码引导加微信，沉淀到私域方便复购',
        '给已购用户发满意度回访，邀请晒单返现¥5-10',
      ],
    },
    {
      phase: '稳定期（9-12周）',
        items: [
          '微信私域推"老客专享价"促复购',
          '根据7天数据决定是否加大投入',
          '建立品牌认知，打造高客单产品的品牌溢价',
        ],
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
  const [plan, setPlan] = useState<Phase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function fetchPlan() {
      try {
        setLoading(true);
        setError(null);

        const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;

        if (!apiKey) {
          // 没有配置 API Key，使用模板
          if (mounted) {
            setPlan(generateFallbackPlan(p));
          }
          return;
        }

        // 调用真实 AI API
        const aiPlan = await generateLandingPlan(p);
        if (mounted) {
          setPlan(aiPlan);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : '加载失败');
          // 降级到模板
          setPlan(generateFallbackPlan(p));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchPlan();

    return () => {
      mounted = false;
    };
  }, [p]);

  // 生成货源关键词
  const nameCore = p.name.replace(/[（(].+?[)）]/g, '').trim();
  const catShort = p.category.length > 4 ? p.category.slice(0, 4) : p.category;
  const priceFloor = Math.round(p.avgPrice * 0.65);
  const priceCeil = Math.round(p.avgPrice * 0.88);
  const costEst = Math.round(p.avgPrice * (1 - p.grossMargin / 100));

  const sourcingKeywords = [
    `${nameCore} 厂家直销`,
    `${catShort} 批发 一件代发`,
    `${nameCore} OEM定制`,
    `${catShort} 源头工厂`,
    `${nameCore} 白牌`,
  ];

  const sourcingRequirements: string[] = [];
  if (p.avgPrice < 50) {
    sourcingRequirements.push('优选支持一件代发的档口，起订量 ≤ 5件');
    sourcingRequirements.push('确认含运费到仓价格 ≤ ¥' + costEst);
  } else if (p.avgPrice < 200) {
    sourcingRequirements.push('优选支持小批量混批(10-50件)的工厂');
    sourcingRequirements.push('确认出厂价含包装不超过 ¥' + costEst);
  } else {
    sourcingRequirements.push('建议联系源头工厂拿样确认品质后再下单');
    sourcingRequirements.push('首批建议 20-30件试款，验证市场反馈');
  }
  sourcingRequirements.push('要求提供质检报告 / 合格证，避免平台下架风险');
  if (p.grossMargin >= 50) {
    sourcingRequirements.push('该品类毛利空间大，可适当选择品质更优的供应商做差异化');
  }

  // 生成标题
  const modifiers: string[] = [];
  if (p.growthRate > 50) modifiers.push('爆款');
  if (p.grossMargin >= 50) modifiers.push('高品质');
  if (p.avgPrice < 50) modifiers.push('平价');
  if (p.difficulty === '低') modifiers.push('新手友好');

  const getCategoryScenes = (cat: string): string[] => {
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
  };

  const scenes = getCategoryScenes(catShort);
  const mod = modifiers.length > 0 ? modifiers[0] : '热卖';
  const douyinTitle = `【${mod}${catShort}】${nameCore} ${scenes[0]} ${scenes[1]} 包邮`;
  const priceTag = p.avgPrice < 30 ? '9.9起' : p.avgPrice < 100 ? '工厂直销' : '品质保证';
  const pddTitle = `${nameCore} ${scenes[0]} ${priceTag} ${catShort} ${scenes[1]} 包邮`;
  const hotKeywords = [
    nameCore,
    catShort,
    ...scenes.slice(0, 2),
    p.growthRate > 50 ? '新款' : '热卖',
    p.avgPrice < 50 ? '平价好物' : '品质之选',
    '包邮',
    '直发',
  ].slice(0, 6);

  const pricingStrategy = p.difficulty === '低'
    ? `该品类竞争门槛低，建议前期用引流款定价(¥${priceFloor})打开销量，后期逐步提价至 ¥${priceCeil}`
    : p.difficulty === '中'
    ? `市场有一定竞争，建议定价略低于头部均价(¥${p.avgPrice})，用 ¥${priceFloor}-¥${priceCeil} 切入中间价格带`
    : `高门槛品类，不建议打价格战。定价 ¥${priceCeil} 左右，突出品质和差异化卖点`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[640px] max-h-[90vh] overflow-y-auto scrollbar-thin animate-fade-in-up">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-ink-100 px-6 py-4 flex items-start justify-between rounded-t-2xl z-10">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Rocket size={15} className="text-primary-500" />
              <span className="text-sm font-semibold text-ink-800">AI 落地计划 SOP</span>
              {loading && <Loader2 size={14} className="text-accent-500 animate-spin" />}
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

        {/* 错误提示 */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-red-50 border border-red-100 flex items-center gap-2">
            <AlertCircle size={16} className="text-red-500 shrink-0" />
            <span className="text-sm text-red-600">{error}</span>
          </div>
        )}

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
                  {sourcingKeywords.map((kw) => (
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
                  {sourcingRequirements.map((req, i) => (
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
                  <CopyButton text={douyinTitle} />
                </div>
                <div className="px-3 py-2 rounded-lg bg-ink-50 border border-ink-100 text-xs text-ink-700 leading-relaxed font-medium">
                  {douyinTitle}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-ink-500">拼多多标题参考</span>
                  <CopyButton text={pddTitle} />
                </div>
                <div className="px-3 py-2 rounded-lg bg-ink-50 border border-ink-100 text-xs text-ink-700 leading-relaxed font-medium">
                  {pddTitle}
                </div>
              </div>
              <div>
                <div className="text-xs text-ink-500 mb-1.5">高转化关键词</div>
                <div className="flex flex-wrap gap-1.5">
                  {hotKeywords.map((kw) => (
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
                  <div className="text-base font-bold text-primary-600 font-mono">¥{priceFloor}</div>
                </div>
                <div className="text-ink-300 text-xs">~</div>
                <div className="flex-1 rounded-lg bg-ink-50 border border-ink-100 px-3 py-2 text-center">
                  <div className="text-[10px] text-ink-400">正常售价</div>
                  <div className="text-base font-bold text-warning-600 font-mono">¥{priceCeil}</div>
                </div>
                <div className="text-ink-300 text-xs">vs</div>
                <div className="flex-1 rounded-lg bg-ink-50 border border-ink-100 px-3 py-2 text-center">
                  <div className="text-[10px] text-ink-400">市场均价</div>
                  <div className="text-base font-bold text-ink-600 font-mono">¥{p.avgPrice}</div>
                </div>
              </div>
              <p className="text-xs text-ink-600 leading-relaxed">{pricingStrategy}</p>
            </div>
          </section>

          {/* Module 4: Cold Start - AI 生成 */}
          <section className="rounded-xl border border-ink-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-primary-50/40 border-b border-ink-100">
              <div className="w-6 h-6 rounded-md bg-primary-100 text-primary-600 flex items-center justify-center">
                <Rocket size={13} />
              </div>
              <span className="text-[13px] font-semibold text-ink-800">落地执行计划（AI 生成）</span>
            </div>
            <div className="px-4 py-3.5 space-y-3">
              {loading ? (
                // 加载骨架屏
                <>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-ink-100 rounded w-1/3 mb-2" />
                      <div className="space-y-2 ml-4">
                        {[1, 2].map((j) => (
                          <div key={j} className="flex items-start gap-2">
                            <div className="w-4 h-4 rounded bg-ink-100 shrink-0 mt-0.5" />
                            <div className="h-3 bg-ink-50 rounded w-full" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </>
              ) : (
                // 真实内容
                plan.map((phase, i) => (
                  <div key={i}>
                    <div className="text-xs font-semibold text-ink-800 mb-2">{phase.phase}</div>
                    <ul className="space-y-2 ml-2">
                      {phase.items.map((item, j) => (
                        <li key={j} className="flex items-start gap-2 text-xs text-ink-600">
                          <span className="shrink-0 w-4 h-4 rounded bg-accent-50 text-accent-600 flex items-center justify-center text-[10px] font-bold mt-0.5">{j + 1}</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-ink-100 bg-ink-50/50 rounded-b-2xl flex items-center justify-between">
          <p className="text-[11px] text-ink-400">
            AI 落地计划由 DeepSeek 大模型生成，仅供参考。实际运营请结合平台规则和市场实况调整。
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
