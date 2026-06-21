import type { Product, ScoreBreakdown } from '../data/algorithm';

const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

// DeepSeek API 调用
export async function callDeepSeekAI(messages: { role: string; content: string }[]): Promise<string> {
  const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;

  if (!apiKey) {
    throw new Error('请先配置 DeepSeek API Key');
  }

  const response = await fetch(DEEPSEEK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages,
      temperature: 0.7,
      max_tokens: 1000,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `API 请求失败: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
}

// 生成选品推荐理由
export async function generateAIRecommendation(
  product: Product,
  score: ScoreBreakdown
): Promise<{ title: string; body: string }[]> {
  const profit = Math.round(product.avgPrice * (product.grossMargin / 100));

  const messages = [
    {
      role: 'system',
      content: `你是一个专业的电商选品分析师。请根据产品数据，用专业的视角生成3条选品推荐理由。

要求：
1. 每条理由包含标题（10字内）和详细说明（80-120字）
2. 从市场需求、竞争格局、利润空间三个维度分析
3. 语言专业但易懂，突出数据的商业价值
4. 不要重复，不要说废话，直接给出核心价值点
5. 用 Markdown 格式输出，格式如下：
   ### 标题1
   详细说明...

   ### 标题2
   详细说明...

   ### 标题3
   详细说明...`,
    },
    {
      role: 'user',
      content: `产品名称：${product.name}
品类：${product.category}
销量增速：${product.growthRate}%
在售商家数：${product.competitorCount}家
市场饱和度：${product.saturation}/100
参考客单价：¥${product.avgPrice}
预估单件毛利：¥${profit}
毛利率：${product.grossMargin}%
进入门槛：${product.difficulty}
蓝海指数：${score.total}分（${score.level}）

请生成3条专业的选品推荐理由。`,
    },
  ];

  const content = await callDeepSeekAI(messages);
  return parseRecommendationResponse(content);
}

// 解析 AI 返回的推荐理由
function parseRecommendationResponse(content: string): { title: string; body: string }[] {
  const results: { title: string; body: string }[] = [];
  const sections = content.split(/###\s*/).filter(Boolean);

  for (const section of sections) {
    const lines = section.trim().split('\n');
    if (lines.length >= 2) {
      const title = lines[0].trim();
      const body = lines.slice(1).join('\n').trim();
      if (title && body) {
        results.push({ title, body });
      }
    }
  }

  // 如果解析失败，返回降级内容
  if (results.length === 0) {
    return [
      { title: '数据加载中', body: 'AI 分析服务暂时不可用，请稍后重试。' },
    ];
  }

  return results;
}

// 生成落地执行计划
export async function generateLandingPlan(
  product: Product
): Promise<{ phase: string; items: string[] }[]> {
  const messages = [
    {
      role: 'system',
      content: `你是一个资深的电商运营专家。请为选品制定一份详细的落地执行计划。

要求：
1. 分3个阶段：启动期(1-2周)、成长期(3-8周)、稳定期(9-12周)
2. 每个阶段给出具体的执行要点（3-5条）
3. 结合产品特点，给出有针对性的建议
4. 语言简洁专业，可操作性强
5. 用 Markdown 格式输出：
   ## 启动期（1-2周）
   - 要点1
   - 要点2
   
   ## 成长期（3-8周）
   - 要点1
   - 要点2
   
   ## 稳定期（9-12周）
   - 要点1
   - 要点2`,
    },
    {
      role: 'user',
      content: `产品名称：${product.name}
品类：${product.category}
参考客单价：¥${product.avgPrice}
毛利率：${product.grossMargin}%
进入门槛：${product.difficulty}
在售商家数：${product.competitorCount}家

请制定一份12周的落地执行计划。`,
    },
  ];

  const content = await callDeepSeekAI(messages);
  return parseLandingPlanResponse(content);
}

// 解析 AI 返回的落地计划
function parseLandingPlanResponse(content: string): { phase: string; items: string[] }[] {
  const phases: { phase: string; items: string[] }[] = [];
  const sections = content.split(/##\s*/).filter(Boolean);

  for (const section of sections) {
    const lines = section.trim().split('\n');
    if (lines.length >= 2) {
      const phaseName = lines[0].trim();
      const items = lines
        .slice(1)
        .join('\n')
        .split(/-\s*/)
        .filter(Boolean)
        .map((item) => item.trim());

      if (phaseName && items.length > 0) {
        phases.push({ phase: phaseName, items });
      }
    }
  }

  // 如果解析失败，返回默认计划
  if (phases.length === 0) {
    return [
      { phase: '启动期（1-2周）', items: ['完成市场调研', '确定供应商', '准备基础资料'] },
      { phase: '成长期（3-8周）', items: ['上架产品', '基础销量积累', '优化运营策略'] },
      { phase: '稳定期（9-12周）', items: ['稳定出单', '拓展品类', '建立品牌认知'] },
    ];
  }

  return phases;
}
