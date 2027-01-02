import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { FONT_SERIF, GLASS_BLUR_WEB, LEVEL_LABELS } from '../theme/theme';
import { getAllLevelCounts } from '../services/dictionary';
import type { CEFRLevel } from '../types';
import { Badge, PaperCard, PrimaryButton } from '../components/UI';
import { PlacementModal } from '../components/PlacementModal';

const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const LEVEL_EXAMPLES: Record<CEFRLevel, string> = {
  A1: 'morning · grab · quiet',
  A2: 'commute · suggest · catch up',
  B1: 'flexible · perspective · consistent',
  B2: 'sustainable · subtle · trade-off',
  C1: 'nuance · pragmatic · resilient',
  C2: 'ubiquitous · ephemeral · eloquent',
};

export const OnboardingScreen: React.FC = () => {
  const { theme, completeOnboarding, toggleTheme } = useApp();
  const [selected, setSelected] = useState<CEFRLevel>('B1');
  const [name, setName] = useState('');
  const [showTest, setShowTest] = useState(false);
  const counts = getAllLevelCounts();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: 'transparent' }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.inner}>
        <View style={styles.topRow}>
          <Text style={[styles.brand, { color: theme.ink }]}>VOCA</Text>
          <Pressable
            onPress={toggleTheme}
            style={[
              styles.themeBtn,
              {
                backgroundColor: theme.cardHighlight,
                borderTopColor: theme.cardRimTop,
                borderLeftColor: theme.cardRimTop,
                borderRightColor: theme.cardRimBottom,
                borderBottomColor: theme.cardRimBottom,
              },
              Platform.OS === 'web'
                ? ({ boxShadow: theme.glassBoxShadowWeb } as object)
                : null,
              GLASS_BLUR_WEB,
            ]}
          >
            <Feather
              name={theme.mode === 'paper' ? 'moon' : 'sun'}
              size={14}
              color={theme.muted}
            />
            <Text style={[styles.themeBtnText, { color: theme.ink }]}>
              {theme.mode === 'paper' ? 'Ban đêm' : 'Giấy ấm'}
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.heading, { color: theme.ink }]}>
          Học tiếng Anh chậm rãi,{'\n'}tự nhiên như đọc một cuốn sổ tay.
        </Text>
        <Text style={[styles.lead, { color: theme.muted }]}>
          Chọn cấp độ hiện tại để VOCA lọc đúng bộ từ, bài đọc và tình huống giao tiếp phù hợp.
        </Text>

        <View style={styles.nameBox}>
          <Text style={[styles.label, { color: theme.subtle }]}>TÊN GỌI (KHÔNG BẮT BUỘC)</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Ví dụ: Minh, Lan..."
            placeholderTextColor={theme.subtle}
            style={[
              styles.input,
              {
                backgroundColor: theme.card,
                borderTopColor: theme.cardRimTop,
                borderLeftColor: theme.cardRimTop,
                borderRightColor: theme.cardRimBottom,
                borderBottomColor: theme.cardRimBottom,
                color: theme.ink,
              },
              Platform.OS === 'web'
                ? ({ boxShadow: theme.glassBoxShadowWeb } as object)
                : null,
              GLASS_BLUR_WEB,
            ]}
          />
        </View>

        <View style={styles.levelHeader}>
          <Text style={[styles.label, { color: theme.subtle }]}>CHỌN CẤP ĐỘ CEFR</Text>
          <Pressable onPress={() => setShowTest(true)} hitSlop={8}>
            <Text style={[styles.testLink, { color: theme.accent }]}>
              Chưa chắc? Test nhanh 2 phút
            </Text>
          </Pressable>
        </View>

        <View style={styles.grid}>
          {LEVELS.map((lv) => {
            const active = selected === lv;
            const meta = LEVEL_LABELS[lv];
            return (
              <Pressable
                key={lv}
                onPress={() => setSelected(lv)}
                style={{ flexGrow: 1, flexBasis: '31%', minWidth: 165 }}
              >
                <PaperCard
                  theme={theme}
                  style={[
                    styles.levelCard,
                    {
                      backgroundColor: active ? theme.accentSoft : theme.card,
                      borderTopColor: active ? theme.cardRimTop : theme.cardRimTop,
                      borderLeftColor: active ? theme.cardRimTop : theme.cardRimTop,
                      borderRightColor: active ? theme.accent : theme.cardRimBottom,
                      borderBottomColor: active ? theme.accent : theme.cardRimBottom,
                    },
                  ]}
                >
                  <View style={styles.cardTop}>
                    <Badge
                      label={lv}
                      bg={active ? theme.accent : theme.surfaceStrong}
                      color={active ? theme.accentInk : theme.ink}
                    />
                    <Text style={[styles.countHint, { color: theme.subtle }]}>
                      {counts[lv].toLocaleString('vi-VN')} từ
                    </Text>
                  </View>
                  <Text style={[styles.levelTitle, { color: theme.ink }]}>{meta.title}</Text>
                  <Text style={[styles.levelDesc, { color: theme.muted }]}>{meta.subtitle}</Text>
                  <Text style={[styles.examples, { color: theme.subtle }]}>
                    {LEVEL_EXAMPLES[lv]}
                  </Text>
                </PaperCard>
              </Pressable>
            );
          })}
        </View>

        <PrimaryButton
          theme={theme}
          label={`Bắt đầu với cấp độ ${selected}`}
          icon="arrow-right"
          onPress={() => completeOnboarding(selected, name)}
          style={{ marginTop: 8, paddingVertical: 15 }}
        />

        <Text style={[styles.footnote, { color: theme.subtle }]}>
          Không cần đăng nhập · Lưu offline trên thiết bị · Đổi cấp độ bất kỳ lúc nào.
        </Text>
      </View>

      <PlacementModal
        visible={showTest}
        onClose={() => setShowTest(false)}
        onResult={(lv) => setSelected(lv)}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 28,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: 780,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  brand: {
    fontFamily: FONT_SERIF,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  themeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1.3,
  },
  themeBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  heading: {
    fontFamily: FONT_SERIF,
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 35,
    letterSpacing: -0.4,
  },
  lead: {
    fontSize: 14,
    lineHeight: 20,
  },
  nameBox: {
    marginTop: 2,
    gap: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  input: {
    borderWidth: 1.4,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  testLink: {
    fontSize: 13,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  levelCard: {
    padding: 14,
    gap: 6,
    height: '100%',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  countHint: {
    fontSize: 11,
  },
  levelTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 2,
  },
  levelDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  examples: {
    fontFamily: FONT_SERIF,
    fontSize: 12,
    marginTop: 4,
  },
  footnote: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 12,
  },
});
