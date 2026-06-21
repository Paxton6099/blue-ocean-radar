import { useState } from 'react';
import { HelpCircle, ChevronDown, Waves, TrendingUp, Users, DollarSign, X } from 'lucide-react';

type Props = {
  onClose: () => void;
};

const sections = [
  {
    icon: Waves,
    color: 'text-primary-600',
    bg: 'bg-primary-50',
    title: '什么是蓝海产品？',
    content:
      '蓝海产品指在某一细分市场中，竞争者少、需求真实且持续增长的商品。相对于"红海"（大量商家厮杀、利润极低），蓝海意味着你可以用较少的成本进入，获得相对稳定的利润空间。',
  },
  {
    icon: TrendingUp,
    color: 'text-accent-600',
    bg: 'bg-accent-50',
    title: '维度一：增速（越高越好）',
    content:
      '衡量某品类近3个月销量环比涨幅。增速>30%说明市场处于扩张期，仍有大量新增用户在寻找该类产品，你入场后不需要"抢"别人的用户，而是服务新增需求。',
  },
  {
    icon: Users,
    color: 'text-warning-600',
    bg: 'bg-warning-50',
    title: '维度二：竞争度（越低越好）',
    content:
      '当前平台上售卖同类产品的在售商家数量。竞对数越少，意味着消费者的可选空间有限，你的产品被看见的概率更高，获客成本相应也更低。',
  },
  {
    icon: DollarSign,
    color: 'text-danger-600',
    bg: 'bg-danger-50',
    title: '维度三：毛利率（越高越稳）',
    content:
      '扣除采购、运营、快递成本后，每单实际赚到的利润比例。毛利率>40%才能在广告、退货、运营等损耗后还有余地。低毛利产品走量辛苦且抗风险能力差。',
  },
];

function Section({ s }: { s: typeof sections[0] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-ink-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-ink-50 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className={`w-7 h-7 rounded-lg ${s.bg} ${s.color} flex items-center justify-center`}>
            <s.icon size={14} />
          </div>
          <span className="text-[13px] font-medium text-ink-800">{s.title}</span>
        </div>
        <ChevronDown
          size={14}
          className={`text-ink-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="px-4 pb-3 text-[13px] text-ink-600 leading-relaxed bg-ink-50/40">
          {s.content}
        </div>
      )}
    </div>
  );
}

export function GuidePanel({ onClose }: Props) {
  return (
    <div className="fixed right-4 top-1/2 -translate-y-1/2 z-20 w-72 bg-white rounded-2xl border border-ink-200 shadow-card-hover animate-fade-in-up">
      <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-ink-100">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center">
            <HelpCircle size={15} />
          </div>
          <div>
            <div className="text-[13px] font-semibold text-ink-800">新手指南</div>
            <div className="text-[10px] text-ink-400">选品核心逻辑</div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-6 h-6 rounded flex items-center justify-center text-ink-400 hover:bg-ink-100 transition-colors"
        >
          <X size={13} />
        </button>
      </div>
      <div className="p-3 space-y-2">
        {sections.map((s, i) => <Section key={i} s={s} />)}
      </div>
      <div className="px-4 pb-4">
        <div className="rounded-xl bg-primary-50 border border-primary-100 px-3 py-2.5 text-[12px] text-primary-700 leading-relaxed">
          <strong>快速入门：</strong>在搜索框输入你熟悉的品类（如"宠物""家居"），蓝海雷达会自动帮你找出得分最高的潜力产品。
        </div>
      </div>
    </div>
  );
}
