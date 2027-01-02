import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getTheme, type ThemeMode, type ThemePalette } from '../theme/theme';
import type {
  Accent,
  CEFRLevel,
  FriendEntry,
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
  generateUserId,
  getTodayKey,
  loadPersistedState,
  savePersistedState,
} from '../services/storage';
import { syncCustomWords } from '../services/dictionary';
import { applySM2 } from '../services/sm2';
import { loadCloudProgress, saveCloudProgress, upsertSocialProfile } from '../services/socialApi';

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
  createAccount: (name: string) => string;
  addFriend: (id: string, name: string, level: CEFRLevel) => { ok: boolean; error?: string };
  removeFriend: (id: string) => void;
  sendFriendMessage: (friendId: string, text: string, sender?: 'me' | 'friend') => void;
  setGeminiApiKey: (key: string) => void;
  syncToCloud: () => Promise<{ ok: boolean; msg: string }>;
  restoreFromCloud: () => Promise<{ ok: boolean; msg: string }>;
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

  const createAccount = useCallback(
    (name: string): string => {
      const cleanName = name.trim() || state.displayName || 'Bạn';
      const newId = state.userId || generateUserId();
      updateState((prev) => ({
        ...prev,
        hasAccount: true,
        userId: prev.userId || newId,
        displayName: cleanName,
      }));
      return newId;
    },
    [state.displayName, state.userId, updateState]
  );

  const addFriend = useCallback(
    (rawId: string, rawName: string, level: CEFRLevel): { ok: boolean; error?: string } => {
      const cleanId = rawId.trim().toUpperCase();
      const cleanName = rawName.trim();
      if (!/^VOCA-[A-Z0-9]{4}$/.test(cleanId)) {
        return { ok: false, error: 'Mã ID phải có dạng VOCA-XXXX (vd: VOCA-8H2Q).' };
      }
      if (!cleanName) {
        return { ok: false, error: 'Vui lòng nhập tên bạn học để dễ nhận diện.' };
      }
      if (cleanId === state.userId) {
        return { ok: false, error: 'Bạn không thể tự kết bạn với mã ID của chính mình.' };
      }
      if (state.friends.some((f) => f.id === cleanId)) {
        return { ok: false, error: 'Người này đã có trong danh sách bạn bè.' };
      }
      const friend: FriendEntry = {
        id: cleanId,
        name: cleanName,
        level,
        addedAt: Date.now(),
      };
      updateState((prev) => ({
        ...prev,
        friends: [friend, ...prev.friends],
        friendMessages: [
          {
            id: `fm-hi-${Date.now()}`,
            friendId: cleanId,
            sender: 'friend',
            text: `Hi ${prev.displayName}! Let's practice English together.`,
            createdAt: Date.now(),
          },
          ...prev.friendMessages,
        ],
      }));
      return { ok: true };
    },
    [state.friends, state.userId, updateState]
  );

  const removeFriend = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        friends: prev.friends.filter((f) => f.id !== id),
        friendMessages: prev.friendMessages.filter((m) => m.friendId !== id),
      }));
    },
    [updateState]
  );

  const sendFriendMessage = useCallback(
    (friendId: string, text: string, sender: 'me' | 'friend' = 'me') => {
      const clean = text.trim();
      if (!clean) return;
      updateState((prev) => ({
        ...prev,
        friendMessages: [
          ...prev.friendMessages,
          {
            id: `fm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            friendId,
            sender,
            text: clean,
            createdAt: Date.now(),
          },
        ].slice(-120),
      }));
    },
    [updateState]
  );

  const setGeminiApiKey = useCallback(
    (key: string) => {
      updateState((prev) => ({ ...prev, geminiApiKey: key.trim() }));
    },
    [updateState]
  );

  const buildProgressSnapshot = useCallback(
    (s: PersistedState): Record<string, unknown> => ({
      selectedLevel: s.selectedLevel,
      accent: s.accent,
      dailyGoal: s.dailyGoal,
      themeMode: s.themeMode,
      streak: s.streak,
      reviewedToday: s.reviewedToday,
      lastStudyDate: s.lastStudyDate,
      activityHistory: s.activityHistory,
      reviews: s.reviews,
      bookmarks: s.bookmarks,
      mistakes: s.mistakes,
      completedGrammarIds: s.completedGrammarIds,
      completedReadingIds: s.completedReadingIds,
      journalEntries: s.journalEntries,
      customWords: s.customWords.slice(0, 200),
      customGrammar: s.customGrammar.slice(0, 50),
    }),
    []
  );

  // Auto-save progress to Supabase (debounced) when account ID exists
  useEffect(() => {
    if (!ready || !state.hasAccount || !state.userId) return;
    const timer = setTimeout(() => {
      void saveCloudProgress(state.userId, buildProgressSnapshot(state)).catch(() => {});
    }, 3500);
    return () => clearTimeout(timer);
  }, [
    ready,
    state.hasAccount,
    state.userId,
    state.selectedLevel,
    state.reviews,
    state.bookmarks,
    state.mistakes,
    state.completedGrammarIds,
    state.completedReadingIds,
    state.journalEntries,
    state.reviewedToday,
    state.streak,
    buildProgressSnapshot,
    state,
  ]);

  const syncToCloud = useCallback(async (): Promise<{ ok: boolean; msg: string }> => {
    if (!state.hasAccount || !state.userId) {
      return { ok: false, msg: 'Cần tạo mã ID ở mục Bạn bè & ID trước khi đồng bộ.' };
    }
    try {
      await upsertSocialProfile(state.userId, state.displayName, state.selectedLevel);
      await saveCloudProgress(state.userId, buildProgressSnapshot(state));
      return { ok: true, msg: 'Đã lưu tiến độ học lên đám mây.' };
    } catch {
      return { ok: false, msg: 'Không kết nối được máy chủ. Thử lại khi có mạng.' };
    }
  }, [buildProgressSnapshot, state]);

  const restoreFromCloud = useCallback(async (): Promise<{ ok: boolean; msg: string }> => {
    if (!state.hasAccount || !state.userId) {
      return { ok: false, msg: 'Cần tạo mã ID ở mục Bạn bè & ID trước.' };
    }
    try {
      const row = await loadCloudProgress(state.userId);
      if (!row || !row.progress_json) {
        return { ok: false, msg: 'Chưa có bản sao lưu nào trên đám mây cho ID này.' };
      }
      const p = row.progress_json as Partial<PersistedState>;
      updateState((prev) => {
        const next: PersistedState = {
          ...prev,
          selectedLevel: (p.selectedLevel as CEFRLevel) || prev.selectedLevel,
          accent: (p.accent as Accent) || prev.accent,
          dailyGoal: typeof p.dailyGoal === 'number' ? p.dailyGoal : prev.dailyGoal,
          streak: Math.max(prev.streak, typeof p.streak === 'number' ? p.streak : 0),
          reviewedToday: typeof p.reviewedToday === 'number' ? p.reviewedToday : prev.reviewedToday,
          lastStudyDate: p.lastStudyDate || prev.lastStudyDate,
          activityHistory: { ...prev.activityHistory, ...(p.activityHistory || {}) },
          reviews: { ...prev.reviews, ...(p.reviews || {}) },
          bookmarks: Array.from(new Set([...(p.bookmarks || []), ...prev.bookmarks])),
          mistakes: (p.mistakes && p.mistakes.length > 0 ? p.mistakes : prev.mistakes).slice(0, 60),
          completedGrammarIds: Array.from(
            new Set([...(p.completedGrammarIds || []), ...prev.completedGrammarIds])
          ),
          completedReadingIds: Array.from(
            new Set([...(p.completedReadingIds || []), ...prev.completedReadingIds])
          ),
          journalEntries:
            p.journalEntries && p.journalEntries.length > prev.journalEntries.length
              ? p.journalEntries
              : prev.journalEntries,
          customWords:
            p.customWords && p.customWords.length > prev.customWords.length
              ? p.customWords
              : prev.customWords,
          customGrammar:
            p.customGrammar && p.customGrammar.length > prev.customGrammar.length
              ? p.customGrammar
              : prev.customGrammar,
        };
        if (next.customWords.length > 0) syncCustomWords(next.customWords);
        return next;
      });
      return { ok: true, msg: 'Đã khôi phục tiến độ từ đám mây!' };
    } catch {
      return { ok: false, msg: 'Lỗi tải dữ liệu. Kiểm tra kết nối mạng.' };
    }
  }, [state.hasAccount, state.userId, updateState]);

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
      createAccount,
      addFriend,
      removeFriend,
      sendFriendMessage,
      setGeminiApiKey,
      syncToCloud,
      restoreFromCloud,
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
      createAccount,
      addFriend,
      removeFriend,
      sendFriendMessage,
      setGeminiApiKey,
      syncToCloud,
      restoreFromCloud,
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
