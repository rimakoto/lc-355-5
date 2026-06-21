import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Quote, ThemeId, DailyQuote } from '@/types';
import { getQuoteOfDay, getRandomQuote, quotes } from '@/data/quotes';
import { themes } from '@/data/themes';

function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface QuoteState {
  currentQuote: Quote;
  favorites: Quote[];
  currentTheme: ThemeId;
  dailyQuotes: Record<string, DailyQuote>;
  setCurrentQuote: (quote: Quote) => void;
  setRandomQuote: () => void;
  toggleFavorite: (quote: Quote) => void;
  removeFavorite: (quoteId: string) => void;
  isFavorite: (quoteId: string) => boolean;
  setTheme: (themeId: ThemeId) => void;
  getQuoteForDate: (date: Date) => Quote | null;
  getDailyQuoteForDate: (date: Date) => DailyQuote | null;
  addCustomQuote: (date: Date, text: string, author: string) => void;
  markDateAsViewed: (date: Date) => void;
  getMonthQuotes: (year: number, month: number) => DailyQuote[];
  getMonthFavorites: (year: number, month: number) => DailyQuote[];
  ensureTodayQuote: () => void;
}

export const useQuoteStore = create<QuoteState>()(
  persist(
    (set, get) => ({
      currentQuote: getQuoteOfDay(new Date()),
      favorites: [],
      currentTheme: 'minimal',
      dailyQuotes: {},

      setCurrentQuote: (quote) => set({ currentQuote: quote }),

      setRandomQuote: () => {
        const currentId = get().currentQuote.id;
        let newQuote = getRandomQuote();
        while (newQuote.id === currentId && quotes.length > 1) {
          newQuote = getRandomQuote();
        }
        set({ currentQuote: newQuote });
      },

      toggleFavorite: (quote) => {
        const favorites = get().favorites;
        const exists = favorites.some((q) => q.id === quote.id);
        if (exists) {
          set({ favorites: favorites.filter((q) => q.id !== quote.id) });
        } else {
          set({ favorites: [...favorites, quote] });
        }
      },

      removeFavorite: (quoteId) => {
        set({ favorites: get().favorites.filter((q) => q.id !== quoteId) });
      },

      isFavorite: (quoteId) => {
        return get().favorites.some((q) => q.id === quoteId);
      },

      setTheme: (themeId) => {
        if (themes[themeId]) {
          set({ currentTheme: themeId });
        }
      },

      ensureTodayQuote: () => {
        const today = new Date();
        const dateKey = formatDateKey(today);
        const dailyQuotes = get().dailyQuotes;

        if (!dailyQuotes[dateKey]) {
          const quote = getQuoteOfDay(today);
          set({
            dailyQuotes: {
              ...dailyQuotes,
              [dateKey]: {
                date: dateKey,
                quote,
                viewed: false,
              },
            },
          });
        }
      },

      getQuoteForDate: (date) => {
        const dateKey = formatDateKey(date);
        const dailyQuote = get().dailyQuotes[dateKey];
        return dailyQuote ? dailyQuote.quote : null;
      },

      getDailyQuoteForDate: (date) => {
        const dateKey = formatDateKey(date);
        return get().dailyQuotes[dateKey] || null;
      },

      addCustomQuote: (date, text, author) => {
        const dateKey = formatDateKey(date);
        const dailyQuotes = get().dailyQuotes;
        const customQuote: Quote = {
          id: `custom-${Date.now()}`,
          text,
          author,
          isCustom: true,
        };

        set({
          dailyQuotes: {
            ...dailyQuotes,
            [dateKey]: {
              date: dateKey,
              quote: customQuote,
              viewed: true,
              manuallyAdded: true,
            },
          },
        });
      },

      markDateAsViewed: (date) => {
        const dateKey = formatDateKey(date);
        const dailyQuotes = get().dailyQuotes;
        const dailyQuote = dailyQuotes[dateKey];

        if (dailyQuote && !dailyQuote.viewed) {
          set({
            dailyQuotes: {
              ...dailyQuotes,
              [dateKey]: {
                ...dailyQuote,
                viewed: true,
              },
            },
          });
        }
      },

      getMonthQuotes: (year, month) => {
        const dailyQuotes = get().dailyQuotes;
        const result: DailyQuote[] = [];
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        for (let day = 1; day <= daysInMonth; day++) {
          const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          if (dailyQuotes[dateKey]) {
            result.push(dailyQuotes[dateKey]);
          }
        }

        return result;
      },

      getMonthFavorites: (year, month) => {
        const monthQuotes = get().getMonthQuotes(year, month);
        const favorites = get().favorites;
        return monthQuotes.filter((dq) =>
          favorites.some((f) => f.id === dq.quote.id)
        );
      },
    }),
    {
      name: 'quote-storage',
      partialize: (state) => ({
        favorites: state.favorites,
        currentTheme: state.currentTheme,
        dailyQuotes: state.dailyQuotes,
      }),
    }
  )
);
