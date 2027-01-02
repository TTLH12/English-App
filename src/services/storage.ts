import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PersistedState } from '../types';

const STORAGE_KEY = 'lexi_state_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateUserId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `VOCA-${code}`;
}

export function createDefaultState(): PersistedState {
  return {
    version: 1,
    hasOnboarded: false,
    hasAccount: false,
    userId: '',
    displayName: 'Bạn',
    selectedLevel: 'B1',
    accent: 'US',
    themeMode: 'paper',
    dailyGoal: 15,
    reviewedToday: 0,
    lastStudyDate: getTodayKey(),
    streak: 1,
    bookmarks: [],
    recentLookups: [],
    reviews: {},
    mistakes: [],
    completedGrammarIds: [],
    completedReadingIds: [],
    customWords: [],
    customGrammar: [],
    activityHistory: {},
    journalEntries: [],
    friends: [],
    friendMessages: [],
    geminiApiKey: '',
  };
}

export async function loadPersistedState(): Promise<PersistedState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = createDefaultState();
    const merged: PersistedState = {
      ...defaults,
      ...parsed,
      hasAccount: Boolean(parsed.hasAccount && parsed.userId),
      userId:
        typeof parsed.userId === 'string' && parsed.userId.trim()
          ? parsed.userId.trim().toUpperCase()
          : '',
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      recentLookups: Array.isArray(parsed.recentLookups) ? parsed.recentLookups : [],
      reviews: parsed.reviews && typeof parsed.reviews === 'object' ? parsed.reviews : {},
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      completedGrammarIds: Array.isArray(parsed.completedGrammarIds)
        ? parsed.completedGrammarIds
        : [],
      completedReadingIds: Array.isArray(parsed.completedReadingIds)
        ? parsed.completedReadingIds
        : [],
      customWords: Array.isArray(parsed.customWords) ? parsed.customWords : [],
      customGrammar: Array.isArray(parsed.customGrammar) ? parsed.customGrammar : [],
      activityHistory:
        parsed.activityHistory && typeof parsed.activityHistory === 'object'
          ? parsed.activityHistory
          : {},
      journalEntries: Array.isArray(parsed.journalEntries) ? parsed.journalEntries : [],
      friends: Array.isArray(parsed.friends) ? parsed.friends : [],
      friendMessages: Array.isArray(parsed.friendMessages) ? parsed.friendMessages : [],
      geminiApiKey: typeof parsed.geminiApiKey === 'string' ? parsed.geminiApiKey : '',
    };

    // Reset daily counter gracefully if a new day has started
    const today = getTodayKey();
    if (merged.lastStudyDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(yesterday.getDate()).padStart(2, '0')}`;
      merged.streak = merged.lastStudyDate === yKey && merged.reviewedToday > 0 ? merged.streak : 0;
      merged.reviewedToday = 0;
      merged.lastStudyDate = today;
    }

    return merged;
  } catch {
    return createDefaultState();
  }
}

export async function savePersistedState(state: PersistedState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Non-fatal: keep in-memory state running smoothly
  }
}

export async function clearPersistedState(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
