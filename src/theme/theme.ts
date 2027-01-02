import { Platform } from 'react-native';

export type ThemeMode = 'paper' | 'night';

export interface ThemePalette {
  mode: ThemeMode;
  bg: string;
  bgGradientWeb: string;
  orbOne: string;
  orbTwo: string;
  orbThree: string;
  card: string;
  cardHighlight: string;
  surface: string;
  surfaceStrong: string;
  border: string;
  borderGlow: string;
  ink: string;
  muted: string;
  subtle: string;
  accent: string;
  accentAlt: string;
  accentSoft: string;
  accentInk: string;
  aqua: string;
  aquaSoft: string;
  success: string;
  successSoft: string;
  warn: string;
  warnSoft: string;
  danger: string;
  dangerSoft: string;
  tabBg: string;
  shadowColor: string;
}

// Light frosted-glass iridescent palette (inspired by TidyTacts)
export const PAPER_THEME: ThemePalette = {
  mode: 'paper',
  bg: '#E8ECF7',
  bgGradientWeb:
    'radial-gradient(circle at 12% 14%, rgba(255, 224, 214, 0.75) 0%, transparent 45%), radial-gradient(circle at 86% 18%, rgba(164, 226, 255, 0.68) 0%, transparent 46%), radial-gradient(circle at 80% 82%, rgba(196, 174, 255, 0.58) 0%, transparent 50%), radial-gradient(circle at 18% 85%, rgba(160, 240, 230, 0.52) 0%, transparent 45%), linear-gradient(145deg, #ECE8F3 0%, #E1ECF8 50%, #E6EAF6 100%)',
  orbOne: 'rgba(255, 208, 224, 0.45)',
  orbTwo: 'rgba(130, 224, 242, 0.42)',
  orbThree: 'rgba(166, 138, 255, 0.38)',
  card: 'rgba(255, 255, 255, 0.56)',
  cardHighlight: 'rgba(255, 255, 255, 0.78)',
  surface: 'rgba(255, 255, 255, 0.42)',
  surfaceStrong: 'rgba(255, 255, 255, 0.66)',
  border: 'rgba(255, 255, 255, 0.78)',
  borderGlow: 'rgba(132, 102, 255, 0.55)',
  ink: '#1E1B2E',
  muted: '#4D4B66',
  subtle: '#777594',
  accent: '#7C5CFF',
  accentAlt: '#38D4C8',
  accentSoft: 'rgba(124, 92, 255, 0.14)',
  accentInk: '#FFFFFF',
  aqua: '#1BB5AE',
  aquaSoft: 'rgba(56, 212, 200, 0.18)',
  success: '#178A68',
  successSoft: 'rgba(46, 204, 152, 0.18)',
  warn: '#B06A14',
  warnSoft: 'rgba(247, 186, 84, 0.22)',
  danger: '#C23D54',
  dangerSoft: 'rgba(235, 92, 118, 0.18)',
  tabBg: 'rgba(255, 255, 255, 0.62)',
  shadowColor: 'rgba(84, 76, 148, 0.22)',
};

// Deep midnight iridescent glass palette
export const NIGHT_THEME: ThemePalette = {
  mode: 'night',
  bg: '#11101E',
  bgGradientWeb:
    'radial-gradient(circle at 12% 15%, rgba(124, 92, 255, 0.28) 0%, transparent 45%), radial-gradient(circle at 86% 20%, rgba(56, 212, 200, 0.22) 0%, transparent 46%), radial-gradient(circle at 80% 82%, rgba(208, 112, 255, 0.22) 0%, transparent 50%), linear-gradient(155deg, #100F1D 0%, #16182B 55%, #111324 100%)',
  orbOne: 'rgba(124, 92, 255, 0.26)',
  orbTwo: 'rgba(56, 212, 200, 0.20)',
  orbThree: 'rgba(214, 112, 255, 0.20)',
  card: 'rgba(28, 27, 48, 0.62)',
  cardHighlight: 'rgba(42, 40, 72, 0.72)',
  surface: 'rgba(255, 255, 255, 0.08)',
  surfaceStrong: 'rgba(255, 255, 255, 0.14)',
  border: 'rgba(255, 255, 255, 0.18)',
  borderGlow: 'rgba(148, 122, 255, 0.65)',
  ink: '#F4F3FF',
  muted: '#B8B6D6',
  subtle: '#8B89AD',
  accent: '#9A7CFF',
  accentAlt: '#48E0D4',
  accentSoft: 'rgba(154, 124, 255, 0.22)',
  accentInk: '#FFFFFF',
  aqua: '#48E0D4',
  aquaSoft: 'rgba(72, 224, 212, 0.2)',
  success: '#5EE3B5',
  successSoft: 'rgba(94, 227, 181, 0.18)',
  warn: '#F5C469',
  warnSoft: 'rgba(245, 196, 105, 0.18)',
  danger: '#FF8599',
  dangerSoft: 'rgba(255, 133, 153, 0.18)',
  tabBg: 'rgba(20, 19, 36, 0.72)',
  shadowColor: 'rgba(0, 0, 0, 0.45)',
};

export function getTheme(mode: ThemeMode): ThemePalette {
  return mode === 'night' ? NIGHT_THEME : PAPER_THEME;
}

export const FONT_SERIF = Platform.select({
  ios: 'System',
  android: 'sans-serif-medium',
  web: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

export const FONT_SANS = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  web: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

export const GLASS_BLUR_WEB =
  Platform.OS === 'web'
    ? ({ backdropFilter: 'blur(18px) saturate(140%)', WebkitBackdropFilter: 'blur(18px) saturate(140%)' } as object)
    : {};

export const LEVEL_LABELS: Record<
  'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
  { title: string; subtitle: string; countHint: string }
> = {
  A1: {
    title: 'Sơ cấp',
    subtitle: 'Từ vựng sinh hoạt hằng ngày, câu ngắn gọn dễ nói.',
    countHint: '~1.050 từ',
  },
  A2: {
    title: 'Cơ bản',
    subtitle: 'Giao tiếp công việc, đi lại và trò chuyện quen thuộc.',
    countHint: '~1.200 từ',
  },
  B1: {
    title: 'Trung cấp',
    subtitle: 'Tự tin trao đổi quan điểm, phỏng vấn và du lịch.',
    countHint: '~2.080 từ',
  },
  B2: {
    title: 'Trên trung cấp',
    subtitle: 'Diễn đạt tự nhiên, đọc báo và thảo luận chuyên sâu.',
    countHint: '~2.380 từ',
  },
  C1: {
    title: 'Nâng cao',
    subtitle: 'Từ sắc thái tinh tế, collocation và lập luận học thuật.',
    countHint: '~880 từ',
  },
  C2: {
    title: 'Thành thạo',
    subtitle: 'Thành ngữ, sắc thái văn chương và diễn đạt như người bản xứ.',
    countHint: '~830 từ',
  },
};
