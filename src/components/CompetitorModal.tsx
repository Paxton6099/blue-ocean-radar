import { X, TrendingUp, ChevronRight } from 'lucide-react';
import type { Product } from '../data/dataset';
import { CompetitorBoard } from './CompetitorBoard';

type Props = {
  product: Product;
  onClose: () => void;
};

export function CompetitorModal({ product: p, onClose }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 bg-ink-900/50 backdrop-blur-sm animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl animate-fade-in-up mb-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 标题栏 */}
        <div className="sticky top-0 bg-white rounded-t-2xl border-b border-ink-100 px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center">
              <TrendingUp size={16} className="text-primary-600" />
            </div>
            <div>
              <div className="text-sm font-semibold text-ink-800">竞对分析</div>
              <div className="text-xs text-ink-400 flex items-center gap-1">
                <ChevronRight size={11} />
                {p.name}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-400 hover:bg-ink-100 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* 竞对看板 */}
        <div className="p-6">
          <CompetitorBoard competitors={p.competitors} avgPrice={p.avgPrice} />
        </div>
      </div>
    </div>
  );
}
