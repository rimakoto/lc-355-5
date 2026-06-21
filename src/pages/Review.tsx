import { useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Star, Calendar, Heart, Sparkles } from 'lucide-react';
import { useQuoteStore } from '@/store/useQuoteStore';
import { themes } from '@/data/themes';
import { DailyQuote } from '@/types';

export default function Review() {
  const {
    currentTheme,
    getMonthQuotes,
    getMonthFavorites,
    isFavorite,
    toggleFavorite,
    favorites,
  } = useQuoteStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isGenerating, setIsGenerating] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const theme = themes[currentTheme];
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

  const monthQuotes = useMemo(() => {
    return getMonthQuotes(year, month);
  }, [year, month, getMonthQuotes]);

  const monthFavorites = useMemo(() => {
    return getMonthFavorites(year, month);
  }, [year, month, getMonthFavorites]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const coverageRate = Math.round((monthQuotes.length / daysInMonth) * 100);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  const generateLongImage = async () => {
    setIsGenerating(true);
    try {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const padding = 40;
      const cardWidth = 600;
      const cardHeight = 180;
      const cardGap = 20;
      const headerHeight = 200;
      const footerHeight = 100;

      const totalHeight = headerHeight + monthQuotes.length * (cardHeight + cardGap) + footerHeight;
      canvas.width = cardWidth + padding * 2;
      canvas.height = totalHeight;

      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#f5f5f4');
      gradient.addColorStop(1, '#e7e5e4');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#44403c';
      ctx.font = 'bold 36px "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${year}年${monthNames[month]}名言合集`, canvas.width / 2, 80);

      ctx.fillStyle = '#78716c';
      ctx.font = '18px "Noto Serif SC", serif';
      ctx.fillText(
        `共记录 ${monthQuotes.length} 天 · 收藏 ${monthFavorites.length} 句 · 覆盖率 ${coverageRate}%`,
        canvas.width / 2,
        120
      );

      ctx.beginPath();
      ctx.moveTo(padding + 50, 160);
      ctx.lineTo(canvas.width - padding - 50, 160);
      ctx.strokeStyle = '#d6d3d1';
      ctx.lineWidth = 1;
      ctx.stroke();

      monthQuotes.forEach((dailyQuote, index) => {
        const y = headerHeight + index * (cardHeight + cardGap);

        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        roundRect(ctx, padding, y, cardWidth, cardHeight, 16);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        const isFav = isFavorite(dailyQuote.quote.id);
        if (isFav) {
          ctx.fillStyle = '#f59e0b';
          ctx.font = 'bold 14px "Noto Serif SC", serif';
          ctx.textAlign = 'right';
          ctx.fillText('★ 收藏', padding + cardWidth - 20, y + 35);
        }

        ctx.fillStyle = '#a8a29e';
        ctx.font = '14px "Noto Serif SC", serif';
        ctx.textAlign = 'left';
        const dateParts = dailyQuote.date.split('-');
        ctx.fillText(`${dateParts[1]}月${dateParts[2]}日`, padding + 24, y + 35);

        ctx.fillStyle = '#78716c';
        ctx.font = 'italic 48px serif';
        ctx.globalAlpha = 0.15;
        ctx.fillText('「', padding + 24, y + 85);
        ctx.globalAlpha = 1;

        ctx.fillStyle = '#292524';
        ctx.font = '20px "Noto Serif SC", serif';
        const text = dailyQuote.quote.text.length > 28
          ? dailyQuote.quote.text.substring(0, 28) + '...'
          : dailyQuote.quote.text;
        ctx.fillText(text, padding + 60, y + 85);

        ctx.fillStyle = '#a8a29e';
        ctx.font = '16px "Noto Serif SC", serif';
        ctx.textAlign = 'right';
        ctx.fillText(`— ${dailyQuote.quote.author}`, padding + cardWidth - 24, y + 130);
      });

      ctx.fillStyle = '#a8a29e';
      ctx.font = '14px "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText('每日名言 · 记录生活中的智慧', canvas.width / 2, totalHeight - 40);

      const link = document.createElement('a');
      link.download = `${year}年${monthNames[month]}名言合集.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('生成图片失败:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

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
            <h1 className="text-xl font-medium text-stone-700">月份回顾</h1>
            <p className="text-stone-400 text-sm mt-1">
              查看本月名言记录，生成合集长图
            </p>
          </div>
        </header>

        <div className={`${theme.cardBg} ${theme.borderStyle} border rounded-2xl shadow-xl p-6 mb-6`}>
          <div className="flex items-center justify-between mb-6">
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
            <div className="flex items-center gap-2">
              {!isCurrentMonth && (
                <button
                  onClick={goToToday}
                  className={`px-4 py-2 rounded-full text-sm ${theme.cardAccent} bg-stone-100 hover:bg-stone-200 transition-colors`}
                >
                  本月
                </button>
              )}
              <button
                onClick={generateLongImage}
                disabled={isGenerating || monthQuotes.length === 0}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-800 text-white hover:bg-stone-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download size={18} />
                <span>{isGenerating ? '生成中...' : '生成长图'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <Calendar size={20} className="text-blue-500" />
                <span className="text-blue-700 text-sm font-medium">记录天数</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-blue-800">{monthQuotes.length}</span>
                <span className="text-blue-600 text-sm">/ {daysInMonth} 天</span>
              </div>
              <div className="mt-2 h-2 bg-blue-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all duration-500"
                  style={{ width: `${coverageRate}%` }}
                />
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <Star size={20} className="text-amber-500" />
                <span className="text-amber-700 text-sm font-medium">收藏名句</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-amber-800">{monthFavorites.length}</span>
                <span className="text-amber-600 text-sm">句</span>
              </div>
              <p className="mt-2 text-amber-600 text-xs">
                {monthFavorites.length > 0 ? '本月有很多触动你的句子呢' : '还没有收藏，遇到喜欢的就标星吧'}
              </p>
            </div>

            <div className="bg-gradient-to-br from-rose-50 to-rose-100 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <Heart size={20} className="text-rose-500" />
                <span className="text-rose-700 text-sm font-medium">总收藏</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-rose-800">{favorites.length}</span>
                <span className="text-rose-600 text-sm">句</span>
              </div>
              <p className="mt-2 text-rose-600 text-xs">
                日积月累，都是你喜欢的句子
              </p>
            </div>
          </div>
        </div>

        {monthFavorites.length > 0 && (
          <div className={`${theme.cardBg} ${theme.borderStyle} border rounded-2xl shadow-xl p-6 mb-6`}>
            <div className="flex items-center gap-2 mb-6">
              <Sparkles size={20} className="text-amber-500" />
              <h3 className={`text-lg font-medium ${theme.cardText}`}>本月收藏高亮</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {monthFavorites.map((dailyQuote) => (
                <div
                  key={dailyQuote.date}
                  className="relative bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-5 border border-amber-200"
                >
                  <div className="absolute top-3 right-3">
                    <Star size={18} className="text-amber-500 fill-amber-500" />
                  </div>
                  <p className={`text-sm ${theme.cardAccent} mb-3`}>
                    {dailyQuote.date}
                  </p>
                  <p
                    className={`${theme.cardText} leading-relaxed mb-3`}
                    style={{ fontFamily: theme.fontFamily }}
                  >
                    {dailyQuote.quote.text}
                  </p>
                  <p className={`text-right ${theme.cardAccent} text-sm`}>
                    — {dailyQuote.quote.author}
                  </p>
                  <button
                    onClick={() => toggleFavorite(dailyQuote.quote)}
                    className="mt-3 text-xs text-amber-600 hover:text-amber-700 transition-colors"
                  >
                    取消收藏
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {monthQuotes.length > 0 && (
          <div className={`${theme.cardBg} ${theme.borderStyle} border rounded-2xl shadow-xl p-6`}>
            <h3 className={`text-lg font-medium ${theme.cardText} mb-6`}>本月全部名言</h3>
            <div className="space-y-4">
              {monthQuotes.map((dailyQuote) => {
                const isFav = isFavorite(dailyQuote.quote.id);
                return (
                  <div
                    key={dailyQuote.date}
                    className={`flex items-start gap-4 p-4 rounded-xl transition-colors ${
                      isFav ? 'bg-amber-50 border border-amber-200' : 'bg-white/50 hover:bg-white'
                    }`}
                  >
                    <div className="flex-shrink-0 w-16 text-center">
                      <p className={`text-sm font-medium ${theme.cardAccent}`}>
                        {dailyQuote.date.split('-')[1]}月
                      </p>
                      <p className={`text-2xl font-bold ${theme.cardText}`}>
                        {dailyQuote.date.split('-')[2]}
                      </p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`${theme.cardText} leading-relaxed`}
                        style={{ fontFamily: theme.fontFamily }}
                      >
                        {dailyQuote.quote.text}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <p className={`${theme.cardAccent} text-sm`}>
                          — {dailyQuote.quote.author}
                        </p>
                        <div className="flex items-center gap-2">
                          {isFav && (
                            <Star size={14} className="text-amber-500 fill-amber-500" />
                          )}
                          {dailyQuote.manuallyAdded && (
                            <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                              手动补充
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {monthQuotes.length === 0 && (
          <div className={`${theme.cardBg} ${theme.borderStyle} border rounded-2xl shadow-xl p-10 text-center`}>
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-stone-100 mb-6">
              <Calendar size={40} className="text-stone-300" />
            </div>
            <h3 className={`${theme.cardText} text-xl font-medium mb-2`}>本月还没有记录</h3>
            <p className={`${theme.cardAccent} text-sm mb-6`}>
              每天打开应用，自动记录当日名言
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-stone-800 text-white hover:bg-stone-700 transition-colors"
            >
              <span>去看看今天的名言</span>
            </Link>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
