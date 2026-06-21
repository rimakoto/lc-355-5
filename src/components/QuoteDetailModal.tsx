import { useEffect } from 'react';
import { X, Heart, Plus } from 'lucide-react';
import { Quote, Theme, DailyQuote } from '@/types';
import QuoteCard from './QuoteCard';
import { useQuoteStore } from '@/store/useQuoteStore';
import { formatDate } from '@/utils/date';

interface QuoteDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  dailyQuote: DailyQuote | null;
  selectedDate: Date;
  theme: Theme;
  onAddQuote: () => void;
}

export default function QuoteDetailModal({
  isOpen,
  onClose,
  dailyQuote,
  selectedDate,
  theme,
  onAddQuote,
}: QuoteDetailModalProps) {
  const { toggleFavorite, isFavorite, markDateAsViewed } = useQuoteStore();

  useEffect(() => {
    if (isOpen && dailyQuote) {
      markDateAsViewed(selectedDate);
    }
  }, [isOpen, dailyQuote, selectedDate, markDateAsViewed]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div className="relative w-full max-w-xl animate-in fade-in zoom-in duration-300">
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 z-10 p-2 rounded-full bg-white/90 text-stone-600 hover:bg-white transition-colors shadow-lg"
        >
          <X size={20} />
        </button>

        {dailyQuote ? (
          <div className="relative">
            <QuoteCard quote={dailyQuote.quote} theme={theme} showDate={false} size="normal" />
            <div className="mt-4 text-center">
              <p className={`${theme.cardAccent} text-sm mb-4`}>
                {formatDate(selectedDate)}
              </p>
              <button
                onClick={() => toggleFavorite(dailyQuote.quote)}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-full shadow-md hover:shadow-lg transition-all duration-200 ${
                  isFavorite(dailyQuote.quote.id)
                    ? 'bg-rose-500 text-white'
                    : 'bg-white text-stone-700 hover:bg-rose-50'
                }`}
              >
                <Heart size={20} fill={isFavorite(dailyQuote.quote.id) ? 'currentColor' : 'none'} />
                <span>{isFavorite(dailyQuote.quote.id) ? '已收藏' : '收藏'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className={`${theme.cardBg} ${theme.borderStyle} border rounded-2xl shadow-xl p-10 text-center`}>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-stone-100 mb-6">
              <Plus size={32} className="text-stone-400" />
            </div>
            <h3 className={`${theme.cardText} text-xl font-medium mb-2`}>
              {formatDate(selectedDate)}
            </h3>
            <p className={`${theme.cardAccent} text-sm mb-6`}>
              这一天还没有名言记录
            </p>
            <p className={`${theme.cardText} opacity-60 text-sm mb-8`}>
              当天没有打开应用？没关系，手动补充一句你喜欢的话吧
            </p>
            <button
              onClick={onAddQuote}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-stone-800 text-white hover:bg-stone-700 transition-colors"
            >
              <Plus size={20} />
              <span>补充名言</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
