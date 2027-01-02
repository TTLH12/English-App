import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { READING_LESSONS } from '../data/lessons';
import { lookupWordFromText } from '../services/dictionary';
import { speakEnglish, stopSpeaking } from '../services/speech';
import { FONT_SERIF } from '../theme/theme';
import type { CEFRLevel, ReadingLesson } from '../types';
import { Badge, PageTitle, PaperCard, PrimaryButton } from '../components/UI';

const SPEEDS = [0.75, 1.0, 1.25, 1.5];
const LEVEL_FILTERS: Array<'ALL' | CEFRLevel> = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const ReadScreen: React.FC = () => {
  const { state, theme, openWord, markReadingDone } = useApp();
  const [selected, setSelected] = useState<ReadingLesson | null>(null);
  const [levelFilter, setLevelFilter] = useState<'ALL' | CEFRLevel>('ALL');
  const [activeSentence, setActiveSentence] = useState<number | null>(null);
  const [speed, setSpeed] = useState(1.0);
  const [showVi, setShowVi] = useState(true);
  const [playingAll, setPlayingAll] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const stopAudio = () => {
    setPlayingAll(false);
    setActiveSentence(null);
    stopSpeaking();
  };

  const playFrom = (lesson: ReadingLesson, index: number) => {
    if (index >= lesson.sentences.length) {
      setPlayingAll(false);
      setActiveSentence(null);
      markReadingDone(lesson.id);
      return;
    }
    setActiveSentence(index);
    setPlayingAll(true);
    speakEnglish(lesson.sentences[index].en, {
      accent: state.accent,
      rate: speed,
      onDone: () => {
        playFrom(lesson, index + 1);
      },
      onError: () => {
        setPlayingAll(false);
      },
    });
  };

  const handleWordTap = (token: string) => {
    const found = lookupWordFromText(token);
    if (found) {
      openWord(found);
    } else {
      const clean = token.replace(/^[^a-zA-Z]+|[^a-zA-Z'-]+$/g, '');
      if (clean) speakEnglish(clean, { accent: state.accent });
    }
  };

  if (selected) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: 'transparent' }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.readerHeader}>
          <Pressable
            onPress={() => {
              stopAudio();
              setSelected(null);
            }}
            style={styles.backBtn}
          >
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Danh sách bài đọc</Text>
          </Pressable>
          <Badge label={selected.level} bg={theme.accentSoft} color={theme.accent} />
        </View>

        <Text style={[styles.lessonTitle, { color: theme.ink }]}>{selected.title}</Text>
        <Text style={[styles.lessonSub, { color: theme.muted }]}>{selected.subtitle}</Text>

        {/* Playback toolbar */}
        <PaperCard theme={theme} style={styles.toolbar}>
          <Pressable
            onPress={() => (playingAll ? stopAudio() : playFrom(selected, 0))}
            style={[styles.playBtn, { backgroundColor: theme.accent }]}
          >
            <Feather
              name={playingAll ? 'square' : 'play'}
              size={14}
              color={theme.accentInk}
            />
            <Text style={[styles.playText, { color: theme.accentInk }]}>
              {playingAll ? 'Dừng' : 'Nghe cả bài'}
            </Text>
          </Pressable>

          <View style={styles.speedRow}>
            {SPEEDS.map((s) => {
              const active = speed === s;
              return (
                <Pressable
                  key={s}
                  onPress={() => setSpeed(s)}
                  style={[
                    styles.speedChip,
                    { backgroundColor: active ? theme.accentSoft : theme.surface },
                  ]}
                >
                  <Text
                    style={[
                      styles.speedText,
                      { color: active ? theme.accent : theme.muted },
                    ]}
                  >
                    {s}x
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable onPress={() => setShowVi((v) => !v)} hitSlop={6}>
            <Text style={[styles.toggleVi, { color: theme.muted }]}>
              {showVi ? 'Ẩn dịch' : 'Hiện dịch'}
            </Text>
          </Pressable>
        </PaperCard>

        <Text style={[styles.hint, { color: theme.subtle }]}>
          Chạm vào từng từ có gạch chân mảnh để tra nghĩa ngay, hoặc chạm nút loa để nghe từng câu.
        </Text>

        {/* Sentences */}
        <View style={{ gap: 12, marginTop: 10 }}>
          {selected.sentences.map((s, idx) => {
            const highlighted = activeSentence === idx;
            const tokens = s.en.split(/(\s+)/);
            return (
              <PaperCard
                key={idx}
                theme={theme}
                style={{
                  backgroundColor: highlighted ? theme.accentSoft : theme.card,
                  borderColor: highlighted ? theme.accent : theme.border,
                  gap: 8,
                }}
              >
                <View style={styles.sentenceRow}>
                  <Text style={styles.sentenceWrap}>
                    {tokens.map((tok, ti) => {
                      if (/^\s+$/.test(tok)) return tok;
                      const match = lookupWordFromText(tok);
                      return (
                        <Text
                          key={ti}
                          onPress={() => handleWordTap(tok)}
                          style={[
                            styles.wordToken,
                            {
                              color: theme.ink,
                              textDecorationLine: match ? 'underline' : 'none',
                              textDecorationColor: match ? theme.accent : 'transparent',
                            },
                          ]}
                        >
                          {tok}
                        </Text>
                      );
                    })}
                  </Text>
                  <Pressable
                    onPress={() => {
                      setActiveSentence(idx);
                      speakEnglish(s.en, {
                        accent: state.accent,
                        rate: speed,
                        onDone: () => setActiveSentence(null),
                      });
                    }}
                    style={[styles.sentAudio, { backgroundColor: theme.surface }]}
                    hitSlop={6}
                  >
                    <Feather name="volume-2" size={14} color={theme.accent} />
                  </Pressable>
                </View>

                {showVi ? (
                  <Text style={[styles.sentenceVi, { color: theme.muted }]}>{s.vi}</Text>
                ) : null}
              </PaperCard>
            );
          })}
        </View>

        <PrimaryButton
          theme={theme}
          label={
            state.completedReadingIds.includes(selected.id)
              ? 'Đã hoàn thành bài đọc này'
              : 'Đánh dấu đã đọc xong'
          }
          icon="check"
          variant={state.completedReadingIds.includes(selected.id) ? 'soft' : 'solid'}
          onPress={() => markReadingDone(selected.id)}
          style={{ marginTop: 18 }}
        />
      </ScrollView>
    );
  }

  const visibleLessons =
    levelFilter === 'ALL'
      ? READING_LESSONS
      : READING_LESSONS.filter((l) => l.level === levelFilter);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: 'transparent' }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <PageTitle
        theme={theme}
        kicker={`${READING_LESSONS.length} bài đọc A1–C2`}
        title="Truyện ngắn & Hội thoại"
        subtitle="Chạm vào bất kỳ từ nào trong bài để tra nghĩa và lưu vào sổ ôn tập."
      />

      {/* Level Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginBottom: 14 }}
        contentContainerStyle={{ gap: 6 }}
      >
        {LEVEL_FILTERS.map((lv) => {
          const active = levelFilter === lv;
          const cnt =
            lv === 'ALL'
              ? READING_LESSONS.length
              : READING_LESSONS.filter((l) => l.level === lv).length;
          return (
            <Pressable
              key={lv}
              onPress={() => setLevelFilter(lv)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? theme.accent : theme.card,
                  borderColor: active ? theme.accent : theme.border,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  color: active ? theme.accentInk : theme.ink,
                }}
              >
                {lv === 'ALL' ? `Tất cả (${cnt})` : `${lv} (${cnt})`}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ gap: 12 }}>
        {visibleLessons.map((lesson) => {
          const isMatch = lesson.level === state.selectedLevel;
          const isDone = state.completedReadingIds.includes(lesson.id);
          return (
            <Pressable key={lesson.id} onPress={() => setSelected(lesson)}>
              <PaperCard
                theme={theme}
                style={{
                  gap: 8,
                  borderColor: isMatch ? theme.accent : theme.border,
                }}
              >
                <View style={styles.cardTop}>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <Badge
                      label={lesson.level}
                      bg={isMatch ? theme.accent : theme.surface}
                      color={isMatch ? theme.accentInk : theme.ink}
                    />
                    <Badge label={lesson.category} bg={theme.surface} color={theme.muted} />
                    {isDone ? (
                      <Badge label="Đã đọc" bg={theme.successSoft} color={theme.success} />
                    ) : null}
                  </View>
                  <Text style={[styles.duration, { color: theme.subtle }]}>
                    {lesson.durationLabel}
                  </Text>
                </View>
                <Text style={[styles.cardTitle, { color: theme.ink }]}>{lesson.title}</Text>
                <Text style={[styles.cardSub, { color: theme.muted }]}>{lesson.subtitle}</Text>
              </PaperCard>
            </Pressable>
          );
        })}
      </View>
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
  readerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
  },
  lessonTitle: {
    fontFamily: FONT_SERIF,
    fontSize: 26,
    lineHeight: 33,
  },
  lessonSub: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
    marginBottom: 14,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    padding: 12,
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
  },
  playText: {
    fontSize: 13,
    fontWeight: '600',
  },
  speedRow: {
    flexDirection: 'row',
    gap: 4,
  },
  speedChip: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  speedText: {
    fontSize: 12,
    fontWeight: '600',
  },
  toggleVi: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 'auto',
  },
  hint: {
    fontSize: 12,
    marginTop: 10,
  },
  sentenceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  sentenceWrap: {
    flex: 1,
    lineHeight: 27,
  },
  wordToken: {
    fontFamily: FONT_SERIF,
    fontSize: 18,
  },
  sentAudio: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sentenceVi: {
    fontSize: 13,
    lineHeight: 19,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  duration: {
    fontSize: 12,
  },
  cardTitle: {
    fontFamily: FONT_SERIF,
    fontSize: 21,
  },
  cardSub: {
    fontSize: 13,
    lineHeight: 19,
  },
  filterChip: {
    borderWidth: 1.2,
    borderRadius: 99,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
});
