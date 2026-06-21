/*
# 创建用户反馈留言表

1. 新建表
  - `feedback`
    - `id`: uuid 主键，自动生成
    - `name`: 留言人姓名（可选）
    - `contact`: 联系方式（可选）
    - `category`: 反馈类型（需求/建议/bug/其他）
    - `content`: 留言内容（必填）
    - `created_at`: 创建时间

2. 安全策略
  - 启用 RLS
  - 允许 anon + authenticated 角色提交和读取（公开反馈看板，无需登录）
*/

CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text,
  contact text,
  category text NOT NULL DEFAULT '建议',
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_feedback" ON feedback;
CREATE POLICY "anon_select_feedback" ON feedback FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_feedback" ON feedback;
CREATE POLICY "anon_insert_feedback" ON feedback FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    content IS NOT NULL
    AND length(trim(content)) > 0
    AND category IN ('需求', '建议', 'bug', '其他')
  );
