import rawData from './mock_ecommerce_data.json';
import {
  DATASET_CONFIG,
  DIFFICULTY_THRESHOLDS,
  TAG_THRESHOLDS,
} from './constants';

export type TrendPoint = { m: string; v: number };

export type Competitor = {
  shop: string;
  company: string;
  marketShare: number;
  monthlySales: number;
  avgPrice: number;
  rating: number;
  platform: string;
  region: string;
};

export type Product = {
  id: string;
  category: string;
  name: string;
  monthlySales: number;
  growthRate: number;
  competitorCount: number;
  grossMargin: number;
  avgPrice: number;
  demandIndex: number;
  saturation: number;
  difficulty: '低' | '中' | '高';
  trend: TrendPoint[];
  competitors: Competitor[];
  tags: string[];
};

// 解析百分比字符串，如 "76.27%" -> 76.27，"-15.46%" -> -15.46
function parsePct(s: string): number {
  return parseFloat(s.replace('%', ''));
}

// 基于月销量和增速生成近6个月趋势序列（逆推+正向延伸）
function buildTrend(monthlySales: number, growthRate: number): TrendPoint[] {
  const months = ['1月', '2月', '3月', '4月', '5月', '6月'];
  const monthlyGrowth = growthRate / 100 / 3; // 年同比转换为月环比估算
  return months.map((m, i) => {
    const base = monthlySales * Math.pow(1 - monthlyGrowth, 5 - i);
    const noise = 0.88 + (((i * 7 + 3) % 13) / 13) * 0.24; // 确定性噪声，避免每次渲染变化
    return { m, v: Math.max(1, Math.round(base * noise)) };
  });
}

// 生成模拟竞对列表（基于真实的竞对数量、客单价）
function buildCompetitors(
  competitorCount: number,
  monthlySales: number,
  avgPrice: number,
  category: string
): Competitor[] {
  const n = Math.min(5, competitorCount);
  const platforms = ['天猫', '京东', '抖音', '拼多多', '亚马逊'];
  const regions = ['深圳', '义乌', '杭州', '广州', '上海', '泉州'];
  const suffix = ['旗舰店', '专营店', '科技', '电商', '贸易'];
  const shortCat = category.slice(0, 2);
  return Array.from({ length: n }).map((_, i) => {
    const deterministicRating = 43 + ((i * 11 + category.length * 3) % 25) / 5;
    return {
      shop: `${shortCat}${String.fromCharCode(65 + i)}店`,
      company: `${shortCat}${suffix[i % suffix.length]}`,
      marketShare: Math.round((25 / (i + 1)) * 10) / 10,
      monthlySales: Math.max(10, Math.round(monthlySales * (0.55 - i * 0.07))),
      avgPrice: Math.round(avgPrice * (0.92 + i * 0.04)),
      rating: Math.round(deterministicRating * 10) / 10,
      platform: platforms[i % platforms.length],
      region: regions[(i + category.length) % regions.length],
    };
  });
}

// 根据竞对数量判断进入门槛
function getDifficulty(competitorCount: number): '低' | '中' | '高' {
  if (competitorCount <= DIFFICULTY_THRESHOLDS.low) return '低';
  if (competitorCount <= DIFFICULTY_THRESHOLDS.medium) return '中';
  return '高';
}

// 饱和度：基于竞对数量线性归一化（参考数据集最大约850家）
function getSaturation(competitorCount: number): number {
  return Math.min(DATASET_CONFIG.saturationMax, Math.round((competitorCount / DATASET_CONFIG.maxCompetitors) * 100));
}

// 需求指数：综合销量和增速的归一化值（0-100）
function getDemandIndex(monthlySales: number, growthRate: number): number {
  const salesScore = Math.min(DATASET_CONFIG.demandIndexSalesWeight, (monthlySales / DATASET_CONFIG.demandIndexSalesBase) * DATASET_CONFIG.demandIndexSalesWeight);
  const growthScore = Math.min(DATASET_CONFIG.demandIndexGrowthWeight, Math.max(0, (growthRate / DATASET_CONFIG.demandIndexGrowthBase) * DATASET_CONFIG.demandIndexGrowthWeight));
  return Math.round(salesScore + growthScore);
}

// 自动生成标签
function buildTags(category: string, growthRate: number, competitorCount: number, grossMargin: number): string[] {
  const tags: string[] = [category];
  if (growthRate > TAG_THRESHOLDS.highGrowth) tags.push('高增速');
  else if (growthRate < 0) tags.push('需求下滑');
  if (competitorCount <= TAG_THRESHOLDS.lowCompetition) tags.push('低竞争');
  else if (competitorCount >= TAG_THRESHOLDS.redOcean) tags.push('红海');
  if (grossMargin >= TAG_THRESHOLDS.highMargin) tags.push('高毛利');
  if (grossMargin < TAG_THRESHOLDS.lowMargin) tags.push('毛利薄');
  return tags.slice(0, TAG_THRESHOLDS.maxTags);
}

// 将 JSON 数据集转换为 Product[]
// 按品类分组后，每组取蓝海得分最高的产品代表该品类（避免同品类重复）
// 同时保留所有产品供搜索使用
type RawItem = {
  产品名称: string;
  所属三级品类: string;
  近30天销量: number;
  销量同比增速: string;
  在售商家数量: number;
  平均客单价: number;
  预估毛利率: string;
};

const raw = rawData as RawItem[];

export const dataset: Product[] = raw.map((r, idx) => {
  const growthRate = parsePct(r.销量同比增速);
  const grossMargin = parsePct(r.预估毛利率);
  const competitorCount = r.在售商家数量;
  const monthlySales = r.近30天销量;
  const avgPrice = Math.round(r.平均客单价);
  const category = r.所属三级品类;

  return {
    id: `p${idx}`,
    category,
    name: r.产品名称,
    monthlySales,
    growthRate,
    competitorCount,
    grossMargin,
    avgPrice,
    demandIndex: getDemandIndex(monthlySales, growthRate),
    saturation: getSaturation(competitorCount),
    difficulty: getDifficulty(competitorCount),
    trend: buildTrend(monthlySales, growthRate),
    competitors: buildCompetitors(competitorCount, monthlySales, avgPrice, category),
    tags: buildTags(category, growthRate, competitorCount, grossMargin),
  };
});

export type { RawItem };
export const categoryKeywords = [...new Set(raw.map((r) => r.所属三级品类))];
