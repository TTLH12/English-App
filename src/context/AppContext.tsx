import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getTheme, type ThemeMode, type ThemePalette } from '../theme/theme';
import type {
  Accent,
  CEFRLevel,
  GrammarLesson,
  JournalEntry,
  MistakeEntry,
  PersistedState,
  SRSRating,
  TabRoute,
  WordEntry,
} from '../types';
import {
  clearPersistedState,
  createDefaultState,
  getTodayKey,
  loadPersistedState,
  savePersistedState,
} from '../services/storage';
import { syncCustomWords } from '../services/dictionary';
import { applySM2 } from '../services/sm2';

interface AppContextValue {
  ready: boolean;
  state: PersistedState;
  theme: ThemePalette;
  route: TabRoute;
  setRoute: (route: TabRoute) => void;
  activeWord: WordEntry | null;
  openWord: (word: WordEntry) => void;
  closeWord: () => void;
  completeOnboarding: (level: CEFRLevel, name?: string) => void;
  setLevel: (level: CEFRLevel) => void;
  setAccent: (accent: Accent) => void;
  toggleTheme: () => void;
  setDailyGoal: (goal: number) => void;
  setDisplayName: (name: string) => void;
  toggleBookmark: (wordId: string) => void;
  reviewWord: (wordId: string, rating: SRSRating, wordLabel?: string, meaningVi?: string) => void;
  addMistake: (entry: Omit<MistakeEntry, 'id' | 'createdAt'>) => void;
  clearMistake: (id: string) => void;
  markGrammarDone: (id: string) => void;
  markReadingDone: (id: string) => void;
  addCustomContent: (words: WordEntry[], grammar: GrammarLesson[]) => void;
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'dateKey' | 'createdAt'>) => void;
  recordPracticeActivity: () => void;
  setGeminiApiKey: (key: string) => void;
  resetAllData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<PersistedState>(createDefaultState);
  const [route, setRoute] = useState<TabRoute>('home');
  const [activeWord, setActiveWord] = useState<WordEntry | null>(null);

  useEffect(() => {
    let mounted = true;
    loadPersistedState().then((loaded) => {
      if (mounted) {
        if (loaded.customWords.length > 0) {
          syncCustomWords(loaded.customWords);
        }
        setState(loaded);
        setReady(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const updateState = useCallback((updater: (prev: PersistedState) => PersistedState) => {
    setState((prev) => {
      const next = updater(prev);
      void savePersistedState(next);
      return next;
    });
  }, []);

  const openWord = useCallback(
    (word: WordEntry) => {
      setActiveWord(word);
      updateState((prev) => ({
        ...prev,
        recentLookups: [word.id, ...prev.recentLookups.filter((id) => id !== word.id)].slice(0, 12),
      }));
    },
    [updateState]
  );

  const closeWord = useCallback(() => setActiveWord(null), []);

  const completeOnboarding = useCallback(
    (level: CEFRLevel, name?: string) => {
      updateState((prev) => ({
        ...prev,
        hasOnboarded: true,
        selectedLevel: level,
        displayName: name?.trim() ? name.trim() : prev.displayName,
      }));
      setRoute('home');
    },
    [updateState]
  );

  const setLevel = useCallback(
    (level: CEFRLevel) => {
      updateState((prev) => ({ ...prev, selectedLevel: level }));
    },
    [updateState]
  );

  const setAccent = useCallback(
    (accent: Accent) => {
      updateState((prev) => ({ ...prev, accent }));
    },
    [updateState]
  );

  const toggleTheme = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      themeMode: (prev.themeMode === 'paper' ? 'night' : 'paper') as ThemeMode,
    }));
  }, [updateState]);

  const setDailyGoal = useCallback(
    (goal: number) => {
      const safe = Math.max(5, Math.min(100, goal));
      updateState((prev) => ({ ...prev, dailyGoal: safe }));
    },
    [updateState]
  );

  const setDisplayName = useCallback(
    (name: string) => {
      updateState((prev) => ({ ...prev, displayName: name.trim() || 'Bạn' }));
    },
    [updateState]
  );

  const toggleBookmark = useCallback(
    (wordId: string) => {
      updateState((prev) => {
        const exists = prev.bookmarks.includes(wordId);
        return {
          ...prev,
          bookmarks: exists
            ? prev.bookmarks.filter((id) => id !== wordId)
            : [wordId, ...prev.bookmarks],
        };
      });
    },
    [updateState]
  );

  const reviewWord = useCallback(
    (wordId: string, rating: SRSRating, wordLabel?: string, meaningVi?: string) => {
      updateState((prev) => {
        const nextProgress = applySM2(prev.reviews[wordId], wordId, rating);
        const today = getTodayKey();
        const isNewDay = prev.lastStudyDate !== today;
        const reviewedToday = isNewDay ? 1 : prev.reviewedToday + 1;
        const streak = prev.reviewedToday === 0 && !isNewDay ? Math.max(1, prev.streak) : prev.streak || 1;

        let mistakes = prev.mistakes;
        if (rating === 'again' && wordLabel && meaningVi) {
          const exists = prev.mistakes.some((m) => m.wordId === wordId && m.kind === 'vocab');
          if (!exists) {
            mistakes = [
              {
                id: `v-${wordId}-${Date.now()}`,
                kind: 'vocab' as const,
                title: wordLabel,
                yourAnswer: 'Chưa nhớ nghĩa',
                betterAnswer: meaningVi,
                noteVi: 'Tự động lưu từ flashcard để bạn ôn lại khi rảnh.',
                createdAt: Date.now(),
                wordId,
              },
              ...prev.mistakes,
            ].slice(0, 60);
          }
        }

        return {
          ...prev,
          lastStudyDate: today,
          reviewedToday,
          streak,
          activityHistory: {
            ...prev.activityHistory,
            [today]: (prev.activityHistory[today] ?? 0) + 1,
          },
          reviews: { ...prev.reviews, [wordId]: nextProgress },
          mistakes,
        };
      });
    },
    [updateState]
  );

  const addMistake = useCallback(
    (entry: Omit<MistakeEntry, 'id' | 'createdAt'>) => {
      updateState((prev) => {
        const duplicate = prev.mistakes.some(
          (m) => m.title === entry.title && m.betterAnswer === entry.betterAnswer
        );
        if (duplicate) return prev;
        return {
          ...prev,
          mistakes: [
            { ...entry, id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, createdAt: Date.now() },
            ...prev.mistakes,
          ].slice(0, 60),
        };
      });
    },
    [updateState]
  );

  const clearMistake = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        mistakes: prev.mistakes.filter((m) => m.id !== id),
      }));
    },
    [updateState]
  );

  const markGrammarDone = useCallback(
    (id: string) => {
      updateState((prev) =>
        prev.completedGrammarIds.includes(id)
          ? prev
          : { ...prev, completedGrammarIds: [...prev.completedGrammarIds, id] }
      );
    },
    [updateState]
  );

  const markReadingDone = useCallback(
    (id: string) => {
      updateState((prev) =>
        prev.completedReadingIds.includes(id)
          ? prev
          : { ...prev, completedReadingIds: [...prev.completedReadingIds, id] }
      );
    },
    [updateState]
  );

  const addCustomContent = useCallback(
    (words: WordEntry[], grammar: GrammarLesson[]) => {
      if (words.length > 0) {
        syncCustomWords(words);
      }
      updateState((prev) => ({
        ...prev,
        customWords: [...words, ...prev.customWords],
        customGrammar: [...grammar, ...prev.customGrammar],
        bookmarks: [
          ...words.slice(0, 50).map((w) => w.id),
          ...prev.bookmarks,
        ],
      }));
    },
    [updateState]
  );

  const addJournalEntry = useCallback(
    (entry: Omit<JournalEntry, 'id' | 'dateKey' | 'createdAt'>) => {
      const today = getTodayKey();
      updateState((prev) => ({
        ...prev,
        lastStudyDate: today,
        reviewedToday: prev.lastStudyDate === today ? prev.reviewedToday + 1 : 1,
        streak: prev.streak || 1,
        activityHistory: {
          ...prev.activityHistory,
          [today]: (prev.activityHistory[today] ?? 0) + 1,
        },
        journalEntries: [
          {
            ...entry,
            id: `j-${Date.now()}`,
            dateKey: today,
            createdAt: Date.now(),
          },
          ...prev.journalEntries,
        ].slice(0, 50),
      }));
    },
    [updateState]
  );

  const recordPracticeActivity = useCallback(() => {
    const today = getTodayKey();
    updateState((prev) => ({
      ...prev,
      lastStudyDate: today,
      reviewedToday: prev.lastStudyDate === today ? prev.reviewedToday + 1 : 1,
      streak: prev.streak || 1,
      activityHistory: {
        ...prev.activityHistory,
        [today]: (prev.activityHistory[today] ?? 0) + 1,
      },
    }));
  }, [updateState]);

  const setGeminiApiKey = useCallback(
    (key: string) => {
      updateState((prev) => ({ ...prev, geminiApiKey: key.trim() }));
    },
    [updateState]
  );

  const resetAllData = useCallback(async () => {
    await clearPersistedState();
    setState(createDefaultState());
    setRoute('home');
  }, []);

  const theme = useMemo(() => getTheme(state.themeMode), [state.themeMode]);

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      state,
      theme,
      route,
      setRoute,
      activeWord,
      openWord,
      closeWord,
      completeOnboarding,
      setLevel,
      setAccent,
      toggleTheme,
      setDailyGoal,
      setDisplayName,
      toggleBookmark,
      reviewWord,
      addMistake,
      clearMistake,
      markGrammarDone,
      markReadingDone,
      addCustomContent,
      addJournalEntry,
      recordPracticeActivity,
      setGeminiApiKey,
      resetAllData,
    }),
    [
      ready,
      state,
      theme,
      route,
      activeWord,
      openWord,
      closeWord,
      completeOnboarding,
      setLevel,
      setAccent,
      toggleTheme,
      setDailyGoal,
      setDisplayName,
      toggleBookmark,
      reviewWord,
      addMistake,
      clearMistake,
      markGrammarDone,
      markReadingDone,
      addCustomContent,
      addJournalEntry,
      recordPracticeActivity,
      setGeminiApiKey,
      resetAllData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
