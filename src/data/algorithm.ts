import { dataset, type Product } from './dataset';
import { SCORING_WEIGHTS, SCORE_THRESHOLDS } from './constants';

// 蓝海评分算法：综合需求增速、竞争饱和度、毛利率三维度加权
// 权重设计：低竞争(40%) + 高增速(35%) + 高毛利(25%)
// 阈值基于真实数据集分布：增速 -30~279%，竞对数 2~850家，毛利率 15~85%

// 各维度归一化评分（0-100）
function scoreCompetition(p: Product): number {
  // saturation 已在 dataset 中归一化为 0-100（基于竞对数/850）
  return Math.max(0, Math.min(100, 100 - p.saturation));
}

function scoreGrowth(p: Product): number {
  // 增速数据集范围约 -30% ~ +280%；100% 以上视为满分，负增速给低分
  if (p.growthRate <= 0) return Math.max(0, 50 + p.growthRate); // 负增速从50向下扣
  return Math.min(100, (p.growthRate / 100) * 100);
}

function scoreMargin(p: Product): number {
  // 数据集毛利率范围 15%~85%；50% 以上高分，线性映射
  return Math.min(100, Math.max(0, (p.grossMargin / 60) * 100));
}

export type ScoreBreakdown = {
  total: number;
  competition: number;
  growth: number;
  margin: number;
  level: '蓝海' | '潜力' | '饱和';
};

export function computeScore(p: Product): ScoreBreakdown {
  const c = scoreCompetition(p);
  const g = scoreGrowth(p);
  const m = scoreMargin(p);
  const total = Math.round(c * SCORING_WEIGHTS.competition + g * SCORING_WEIGHTS.growth + m * SCORING_WEIGHTS.margin);
  const level: ScoreBreakdown['level'] =
    total >= SCORE_THRESHOLDS.blueOcean ? '蓝海' : total >= SCORE_THRESHOLDS.potential ? '潜力' : '饱和';
  return { total, competition: Math.round(c), growth: Math.round(g), margin: Math.round(m), level };
}

// 关键词匹配：品类名、产品名、标签的模糊匹配
export function searchProducts(keyword: string): Product[] {
  const k = keyword.trim().toLowerCase();
  if (!k) return dataset;
  return dataset.filter(
    (p) =>
      p.category.toLowerCase().includes(k) ||
      p.name.toLowerCase().includes(k) ||
      p.tags.some((t) => t.toLowerCase().includes(k))
  );
}

export function rankByBlueOcean(keyword: string): { product: Product; score: ScoreBreakdown }[] {
  const matched = searchProducts(keyword);
  return matched
    .map((product) => ({ product, score: computeScore(product) }))
    .sort((a, b) => b.score.total - a.score.total);
}

// 热门搜索：基于真实品类
export const hotKeywords = ['猫砂', '猫粮', '精华', '折叠椅', '收纳'];
