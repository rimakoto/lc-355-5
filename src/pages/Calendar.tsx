import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Star, Edit3 } from 'lucide-react';
import { useQuoteStore } from '@/store/useQuoteStore';
import { themes } from '@/data/themes';
import { DailyQuote } from '@/types';
import QuoteDetailModal from '@/components/QuoteDetailModal';
import AddQuoteModal from '@/components/AddQuoteModal';

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function truncateText(text: string, maxLength: number = 15): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

export default function Calendar() {
  const { currentTheme, getDailyQuoteForDate, isFavorite, getMonthQuotes, getMonthFavorites } = useQuoteStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const theme = themes[currentTheme];
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthQuotes = useMemo(() => {
    return getMonthQuotes(year, month);
  }, [year, month, getMonthQuotes]);

  const monthFavorites = useMemo(() => {
    return getMonthFavorites(year, month);
  }, [year, month, getMonthFavorites]);

  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const handleDateClick = (day: number) => {
    const date = new Date(year, month, day);
    setSelectedDate(date);
    setDetailModalOpen(true);
  };

  const handleAddQuote = () => {
    setDetailModalOpen(false);
    setAddModalOpen(true);
  };

  const handleAddSuccess = () => {
    setAddModalOpen(false);
    if (selectedDate) {
      setTimeout(() => {
        setDetailModalOpen(true);
      }, 100);
    }
  };

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  const calendarDays = useMemo(() => {
    const days: (number | null)[] = [];
    const firstDay = getFirstDayOfMonth(year, month);
    const daysInMonth = getDaysInMonth(year, month);

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  }, [year, month]);

  const getDailyQuote = (day: number): DailyQuote | null => {
    const date = new Date(year, month, day);
    return getDailyQuoteForDate(date);
  };

  const isToday = (day: number): boolean => {
    return isCurrentMonth && today.getDate() === day;
  };

  return (
    <div className={`min-h-screen ${theme.pageBg} transition-colors duration-500`}>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <header className="flex items-center gap-4 mb-8">
          <Link
            to="/"
            className="p-2 rounded-full bg-white/50 hover:bg-white/80 text-stone-600 transition-all duration-200"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-xl font-medium text-stone-700">名言日历</h1>
            <p className="text-stone-400 text-sm mt-1">
              本月已记录 {monthQuotes.length} 天，收藏 {monthFavorites.length} 句
            </p>
          </div>
        </header>

        <div className={`${theme.cardBg} ${theme.borderStyle} border rounded-2xl shadow-xl overflow-hidden`}>
          <div className="p-6 border-b border-stone-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={prevMonth}
                  className="p-2 rounded-full hover:bg-stone-100 text-stone-600 transition-colors"
                >
                  <ChevronLeft size={24} />
                </button>
                <h2 className={`text-2xl font-medium ${theme.cardText}`}>
                  {year}年 {monthNames[month]}
                </h2>
                <button
                  onClick={nextMonth}
                  className="p-2 rounded-full hover:bg-stone-100 text-stone-600 transition-colors"
                >
                  <ChevronRight size={24} />
                </button>
              </div>
              {!isCurrentMonth && (
                <button
                  onClick={goToToday}
                  className={`px-4 py-2 rounded-full text-sm ${theme.cardAccent} bg-stone-100 hover:bg-stone-200 transition-colors`}
                >
                  今天
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-stone-200">
            {weekDays.map((day) => (
              <div
                key={day}
                className={`py-4 text-center text-sm font-medium ${theme.cardAccent}`}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {calendarDays.map((day, index) => {
              if (day === null) {
                return <div key={`empty-${index}`} className="aspect-square border-b border-r border-stone-100 bg-stone-50/50" />;
              }

              const dailyQuote = getDailyQuote(day);
              const isTodayDate = isToday(day);
              const isFuture = new Date(year, month, day) > new Date(new Date().setHours(0, 0, 0, 0));
              const isFavorited = dailyQuote && isFavorite(dailyQuote.quote.id);

              return (
                <button
                  key={day}
                  onClick={() => !isFuture && handleDateClick(day)}
                  disabled={isFuture}
                  className={`
                    aspect-square border-b border-r border-stone-100 p-2 text-left relative
                    ${isFuture ? 'bg-stone-50/30 cursor-not-allowed' : 'hover:bg-stone-100/50 cursor-pointer transition-colors'}
                    ${isTodayDate ? 'bg-amber-50' : ''}
                  `}
                >
                  <div className="flex items-start justify-between mb-1">
                    <span
                      className={`
                        text-sm font-medium
                        ${isTodayDate ? 'bg-amber-500 text-white w-7 h-7 flex items-center justify-center rounded-full' : theme.cardText}
                        ${isFuture ? 'text-stone-300' : ''}
                      `}
                    >
                      {day}
                    </span>
                    <div className="flex items-center gap-1">
                      {isFavorited && (
                        <Star size={12} className="text-amber-500 fill-amber-500" />
                      )}
                      {dailyQuote?.manuallyAdded && (
                        <Edit3 size={12} className="text-emerald-500" />
                      )}
                    </div>
                  </div>

                  {dailyQuote && !isFuture ? (
                    <p
                      className={`
                        text-xs leading-tight line-clamp-3
                        ${dailyQuote.viewed ? theme.cardText : theme.cardAccent + ' font-medium'}
                      `}
                      style={{ fontFamily: theme.fontFamily }}
                    >
                      {truncateText(dailyQuote.quote.text)}
                    </p>
                  ) : !isFuture ? (
                    <div className={`text-xs ${theme.cardAccent} opacity-40 italic`}>
                      未记录
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-6 text-sm text-stone-500">
          <div className="flex items-center gap-2">
            <Star size={14} className="text-amber-500 fill-amber-500" />
            <span>已收藏</span>
          </div>
          <div className="flex items-center gap-2">
            <Edit3 size={14} className="text-emerald-500" />
            <span>手动补充</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-amber-500" />
            <span>今天</span>
          </div>
        </div>
      </div>

      {selectedDate && (
        <>
          <QuoteDetailModal
            isOpen={detailModalOpen}
            onClose={() => setDetailModalOpen(false)}
            dailyQuote={getDailyQuoteForDate(selectedDate)}
            selectedDate={selectedDate}
            theme={theme}
            onAddQuote={handleAddQuote}
          />
          <AddQuoteModal
            isOpen={addModalOpen}
            onClose={() => setAddModalOpen(false)}
            selectedDate={selectedDate}
            theme={theme}
            onSuccess={handleAddSuccess}
          />
        </>
      )}
    </div>
  );
}
