import { Platform } from 'react-native';

export type ThemeMode = 'paper' | 'night';

export interface ThemePalette {
  mode: ThemeMode;
  bg: string;
  bgGradientWeb: string;
  orbOne: string;
  orbTwo: string;
  orbThree: string;
  orbFour: string;
  card: string;
  cardHighlight: string;
  cardSheenTop: string;
  cardRimTop: string;
  cardRimBottom: string;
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
  glassBoxShadowWeb: string;
  btnSolidShadowWeb: string;
  btnSoftShadowWeb: string;
}

// Mirror-glass iridescent palette modeled closely after TidyTacts
export const PAPER_THEME: ThemePalette = {
  mode: 'paper',
  bg: '#DFE4F2',
  bgGradientWeb:
    'radial-gradient(circle at 10% 8%, #FFE2D2 0%, rgba(255,226,210,0) 42%), radial-gradient(circle at 88% 12%, #B5DCFF 0%, rgba(181,220,255,0) 44%), radial-gradient(circle at 78% 80%, #C6B4FF 0%, rgba(198,180,255,0) 48%), radial-gradient(circle at 14% 86%, #A6F3EB 0%, rgba(166,243,235,0) 44%), linear-gradient(145deg, #F0E6EA 0%, #D9E6F6 50%, #D6E0F5 100%)',
  orbOne: 'rgba(255, 210, 194, 0.72)',
  orbTwo: 'rgba(128, 224, 248, 0.62)',
  orbThree: 'rgba(162, 130, 255, 0.56)',
  orbFour: 'rgba(98, 232, 216, 0.50)',
  card: 'rgba(255, 255, 255, 0.34)',
  cardHighlight: 'rgba(255, 255, 255, 0.58)',
  cardSheenTop: 'rgba(255, 255, 255, 0.55)',
  cardRimTop: 'rgba(255, 255, 255, 0.96)',
  cardRimBottom: 'rgba(122, 196, 255, 0.60)',
  surface: 'rgba(255, 255, 255, 0.28)',
  surfaceStrong: 'rgba(255, 255, 255, 0.54)',
  border: 'rgba(255, 255, 255, 0.88)',
  borderGlow: 'rgba(130, 102, 255, 0.72)',
  ink: '#18162B',
  muted: '#42405C',
  subtle: '#656484',
  accent: '#7D5BFF',
  accentAlt: '#36D6CB',
  accentSoft: 'rgba(125, 91, 255, 0.16)',
  accentInk: '#FFFFFF',
  aqua: '#14AFA8',
  aquaSoft: 'rgba(54, 214, 203, 0.26)',
  success: '#128562',
  successSoft: 'rgba(46, 204, 152, 0.22)',
  warn: '#A8620F',
  warnSoft: 'rgba(247, 186, 84, 0.26)',
  danger: '#BD344E',
  dangerSoft: 'rgba(235, 92, 118, 0.22)',
  tabBg: 'rgba(255, 255, 255, 0.44)',
  shadowColor: 'rgba(72, 62, 134, 0.28)',
  glassBoxShadowWeb:
    '0 14px 36px rgba(84, 72, 152, 0.20), 0 2px 6px rgba(84, 72, 152, 0.08), inset 0 2px 2px rgba(255, 255, 255, 0.92), inset 2px 0 3px rgba(255, 255, 255, 0.72), inset 0 -4px 14px rgba(122, 198, 255, 0.34), inset -2px -2px 10px rgba(176, 138, 255, 0.24)',
  btnSolidShadowWeb:
    '0 10px 26px rgba(125, 91, 255, 0.42), inset 0 2px 2px rgba(255, 255, 255, 0.72), inset 0 -4px 8px rgba(72, 34, 210, 0.35)',
  btnSoftShadowWeb:
    '0 8px 22px rgba(54, 214, 203, 0.32), inset 0 2px 2px rgba(255, 255, 255, 0.85), inset 0 -3px 8px rgba(20, 175, 168, 0.22)',
};

export const NIGHT_THEME: ThemePalette = {
  mode: 'night',
  bg: '#0E0D1B',
  bgGradientWeb:
    'radial-gradient(circle at 12% 10%, rgba(132, 92, 255, 0.38) 0%, transparent 45%), radial-gradient(circle at 86% 18%, rgba(54, 214, 203, 0.30) 0%, transparent 46%), radial-gradient(circle at 78% 82%, rgba(220, 110, 255, 0.28) 0%, transparent 50%), linear-gradient(155deg, #0C0B18 0%, #15172E 55%, #0F1224 100%)',
  orbOne: 'rgba(132, 92, 255, 0.36)',
  orbTwo: 'rgba(54, 214, 203, 0.28)',
  orbThree: 'rgba(220, 110, 255, 0.28)',
  orbFour: 'rgba(84, 170, 255, 0.24)',
  card: 'rgba(255, 255, 255, 0.09)',
  cardHighlight: 'rgba(255, 255, 255, 0.16)',
  cardSheenTop: 'rgba(255, 255, 255, 0.18)',
  cardRimTop: 'rgba(255, 255, 255, 0.42)',
  cardRimBottom: 'rgba(116, 208, 255, 0.36)',
  surface: 'rgba(255, 255, 255, 0.07)',
  surfaceStrong: 'rgba(255, 255, 255, 0.15)',
  border: 'rgba(255, 255, 255, 0.24)',
  borderGlow: 'rgba(158, 128, 255, 0.72)',
  ink: '#F7F6FF',
  muted: '#C6C3E4',
  subtle: '#9693BC',
  accent: '#9A7CFF',
  accentAlt: '#48E0D4',
  accentSoft: 'rgba(154, 124, 255, 0.26)',
  accentInk: '#FFFFFF',
  aqua: '#56ECE0',
  aquaSoft: 'rgba(72, 224, 212, 0.24)',
  success: '#68EDBF',
  successSoft: 'rgba(94, 227, 181, 0.22)',
  warn: '#FFD073',
  warnSoft: 'rgba(245, 196, 105, 0.22)',
  danger: '#FF90A2',
  dangerSoft: 'rgba(255, 133, 153, 0.22)',
  tabBg: 'rgba(18, 17, 36, 0.62)',
  shadowColor: 'rgba(0, 0, 0, 0.52)',
  glassBoxShadowWeb:
    '0 16px 38px rgba(0, 0, 0, 0.42), inset 0 1.5px 1px rgba(255, 255, 255, 0.38), inset 1.5px 0 2px rgba(255, 255, 255, 0.22), inset 0 -4px 14px rgba(100, 190, 255, 0.22)',
  btnSolidShadowWeb:
    '0 10px 26px rgba(132, 92, 255, 0.48), inset 0 2px 2px rgba(255, 255, 255, 0.52)',
  btnSoftShadowWeb:
    '0 8px 22px rgba(54, 214, 203, 0.34), inset 0 2px 2px rgba(255, 255, 255, 0.38)',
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
    ? ({
        backdropFilter: 'blur(22px) saturate(180%)',
        WebkitBackdropFilter: 'blur(22px) saturate(180%)',
      } as object)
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
