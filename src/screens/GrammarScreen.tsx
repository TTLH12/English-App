import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { GRAMMAR_LESSONS } from '../data/grammar';
import { speakEnglish } from '../services/speech';
import { FONT_SERIF } from '../theme/theme';
import type { GrammarLesson } from '../types';
import { Badge, PageTitle, PaperCard, PrimaryButton } from '../components/UI';

export const GrammarScreen: React.FC = () => {
  const { state, theme, addMistake, markGrammarDone } = useApp();
  const [selected, setSelected] = useState<GrammarLesson | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  if (selected) {
    const allAnswered = selected.quiz.every((_, idx) => answers[idx] !== undefined);

    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: theme.bg }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable
            onPress={() => {
              setSelected(null);
              setAnswers({});
            }}
            style={styles.backBtn}
          >
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Ngữ pháp</Text>
          </Pressable>
          <Badge label={selected.level} bg={theme.accentSoft} color={theme.accent} />
        </View>

        <Text style={[styles.title, { color: theme.ink }]}>{selected.title}</Text>
        <Text style={[styles.summary, { color: theme.muted }]}>{selected.summaryVi}</Text>

        {/* Natural comparison */}
        <PaperCard theme={theme} style={{ gap: 10, marginTop: 14 }}>
          <Text style={[styles.subLabel, { color: theme.subtle }]}>SO SÁNH NHANH</Text>
          <View style={[styles.compareBox, { backgroundColor: theme.dangerSoft }]}>
            <Text style={[styles.compareTag, { color: theme.danger }]}>Chưa tự nhiên</Text>
            <Text style={[styles.compareText, { color: theme.ink }]}>
              {selected.naturalExample.wrong}
            </Text>
          </View>
          <Pressable
            onPress={() => speakEnglish(selected.naturalExample.right, { accent: state.accent })}
            style={[styles.compareBox, { backgroundColor: theme.successSoft }]}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[styles.compareTag, { color: theme.success }]}>Tự nhiên hơn</Text>
              <Feather name="volume-2" size={14} color={theme.success} />
            </View>
            <Text style={[styles.compareText, { color: theme.ink }]}>
              {selected.naturalExample.right}
            </Text>
          </Pressable>
          <Text style={[styles.why, { color: theme.muted }]}>{selected.naturalExample.why}</Text>
        </PaperCard>

        {/* Points */}
        <PaperCard theme={theme} style={{ gap: 8, marginTop: 12 }}>
          <Text style={[styles.subLabel, { color: theme.subtle }]}>GHI NHỚ NGẮN</Text>
          {selected.points.map((p, idx) => (
            <Text key={idx} style={[styles.point, { color: theme.ink }]}>
              •  {p}
            </Text>
          ))}
        </PaperCard>

        {/* Quick Quiz */}
        <View style={{ gap: 12, marginTop: 16 }}>
          <Text style={[styles.subLabel, { color: theme.subtle }]}>KIỂM TRA NHANH</Text>
          {selected.quiz.map((q, qi) => {
            const picked = answers[qi];
            return (
              <PaperCard key={qi} theme={theme} style={{ gap: 10 }}>
                <Text style={[styles.qPrompt, { color: theme.ink }]}>{q.prompt}</Text>
                <View style={{ gap: 7 }}>
                  {q.options.map((opt, oi) => {
                    const isCorrect = oi === q.correctIndex;
                    const isPicked = picked === oi;
                    let bg = theme.surface;
                    let border = theme.border;
                    if (picked !== undefined) {
                      if (isCorrect) {
                        bg = theme.successSoft;
                        border = theme.success;
                      } else if (isPicked) {
                        bg = theme.dangerSoft;
                        border = theme.danger;
                      }
                    }
                    return (
                      <Pressable
                        key={opt}
                        onPress={() => {
                          if (picked !== undefined) return;
                          setAnswers((prev) => ({ ...prev, [qi]: oi }));
                          if (!isCorrect) {
                            addMistake({
                              kind: 'grammar',
                              title: selected.title,
                              yourAnswer: opt,
                              betterAnswer: q.options[q.correctIndex],
                              noteVi: q.explanationVi,
                            });
                          }
                        }}
                        style={[styles.opt, { backgroundColor: bg, borderColor: border }]}
                      >
                        <Text style={[styles.optText, { color: theme.ink }]}>{opt}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                {picked !== undefined ? (
                  <Text style={[styles.explain, { color: theme.muted }]}>{q.explanationVi}</Text>
                ) : null}
              </PaperCard>
            );
          })}
        </View>

        {allAnswered ? (
          <PrimaryButton
            theme={theme}
            label="Hoàn thành bài ngữ pháp"
            icon="check"
            onPress={() => {
              markGrammarDone(selected.id);
              setSelected(null);
              setAnswers({});
            }}
            style={{ marginTop: 16 }}
          />
        ) : null}
      </ScrollView>
    );
  }

  const allLessons = [...state.customGrammar, ...GRAMMAR_LESSONS];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <PageTitle
        theme={theme}
        kicker="Ngắn gọn · Thực tế"
        title="Ngữ pháp & Lỗi Vietlish"
        subtitle="Tập trung vào những điểm khiến câu tiếng Anh của người Việt nghe chưa tự nhiên."
      />

      <View style={{ gap: 12 }}>
        {allLessons.map((g) => {
          const isDone = state.completedGrammarIds.includes(g.id);
          return (
            <Pressable key={g.id} onPress={() => setSelected(g)}>
              <PaperCard theme={theme} style={{ gap: 8 }}>
                <View style={styles.cardTop}>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <Badge label={g.level} bg={theme.accentSoft} color={theme.accent} />
                    <Badge label={g.tag} bg={theme.surface} color={theme.muted} />
                  </View>
                  {isDone ? (
                    <Badge label="Đã xong" bg={theme.successSoft} color={theme.success} />
                  ) : null}
                </View>
                <Text style={[styles.cardTitle, { color: theme.ink }]}>{g.title}</Text>
                <Text style={[styles.cardSub, { color: theme.muted }]}>{g.summaryVi}</Text>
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
  topRow: {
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
  title: {
    fontFamily: FONT_SERIF,
    fontSize: 26,
    lineHeight: 33,
  },
  summary: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  subLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  compareBox: {
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  compareTag: {
    fontSize: 11,
    fontWeight: '700',
  },
  compareText: {
    fontFamily: FONT_SERIF,
    fontSize: 16,
  },
  why: {
    fontSize: 13,
    lineHeight: 19,
  },
  point: {
    fontSize: 14,
    lineHeight: 21,
  },
  qPrompt: {
    fontFamily: FONT_SERIF,
    fontSize: 17,
  },
  opt: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  optText: {
    fontSize: 14,
    fontWeight: '500',
  },
  explain: {
    fontSize: 13,
    lineHeight: 19,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontFamily: FONT_SERIF,
    fontSize: 20,
  },
  cardSub: {
    fontSize: 13,
    lineHeight: 19,
  },
});
