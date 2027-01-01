import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { FONT_SERIF, type ThemePalette } from '../theme/theme';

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
        borderColor: theme.border,
      },
      style,
    ]}
  >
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
  <View style={[styles.badge, { backgroundColor: bg }, style]}>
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
      ? theme.accentSoft
      : 'transparent';
  const color =
    variant === 'solid'
      ? theme.accentInk
      : variant === 'soft'
      ? theme.accent
      : theme.ink;
  const borderColor = variant === 'outline' ? theme.border : 'transparent';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor, opacity: pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {icon ? <Feather name={icon} size={16} color={color} /> : null}
      <Text style={[styles.buttonText, { color }]}>{label}</Text>
    </Pressable>
  );
};

export const ProgressBar: React.FC<{
  theme: ThemePalette;
  value: number; // 0..1
  height?: number;
}> = ({ theme, value, height = 7 }) => {
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <View style={[styles.progressTrack, { backgroundColor: theme.surface, height }]}>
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
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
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
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: '600',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressTrack: {
    borderRadius: 999,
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
    letterSpacing: 1.1,
    marginBottom: 4,
  },
  pageTitle: {
    fontFamily: FONT_SERIF,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
  },
  pageSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
});
