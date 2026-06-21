import { useState } from 'react';
import { X, Send, MessageSquarePlus, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

type Props = { onClose: () => void };

const categories = ['功能需求', '数据建议', 'Bug反馈', '其他'];

export function FeedbackModal({ onClose }: Props) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [category, setCategory] = useState('功能需求');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    if (!content.trim()) { setError('请填写反馈内容'); return; }
    setError('');
    setLoading(true);

    try {
      const { error: err } = await supabase.from('feedback').insert({
        name: name.trim() || null,
        contact: contact.trim() || null,
        category,
        content: content.trim(),
      });

      if (err) {
        // 增强错误处理
        if (err.message.includes('network') || err.message.includes('fetch')) {
          setError('网络连接失败，请检查网络后重试');
        } else if (err.message.includes('permission')) {
          setError('权限不足，无法提交反馈');
        } else {
          setError('提交失败，请稍后重试');
        }
        return;
      }

      setDone(true);
    } catch (error) {
      // 捕获未知错误
      console.error('Feedback submission error:', error);
      setError('发生未知错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[480px] animate-fade-in-up">
        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-ink-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center">
              <MessageSquarePlus size={16} />
            </div>
            <div>
              <div className="text-sm font-semibold text-ink-800">留言与反馈</div>
              <div className="text-[11px] text-ink-400">你的建议会推动产品迭代</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-400 hover:bg-ink-100 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {done ? (
          <div className="flex flex-col items-center py-12 px-6">
            <CheckCircle2 size={40} className="text-accent-500 mb-3" />
            <div className="text-base font-semibold text-ink-800 mb-1">提交成功，感谢你的反馈！</div>
            <p className="text-sm text-ink-500 text-center mb-6">
              你的需求和建议已记录，我会根据反馈优先级持续迭代功能。
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors"
            >
              关闭
            </button>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            {/* 反馈类型 */}
            <div>
              <label className="block text-xs font-medium text-ink-600 mb-1.5">反馈类型</label>
              <div className="flex gap-2 flex-wrap">
                {categories.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      category === c
                        ? 'bg-primary-50 border-primary-300 text-primary-700'
                        : 'bg-white border-ink-200 text-ink-600 hover:border-ink-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* 反馈内容 */}
            <div>
              <label className="block text-xs font-medium text-ink-600 mb-1.5">
                反馈内容 <span className="text-danger-500">*</span>
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                placeholder="描述你的需求、遇到的问题，或对产品的改进建议..."
                className="w-full px-3 py-2.5 rounded-xl border border-ink-200 text-sm text-ink-800 placeholder:text-ink-400 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 resize-none transition-all"
              />
            </div>

            {/* 选填信息 */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-ink-600 mb-1.5">称呼（选填）</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="如：张同学"
                  className="w-full h-9 px-3 rounded-lg border border-ink-200 text-sm text-ink-800 placeholder:text-ink-400 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-600 mb-1.5">联系方式（选填）</label>
                <input
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="邮箱/微信"
                  className="w-full h-9 px-3 rounded-lg border border-ink-200 text-sm text-ink-800 placeholder:text-ink-400 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
                />
              </div>
            </div>

            {error && <p className="text-xs text-danger-600">{error}</p>}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full h-10 rounded-xl bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              {loading ? (
                <span className="animate-pulse">提交中...</span>
              ) : (
                <>
                  <Send size={14} /> 提交反馈
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
