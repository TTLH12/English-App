import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { FONT_SERIF, GLASS_BLUR_WEB, type ThemePalette } from '../theme/theme';

/**
 * Beveled mirror-glass card:
 * - Bright top & left specular edges + cool cyan/violet bottom & right rim
 * - Subtle top glossy sheen strip (zero native blur overhead)
 * - Full CSS backdrop-filter + multi-layer inset shadows on Web
 */
export const PaperCard: React.FC<{
  theme: ThemePalette;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}> = ({ theme, style, children }) => (
  <View
    style={[
      styles.card,
      {
        backgroundColor: theme.card,
        borderTopColor: theme.cardRimTop,
        borderLeftColor: theme.cardRimTop,
        borderRightColor: theme.cardRimBottom,
        borderBottomColor: theme.cardRimBottom,
        shadowColor: theme.shadowColor,
      },
      Platform.OS === 'web'
        ? ({ boxShadow: theme.glassBoxShadowWeb } as object)
        : null,
      GLASS_BLUR_WEB,
      style,
    ]}
  >
    {/* Subtle mirror sheen across top edge */}
    <View
      pointerEvents="none"
      style={[styles.cardSheen, { backgroundColor: theme.cardSheenTop }]}
    />
    {children}
  </View>
);

export const SectionHeader: React.FC<{
  theme: ThemePalette;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ theme, title, subtitle, actionLabel, onAction }) => (
  <View style={styles.sectionHeader}>
    <View style={{ flex: 1 }}>
      <Text style={[styles.sectionTitle, { color: theme.ink }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.sectionSubtitle, { color: theme.muted }]}>{subtitle}</Text>
      ) : null}
    </View>
    {actionLabel && onAction ? (
      <Pressable onPress={onAction} hitSlop={8}>
        <Text style={[styles.sectionAction, { color: theme.accent }]}>{actionLabel}</Text>
      </Pressable>
    ) : null}
  </View>
);

export const Badge: React.FC<{
  label: string;
  bg: string;
  color: string;
  style?: StyleProp<ViewStyle>;
}> = ({ label, bg, color, style }) => (
  <View
    style={[
      styles.badge,
      {
        backgroundColor: bg,
        borderTopColor: 'rgba(255,255,255,0.75)',
        borderLeftColor: 'rgba(255,255,255,0.6)',
        borderRightColor: 'rgba(255,255,255,0.2)',
        borderBottomColor: 'rgba(255,255,255,0.2)',
      },
      style,
    ]}
  >
    <Text style={[styles.badgeText, { color }]}>{label}</Text>
  </View>
);

export const PrimaryButton: React.FC<{
  theme: ThemePalette;
  label: string;
  onPress: () => void;
  icon?: React.ComponentProps<typeof Feather>['name'];
  variant?: 'solid' | 'soft' | 'outline';
  style?: StyleProp<ViewStyle>;
}> = ({ theme, label, onPress, icon, variant = 'solid', style }) => {
  const bg =
    variant === 'solid'
      ? theme.accent
      : variant === 'soft'
      ? theme.aquaSoft
      : theme.cardHighlight;
  const color =
    variant === 'solid'
      ? theme.accentInk
      : variant === 'soft'
      ? theme.aqua
      : theme.ink;
  const rimTop =
    variant === 'solid'
      ? 'rgba(255,255,255,0.75)'
      : 'rgba(255,255,255,0.92)';
  const rimBottom =
    variant === 'solid'
      ? 'rgba(92,62,220,0.45)'
      : variant === 'soft'
      ? 'rgba(54,214,203,0.55)'
      : theme.cardRimBottom;

  const webShadow =
    Platform.OS === 'web'
      ? ({
          boxShadow:
            variant === 'solid'
              ? theme.btnSolidShadowWeb
              : variant === 'soft'
              ? theme.btnSoftShadowWeb
              : theme.glassBoxShadowWeb,
        } as object)
      : null;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          borderTopColor: rimTop,
          borderLeftColor: rimTop,
          borderRightColor: rimBottom,
          borderBottomColor: rimBottom,
          shadowColor: variant === 'solid' ? theme.accent : theme.shadowColor,
          opacity: pressed ? 0.88 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        webShadow,
        variant !== 'solid' ? GLASS_BLUR_WEB : null,
        style,
      ]}
    >
      {/* Glossy pill highlight line */}
      <View
        pointerEvents="none"
        style={[
          styles.btnSheen,
          {
            backgroundColor:
              variant === 'solid'
                ? 'rgba(255,255,255,0.34)'
                : 'rgba(255,255,255,0.62)',
          },
        ]}
      />
      {icon ? <Feather name={icon} size={16} color={color} /> : null}
      <Text style={[styles.buttonText, { color }]}>{label}</Text>
    </Pressable>
  );
};

export const ProgressBar: React.FC<{
  theme: ThemePalette;
  value: number; // 0..1
  height?: number;
}> = ({ theme, value, height = 9 }) => {
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <View
      style={[
        styles.progressTrack,
        {
          backgroundColor: theme.surfaceStrong,
          borderTopColor: 'rgba(255,255,255,0.85)',
          borderBottomColor: 'rgba(255,255,255,0.45)',
          borderLeftColor: 'rgba(255,255,255,0.65)',
          borderRightColor: 'rgba(255,255,255,0.55)',
          height,
        },
      ]}
    >
      <View
        style={[
          styles.progressFill,
          { backgroundColor: theme.accent, width: `${Math.round(clamped * 100)}%` },
        ]}
      />
    </View>
  );
};

export const PageTitle: React.FC<{
  theme: ThemePalette;
  kicker?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}> = ({ theme, kicker, title, subtitle, right }) => (
  <View style={styles.pageTitleRow}>
    <View style={{ flex: 1 }}>
      {kicker ? (
        <Text style={[styles.kicker, { color: theme.accent }]}>{kicker.toUpperCase()}</Text>
      ) : null}
      <Text style={[styles.pageTitle, { color: theme.ink }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.pageSubtitle, { color: theme.muted }]}>{subtitle}</Text>
      ) : null}
    </View>
    {right}
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderRadius: 22,
    padding: 16,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 18,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  cardSheen: {
    position: 'absolute',
    top: 0,
    left: 14,
    right: 14,
    height: 1.5,
    borderRadius: 99,
    opacity: 0.9,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: '700',
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
    borderWidth: 0.8,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 99,
    borderWidth: 1.4,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.26,
        shadowRadius: 14,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  btnSheen: {
    position: 'absolute',
    top: 2,
    left: 18,
    right: 18,
    height: 3,
    borderRadius: 99,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  progressTrack: {
    borderRadius: 999,
    borderWidth: 1,
    overflow: 'hidden',
    width: '100%',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  pageTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 18,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.0,
    marginBottom: 4,
  },
  pageTitle: {
    fontFamily: FONT_SERIF,
    fontSize: 27,
    fontWeight: '700',
    lineHeight: 33,
    letterSpacing: -0.4,
  },
  pageSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
});
