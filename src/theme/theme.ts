import { Platform } from 'react-native';

export type ThemeMode = 'paper' | 'night';

export interface ThemePalette {
  mode: ThemeMode;
  bg: string;
  card: string;
  surface: string;
  surfaceStrong: string;
  border: string;
  ink: string;
  muted: string;
  subtle: string;
  accent: string;
  accentSoft: string;
  accentInk: string;
  success: string;
  successSoft: string;
  warn: string;
  warnSoft: string;
  danger: string;
  dangerSoft: string;
  tabBg: string;
}

export const PAPER_THEME: ThemePalette = {
  mode: 'paper',
  bg: '#F7F3EC',
  card: '#FFFDF9',
  surface: '#EFEAE0',
  surfaceStrong: '#E5DDD0',
  border: '#E2D9CB',
  ink: '#23201C',
  muted: '#6B635A',
  subtle: '#948B80',
  accent: '#B45536',
  accentSoft: '#F3E3DC',
  accentInk: '#FFFBF7',
  success: '#3F6E52',
  successSoft: '#E3EEE7',
  warn: '#9E6E24',
  warnSoft: '#F5EBD6',
  danger: '#A6423E',
  dangerSoft: '#F4DFDE',
  tabBg: '#FCF9F4',
};

export const NIGHT_THEME: ThemePalette = {
  mode: 'night',
  bg: '#171513',
  card: '#211E1B',
  surface: '#2A2622',
  surfaceStrong: '#342F2A',
  border: '#38322C',
  ink: '#F2ECE3',
  muted: '#A89F93',
  subtle: '#7D7469',
  accent: '#D98262',
  accentSoft: '#3A2821',
  accentInk: '#1A1412',
  success: '#78AD8C',
  successSoft: '#203027',
  warn: '#D8A959',
  warnSoft: '#342A1B',
  danger: '#D97772',
  dangerSoft: '#382221',
  tabBg: '#1D1A17',
};

export function getTheme(mode: ThemeMode): ThemePalette {
  return mode === 'night' ? NIGHT_THEME : PAPER_THEME;
}

export const FONT_SERIF = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  web: 'Georgia, "Times New Roman", serif',
  default: 'serif',
});

export const FONT_SANS = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

export const LEVEL_LABELS: Record<
  'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
  { title: string; subtitle: string; countHint: string }
> = {
  A1: {
    title: 'Sơ cấp',
    subtitle: 'Từ vựng sinh hoạt hằng ngày, câu ngắn gọn dễ nói.',
    countHint: '~600 từ',
  },
  A2: {
    title: 'Cơ bản',
    subtitle: 'Giao tiếp công việc, đi lại và trò chuyện quen thuộc.',
    countHint: '~1.200 từ',
  },
  B1: {
    title: 'Trung cấp',
    subtitle: 'Tự tin trao đổi quan điểm, phỏng vấn và du lịch.',
    countHint: '~2.000 từ',
  },
  B2: {
    title: 'Trên trung cấp',
    subtitle: 'Diễn đạt tự nhiên, đọc báo và thảo luận chuyên sâu.',
    countHint: '~3.200 từ',
  },
  C1: {
    title: 'Nâng cao',
    subtitle: 'Từ sắc thái tinh tế, collocation và lập luận học thuật.',
    countHint: '~4.500 từ',
  },
  C2: {
    title: 'Thành thạo',
    subtitle: 'Thành ngữ, sắc thái văn chương và diễn đạt như người bản xứ.',
    countHint: '~6.000+ từ',
  },
};
