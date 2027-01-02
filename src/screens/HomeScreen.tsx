import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { CORE_WORDS } from '../data/dictionary';
import { ENGLISH_TENSES } from '../data/tenses';
import { ENGLISH_PHRASES } from '../data/phrases';
import { getAllLevelCounts, getWordsByLevel } from '../services/dictionary';
import { isDueForReview, isWeakWord } from '../services/sm2';
import { speakEnglish } from '../services/speech';
import { FONT_SERIF, LEVEL_LABELS } from '../theme/theme';
import { Badge, PageTitle, PaperCard, ProgressBar } from '../components/UI';

export const HomeScreen: React.FC = () => {
  const { state, theme, setRoute, openWord } = useApp();

  const counts = useMemo(() => getAllLevelCounts(), []);
  const totalWords = useMemo(
    () => Object.values(counts).reduce((sum, n) => sum + n, 0),
    [counts]
  );
  const levelWords = useMemo(() => getWordsByLevel(state.selectedLevel), [state.selectedLevel]);
  const dueCount = useMemo(
    () => levelWords.filter((w) => isDueForReview(state.reviews[w.id])).length,
    [levelWords, state.reviews]
  );
  const weakCount = useMemo(
    () => Object.values(state.reviews).filter((r) => isWeakWord(r)).length,
    [state.reviews]
  );

  // Auto-rotating mini widget (every 60s): cycles Vocabulary, Phrases, and 12 Tenses
  const widgetItems = useMemo(() => {
    const levelPool = CORE_WORDS.filter((w) => w.level === state.selectedLevel);
    const words = (levelPool.length > 0 ? levelPool : CORE_WORDS).slice(0, 12).map((w) => ({
      kind: 'vocab' as const,
      title: w.word,
      badge: w.level,
      detail: `${w.meaningVi} · “${w.examples[0]?.en ?? ''}”`,
      speakText: w.word,
      wordRef: w,
    }));
    const phrases = ENGLISH_PHRASES.slice(0, 10).map((p) => ({
      kind: 'phrase' as const,
      title: p.phrase,
      badge: p.level,
      detail: `${p.meaningVi} · “${p.exampleEn}”`,
      speakText: p.phrase,
      wordRef: undefined,
    }));
    const tenses = ENGLISH_TENSES.slice(0, 6).map((t) => ({
      kind: 'tense' as const,
      title: t.nameEn,
      badge: t.group,
      detail: `${t.formula} · “${t.examples[0]?.en ?? ''}”`,
      speakText: t.examples[0]?.en ?? t.nameEn,
      wordRef: undefined,
    }));
    return [...words, ...phrases, ...tenses];
  }, [state.selectedLevel]);

  const [widgetIdx, setWidgetIdx] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setWidgetIdx((i) => (i + 1) % Math.max(1, widgetItems.length));
    }, 60000);
    return () => clearInterval(id);
  }, [widgetItems.length]);

  const widgetItem = widgetItems[widgetIdx % Math.max(1, widgetItems.length)];

  const progressRatio = state.dailyGoal > 0 ? state.reviewedToday / state.dailyGoal : 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: 'transparent' }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <PageTitle
        theme={theme}
        kicker={`Cấp độ ${state.selectedLevel} · ${LEVEL_LABELS[state.selectedLevel].title}`}
        title={`Chào ${state.displayName}, hôm nay bạn muốn học gì?`}
        subtitle="Chọn một mục rõ ràng bên dưới để bắt đầu ngay."
        right={
          <Pressable
            onPress={() => setRoute('profile')}
            style={[
              styles.levelSwitchBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.levelSwitchText, { color: theme.ink }]}>
              Đổi cấp độ
            </Text>
          </Pressable>
        }
      />

      {/* Compact Daily Progress */}
      <PaperCard theme={theme} style={styles.goalCard}>
        <View style={styles.goalRow}>
          <Text style={[styles.goalLabel, { color: theme.ink }]}>
            Tiến độ hôm nay:{' '}
            <Text style={{ color: theme.accent, fontWeight: '700' }}>
              {state.reviewedToday}/{state.dailyGoal}
            </Text>{' '}
            lượt ôn
          </Text>
          <View style={styles.streakInline}>
            <Feather name="calendar" size={13} color={theme.accent} />
            <Text style={[styles.streakText, { color: theme.muted }]}>
              {state.streak} ngày liên tiếp
            </Text>
          </View>
        </View>
        <ProgressBar theme={theme} value={progressRatio} height={6} />
      </PaperCard>

      {/* Clear Feature List */}
      <Text style={[styles.sectionKicker, { color: theme.subtle }]}>
        CHỌN TÍNH NĂNG HỌC
      </Text>

      <View style={{ gap: 10 }}>
        {/* 1. Conversation / Chat — PROMINENT */}
        <Pressable onPress={() => setRoute('speak')}>
          <PaperCard
            theme={theme}
            style={[
              styles.featureCard,
              {
                backgroundColor: theme.accentSoft,
                borderColor: theme.accent,
              },
            ]}
          >
            <View style={[styles.iconBox, { backgroundColor: theme.accent }]}>
              <Feather name="message-circle" size={20} color={theme.accentInk} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.featureTitleRow}>
                <Text style={[styles.featureTitle, { color: theme.ink }]}>
                  Trò chuyện & Giao tiếp
                </Text>
                <Badge label="Nổi bật" bg={theme.accent} color={theme.accentInk} />
              </View>
              <Text style={[styles.featureDesc, { color: theme.muted }]}>
                Chat trực tiếp theo tình huống, có gợi ý câu tự nhiên hơn & nghe mẫu.
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.accent} />
          </PaperCard>
        </Pressable>

        {/* 2. Vocabulary Flashcard / SRS */}
        <Pressable onPress={() => setRoute('vocabulary')}>
          <PaperCard theme={theme} style={styles.featureCard}>
            <View style={[styles.iconBox, { backgroundColor: theme.surface }]}>
              <Feather name="layers" size={20} color={theme.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.featureTitle, { color: theme.ink }]}>
                Học từ vựng ({state.selectedLevel})
              </Text>
              <Text style={[styles.featureDesc, { color: theme.muted }]}>
                {counts[state.selectedLevel].toLocaleString('vi-VN')} từ cấp {state.selectedLevel} ·{' '}
                {dueCount} từ cần ôn bằng Flashcard & Quiz.
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.subtle} />
          </PaperCard>
        </Pressable>

        {/* 3. Dictionary */}
        <Pressable onPress={() => setRoute('dictionary')}>
          <PaperCard theme={theme} style={styles.featureCard}>
            <View style={[styles.iconBox, { backgroundColor: theme.surface }]}>
              <Feather name="search" size={20} color={theme.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.featureTitle, { color: theme.ink }]}>
                Từ điển Anh–Việt offline
              </Text>
              <Text style={[styles.featureDesc, { color: theme.muted }]}>
                Tra nhanh {totalWords.toLocaleString('vi-VN')} từ A1–C2, phiên âm IPA & ví dụ.
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.subtle} />
          </PaperCard>
        </Pressable>

        {/* 4. Reading & Listening */}
        <Pressable onPress={() => setRoute('read')}>
          <PaperCard theme={theme} style={styles.featureCard}>
            <View style={[styles.iconBox, { backgroundColor: theme.aquaSoft }]}>
              <Feather name="book-open" size={20} color={theme.aqua} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.featureTitle, { color: theme.ink }]}>
                Đọc & Nghe ngắn (36 bài A1–C2)
              </Text>
              <Text style={[styles.featureDesc, { color: theme.muted }]}>
                Chạm vào từng từ trong bài để tra nghĩa ngay, chỉnh tốc độ đọc.
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.subtle} />
          </PaperCard>
        </Pressable>

        {/* 5. Practice Hub */}
        <Pressable onPress={() => setRoute('practice')}>
          <PaperCard theme={theme} style={styles.featureCard}>
            <View style={[styles.iconBox, { backgroundColor: theme.surface }]}>
              <Feather name="headphones" size={20} color={theme.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.featureTitle, { color: theme.ink }]}>
                Luyện tập tổng hợp (4 kỹ năng)
              </Text>
              <Text style={[styles.featureDesc, { color: theme.muted }]}>
                Nghe chép chính tả, kiểm tra phát âm, sắp xếp câu & viết nhật ký ngắn.
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.subtle} />
          </PaperCard>
        </Pressable>

        {/* 6. Separate Social (Account ID / Friends / Chat / Call) & Study Together (Duo) */}
        <View style={styles.splitRow}>
          <Pressable onPress={() => setRoute('social')} style={{ flex: 1 }}>
            <PaperCard theme={theme} style={[styles.halfCard, { backgroundColor: theme.accentSoft }]}>
              <Feather name="user-plus" size={18} color={theme.accent} />
              <Text style={[styles.halfTitle, { color: theme.ink }]}>Bạn bè & Kết nối</Text>
              <Text style={[styles.halfDesc, { color: theme.muted }]}>
                {state.hasAccount && state.userId
                  ? `ID: ${state.userId} · Lời mời & chat`
                  : 'Tạo ID để kết bạn & chat online'}
              </Text>
            </PaperCard>
          </Pressable>

          <Pressable onPress={() => setRoute('duo')} style={{ flex: 1 }}>
            <PaperCard theme={theme} style={[styles.halfCard, { backgroundColor: theme.aquaSoft }]}>
              <Feather name="users" size={18} color={theme.aqua} />
              <Text style={[styles.halfTitle, { color: theme.ink }]}>Học nhóm (tối đa 5)</Text>
              <Text style={[styles.halfDesc, { color: theme.muted }]}>
                Pomodoro, rạp chung & đấu từ
              </Text>
            </PaperCard>
          </Pressable>
        </View>

        {/* 7. AI Helper & Import */}
        <View style={styles.splitRow}>
          <Pressable onPress={() => setRoute('assistant')} style={{ flex: 1 }}>
            <PaperCard theme={theme} style={styles.halfCard}>
              <Feather name="help-circle" size={18} color={theme.accent} />
              <Text style={[styles.halfTitle, { color: theme.ink }]}>AI hỗ trợ học</Text>
              <Text style={[styles.halfDesc, { color: theme.muted }]}>
                Hỏi nghĩa, sửa câu & ngữ pháp
              </Text>
            </PaperCard>
          </Pressable>

          <Pressable onPress={() => setRoute('import')} style={{ flex: 1 }}>
            <PaperCard theme={theme} style={styles.halfCard}>
              <Feather name="upload" size={18} color={theme.accent} />
              <Text style={[styles.halfTitle, { color: theme.ink }]}>Nhập file / link</Text>
              <Text style={[styles.halfDesc, { color: theme.muted }]}>
                Anki, Quizlet, CSV, JSON, Sheets
              </Text>
            </PaperCard>
          </Pressable>
        </View>

        {/* 7. Grammar & Mistakes */}
        <View style={styles.splitRow}>
          <Pressable onPress={() => setRoute('grammar')} style={{ flex: 1 }}>
            <PaperCard theme={theme} style={styles.halfCard}>
              <Feather name="edit-3" size={18} color={theme.accent} />
              <Text style={[styles.halfTitle, { color: theme.ink }]}>12 Thì & Cụm từ</Text>
              <Text style={[styles.halfDesc, { color: theme.muted }]}>
                Đủ thì, cụm danh từ & Vietlish
              </Text>
            </PaperCard>
          </Pressable>

          <Pressable onPress={() => setRoute('profile')} style={{ flex: 1 }}>
            <PaperCard theme={theme} style={styles.halfCard}>
              <Feather name="bookmark" size={18} color={theme.accent} />
              <Text style={[styles.halfTitle, { color: theme.ink }]}>Sổ tay lỗi & Đã lưu</Text>
              <Text style={[styles.halfDesc, { color: theme.muted }]}>
                {state.bookmarks.length} lưu · {weakCount + state.mistakes.length} cần xem lại
              </Text>
            </PaperCard>
          </Pressable>
        </View>
      </View>

      {/* Rotating Suggestion Widget (every 1 minute) */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 10 }}>
        <Text style={[styles.sectionKicker, { color: theme.subtle, marginBottom: 0 }]}>
          TỪ & NGỮ PHÁP GỢI Ý · ĐỔI MỖI PHÚT
        </Text>
        <Pressable
          onPress={() => setWidgetIdx((i) => (i + 1) % Math.max(1, widgetItems.length))}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
          hitSlop={8}
        >
          <Feather name="refresh-cw" size={11} color={theme.accent} />
          <Text style={{ fontSize: 11, fontWeight: '700', color: theme.accent }}>Đổi ngay</Text>
        </Pressable>
      </View>
      {widgetItem ? (
        <Pressable
          onPress={() => {
            if (widgetItem.wordRef) openWord(widgetItem.wordRef);
            else setRoute('grammar');
          }}
        >
          <PaperCard theme={theme} style={styles.wodCard}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Text style={[styles.wodWord, { color: theme.ink }]}>{widgetItem.title}</Text>
                <Badge label={widgetItem.badge} bg={theme.accentSoft} color={theme.accent} />
              </View>
              <Text style={[styles.wodMeaning, { color: theme.muted }]} numberOfLines={2}>
                {widgetItem.detail}
              </Text>
            </View>
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                speakEnglish(widgetItem.speakText, { accent: state.accent });
              }}
              style={[styles.smallAudio, { backgroundColor: theme.surface }]}
            >
              <Feather name="volume-2" size={16} color={theme.accent} />
            </Pressable>
          </PaperCard>
        </Pressable>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    padding: 20,
    paddingBottom: 36,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  levelSwitchBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  levelSwitchText: {
    fontSize: 12,
    fontWeight: '600',
  },
  goalCard: {
    padding: 14,
    gap: 8,
    marginBottom: 20,
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  goalLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  streakInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  streakText: {
    fontSize: 12,
  },
  sectionKicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginBottom: 10,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 14,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  featureDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  splitRow: {
    flexDirection: 'row',
    gap: 10,
  },
  halfCard: {
    flex: 1,
    padding: 14,
    gap: 5,
  },
  halfTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  halfDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  wodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  wodWord: {
    fontFamily: FONT_SERIF,
    fontSize: 22,
  },
  wodMeaning: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  smallAudio: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
