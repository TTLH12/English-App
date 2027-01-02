import type { ThemeMode } from '../theme/theme';

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type Accent = 'UK' | 'US';
export type Register = 'thân mật' | 'trung tính' | 'trang trọng';
export type SRSRating = 'again' | 'hard' | 'good' | 'easy';
export type TabRoute =
  | 'home'
  | 'dictionary'
  | 'vocabulary'
  | 'speak'
  | 'read'
  | 'grammar'
  | 'practice'
  | 'social'
  | 'duo'
  | 'assistant'
  | 'import'
  | 'profile';

export interface WordExample {
  en: string;
  vi: string;
  source?: string;
}

export interface WordEntry {
  id: string;
  word: string;
  pos: string; // danh từ, động từ, tính từ...
  level: CEFRLevel;
  ipaUk: string;
  ipaUs: string;
  meaningVi: string;
  nuanceVi: string;
  register: Register;
  collocations: string[];
  wordFamily?: string[];
  examples: WordExample[];
  vietlishTip?: string;
  inflections?: string[]; // enables tapping went -> go, studies -> study
  synonyms?: string[];
  audioUrl?: string; // optional cached human/neural audio URL
}

export interface ReviewProgress {
  wordId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number; // epoch ms
  lastReviewedAt: number;
  lapses: number;
}

export interface MistakeEntry {
  id: string;
  kind: 'vocab' | 'grammar' | 'speaking';
  title: string;
  yourAnswer: string;
  betterAnswer: string;
  noteVi: string;
  createdAt: number;
  wordId?: string;
}

export interface ReadingSentence {
  en: string;
  vi: string;
}

export interface ReadingLesson {
  id: string;
  title: string;
  subtitle: string;
  level: CEFRLevel;
  category: 'Đời sống' | 'Công việc' | 'Câu chuyện' | 'Hội thoại';
  durationLabel: string;
  sentences: ReadingSentence[];
}

export interface SpeakingTurn {
  id: string;
  speaker: 'partner' | 'you';
  name: string;
  text: string;
  vi: string;
  naturalTip?: string;
}

export interface SpeakingScenario {
  id: string;
  title: string;
  context: string;
  level: CEFRLevel;
  partnerName: string;
  partnerRole: string;
  turns: SpeakingTurn[];
  freePrompts: Array<{
    partnerSays: string;
    partnerVi: string;
    sampleNatural: string;
    hintKeywords: string[];
  }>;
}

export interface GrammarQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
}

export interface GrammarLesson {
  id: string;
  title: string;
  level: CEFRLevel;
  tag: string;
  summaryVi: string;
  commonMistakeVi: string;
  naturalExample: {
    wrong: string;
    right: string;
    why: string;
  };
  points: string[];
  quiz: GrammarQuestion[];
}

export interface PlacementQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  weight: number; // 1 = A1/A2, 2 = B1/B2, 3 = C1/C2
}

export interface JournalEntry {
  id: string;
  dateKey: string;
  promptEn: string;
  text: string;
  wordCount: number;
  feedbackVi: string;
  createdAt: number;
}

export interface FriendEntry {
  id: string; // e.g. VOCA-8H2Q
  name: string;
  level: CEFRLevel;
  addedAt: number;
}

export interface FriendMessage {
  id: string;
  friendId: string;
  sender: 'me' | 'friend';
  text: string;
  createdAt: number;
}

export interface PersistedState {
  version: number;
  hasOnboarded: boolean;
  hasAccount: boolean; // explicit account creation by name to unlock Social & Duo
  userId: string; // unique local ID e.g. VOCA-4K9M
  displayName: string;
  selectedLevel: CEFRLevel;
  accent: Accent;
  themeMode: ThemeMode;
  dailyGoal: number;
  reviewedToday: number;
  lastStudyDate: string; // YYYY-MM-DD
  streak: number;
  bookmarks: string[];
  recentLookups: string[];
  reviews: Record<string, ReviewProgress>;
  mistakes: MistakeEntry[];
  completedGrammarIds: string[];
  completedReadingIds: string[];
  customWords: WordEntry[];
  customGrammar: GrammarLesson[];
  activityHistory: Record<string, number>;
  journalEntries: JournalEntry[];
  friends: FriendEntry[];
  friendMessages: FriendMessage[];
  geminiApiKey?: string;
}
