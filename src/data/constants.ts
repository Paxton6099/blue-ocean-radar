/**
 * 蓝海评分算法相关常量
 */

// 评分权重配置
export const SCORING_WEIGHTS = {
  competition: 0.4,  // 竞争维度权重
  growth: 0.35,      // 增速维度权重
  margin: 0.25,      // 毛利维度权重
} as const;

// 评分等级阈值
export const SCORE_THRESHOLDS = {
  blueOcean: 70,     // 蓝海产品阈值
  potential: 45,     // 潜力产品阈值
} as const;

// 数据集相关常量
export const DATASET_CONFIG = {
  maxCompetitors: 850,           // 最大竞对数量参考值
  saturationMax: 95,             // 饱和度最大值
  demandIndexSalesWeight: 60,    // 需求指数-销量权重
  demandIndexGrowthWeight: 40,   // 需求指数-增速权重
  demandIndexSalesBase: 60000,   // 需求指数-销量基数
  demandIndexGrowthBase: 150,    // 需求指数-增速基数
} as const;

// 难度判断阈值
export const DIFFICULTY_THRESHOLDS = {
  low: 30,           // 低门槛阈值
  medium: 150,       // 中门槛阈值
} as const;

// 标签生成阈值
export const TAG_THRESHOLDS = {
  highGrowth: 80,           // 高增速标签阈值
  lowCompetition: 20,       // 低竞争标签阈值
  redOcean: 400,            // 红海标签阈值
  highMargin: 60,           // 高毛利标签阈值
  lowMargin: 30,            // 低毛利标签阈值
  maxTags: 4,               // 最大标签数量
} as const;

// 增速评分相关常量
export const GROWTH_SCORING = {
  baseScore: 50,      // 负增速基础分
  maxScore: 100,      // 最高分
  fullScoreThreshold: 100,  // 满分阈值
} as const;

// 毛利评分相关常量
export const MARGIN_SCORING = {
  baseValue: 60,      // 毛利基准值
  maxScore: 100,      // 最高分
} as const;

// 筛选默认值
export const DEFAULT_FILTER_CONFIG = {
  minGrowth: 0,
  maxCompetitors: 850,
  minMargin: 0,
} as const;
