import { useState } from 'react';
import { X, Check } from 'lucide-react';
import { Theme } from '@/types';
import { useQuoteStore } from '@/store/useQuoteStore';
import { formatDate } from '@/utils/date';

interface AddQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date;
  theme: Theme;
  onSuccess?: () => void;
}

export default function AddQuoteModal({
  isOpen,
  onClose,
  selectedDate,
  theme,
  onSuccess,
}: AddQuoteModalProps) {
  const { addCustomQuote } = useQuoteStore();
  const [text, setText] = useState('');
  const [author, setAuthor] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!text.trim()) {
      setError('请输入名言内容');
      return;
    }

    if (!author.trim()) {
      setError('请输入作者');
      return;
    }

    addCustomQuote(selectedDate, text.trim(), author.trim());
    setText('');
    setAuthor('');
    onClose();
    onSuccess?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div
        className={`relative w-full max-w-md ${theme.cardBg} ${theme.borderStyle} border rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-300`}
      >
        <div className={`${theme.cardText} p-6 border-b ${theme.borderStyle}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-medium">补充名言</h3>
              <p className={`${theme.cardAccent} text-sm mt-1`}>
                {formatDate(selectedDate)}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-black/5 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className={`block ${theme.cardText} text-sm font-medium mb-2`}>
              名言内容
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="写下你喜欢的句子..."
              rows={4}
              className={`w-full px-4 py-3 rounded-xl border ${theme.borderStyle} ${theme.cardText} placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-400/20 resize-none bg-white/50`}
              style={{ fontFamily: theme.fontFamily }}
            />
          </div>

          <div>
            <label className={`block ${theme.cardText} text-sm font-medium mb-2`}>
              作者
            </label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="作者名称"
              className={`w-full px-4 py-3 rounded-xl border ${theme.borderStyle} ${theme.cardText} placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-400/20 bg-white/50`}
              style={{ fontFamily: theme.fontFamily }}
            />
          </div>

          {error && (
            <p className="text-rose-500 text-sm">{error}</p>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-stone-800 text-white hover:bg-stone-700 transition-colors font-medium"
          >
            <Check size={20} />
            <span>保存</span>
          </button>
        </form>
      </div>
    </div>
  );
}
