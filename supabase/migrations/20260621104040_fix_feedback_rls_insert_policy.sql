DROP POLICY IF EXISTS "anon_insert_feedback" ON public.feedback;
CREATE POLICY "anon_insert_feedback" ON public.feedback FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    content IS NOT NULL
    AND length(trim(content)) > 0
    AND category IN ('需求', '建议', 'bug', '其他')
  );
