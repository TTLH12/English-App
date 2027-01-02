import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { GRAMMAR_LESSONS } from '../data/grammar';
import { ENGLISH_TENSES, type TenseGroup, type TenseLesson } from '../data/tenses';
import {
  ENGLISH_PHRASES,
  PHRASE_CATEGORIES,
  type PhraseCategory,
} from '../data/phrases';
import { speakEnglish } from '../services/speech';
import { FONT_SERIF } from '../theme/theme';
import type { GrammarLesson } from '../types';
import { Badge, PageTitle, PaperCard, PrimaryButton } from '../components/UI';

type GrammarTab = 'tenses' | 'phrases' | 'lessons';

const TENSE_GROUPS: Array<'Tất cả' | TenseGroup> = ['Tất cả', 'Hiện tại', 'Quá khứ', 'Tương lai'];

export const GrammarScreen: React.FC = () => {
  const { state, theme, addMistake, markGrammarDone } = useApp();
  const [tab, setTab] = useState<GrammarTab>('tenses');

  // Lessons (Vietlish) state
  const [selected, setSelected] = useState<GrammarLesson | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  // Tenses state
  const [tenseGroup, setTenseGroup] = useState<'Tất cả' | TenseGroup>('Tất cả');
  const [selectedTense, setSelectedTense] = useState<TenseLesson | null>(null);
  const [tensePicked, setTensePicked] = useState<number | null>(null);

  // Phrases state
  const [phraseCat, setPhraseCat] = useState<'Tất cả' | PhraseCategory>('Tất cả');

  const filteredTenses = useMemo(
    () =>
      tenseGroup === 'Tất cả'
        ? ENGLISH_TENSES
        : ENGLISH_TENSES.filter((t) => t.group === tenseGroup),
    [tenseGroup]
  );

  const filteredPhrases = useMemo(
    () =>
      phraseCat === 'Tất cả'
        ? ENGLISH_PHRASES
        : ENGLISH_PHRASES.filter((p) => p.category === phraseCat),
    [phraseCat]
  );

  const allLessons = [...state.customGrammar, ...GRAMMAR_LESSONS];

  // Detail view: Tense
  if (selectedTense) {
    const q = selectedTense.quiz;
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: 'transparent' }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable
            onPress={() => {
              setSelectedTense(null);
              setTensePicked(null);
            }}
            style={styles.backBtn}
          >
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>12 thì tiếng Anh</Text>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Badge label={selectedTense.group} bg={theme.aquaSoft} color={theme.aqua} />
            <Badge label={selectedTense.level} bg={theme.accentSoft} color={theme.accent} />
          </View>
        </View>

        <Text style={[styles.title, { color: theme.ink }]}>{selectedTense.nameVi}</Text>
        <Text style={[styles.summary, { color: theme.accent, fontWeight: '600' }]}>
          {selectedTense.nameEn}
        </Text>
        <Text style={[styles.summary, { color: theme.muted }]}>{selectedTense.usageVi}</Text>

        {/* Formulas */}
        <PaperCard theme={theme} style={{ gap: 8, marginTop: 14 }}>
          <Text style={[styles.subLabel, { color: theme.subtle }]}>CÔNG THỨC</Text>
          <View style={[styles.formulaRow, { backgroundColor: theme.successSoft }]}>
            <Text style={[styles.formulaSign, { color: theme.success }]}>+</Text>
            <Text style={[styles.formulaText, { color: theme.ink }]}>
              {selectedTense.formula.affirmative}
            </Text>
          </View>
          <View style={[styles.formulaRow, { backgroundColor: theme.dangerSoft }]}>
            <Text style={[styles.formulaSign, { color: theme.danger }]}>−</Text>
            <Text style={[styles.formulaText, { color: theme.ink }]}>
              {selectedTense.formula.negative}
            </Text>
          </View>
          <View style={[styles.formulaRow, { backgroundColor: theme.accentSoft }]}>
            <Text style={[styles.formulaSign, { color: theme.accent }]}>?</Text>
            <Text style={[styles.formulaText, { color: theme.ink }]}>
              {selectedTense.formula.question}
            </Text>
          </View>
        </PaperCard>

        {/* Signal words */}
        <PaperCard theme={theme} style={{ gap: 8, marginTop: 12 }}>
          <Text style={[styles.subLabel, { color: theme.subtle }]}>DẤU HIỆU NHẬN BIẾT</Text>
          <View style={styles.chipWrap}>
            {selectedTense.signals.map((sig) => (
              <Badge key={sig} label={sig} bg={theme.surfaceStrong} color={theme.ink} />
            ))}
          </View>
        </PaperCard>

        {/* Examples */}
        <PaperCard theme={theme} style={{ gap: 10, marginTop: 12 }}>
          <Text style={[styles.subLabel, { color: theme.subtle }]}>VÍ DỤ TỰ NHIÊN</Text>
          {selectedTense.examples.map((ex, idx) => (
            <Pressable
              key={idx}
              onPress={() => speakEnglish(ex.en, { accent: state.accent })}
              style={[styles.exampleBox, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <Text style={[styles.exampleEn, { color: theme.ink }]}>{ex.en}</Text>
                <Feather name="volume-2" size={14} color={theme.accent} />
              </View>
              <Text style={[styles.exampleVi, { color: theme.muted }]}>{ex.vi}</Text>
            </Pressable>
          ))}
        </PaperCard>

        {/* Common mistake */}
        <PaperCard
          theme={theme}
          style={{
            gap: 6,
            marginTop: 12,
            backgroundColor: theme.warnSoft,
          }}
        >
          <Text style={[styles.subLabel, { color: theme.warn }]}>LỖI HAY GẶP</Text>
          <Text style={[styles.point, { color: theme.ink }]}>{selectedTense.mistakeVi}</Text>
        </PaperCard>

        {/* Quick Quiz */}
        <PaperCard theme={theme} style={{ gap: 10, marginTop: 12 }}>
          <Text style={[styles.subLabel, { color: theme.subtle }]}>KIỂM TRA NHANH</Text>
          <Text style={[styles.qPrompt, { color: theme.ink }]}>{q.prompt}</Text>
          <View style={{ gap: 7 }}>
            {q.options.map((opt, oi) => {
              const isCorrect = oi === q.correctIndex;
              const isPicked = tensePicked === oi;
              let bg = theme.surface;
              let border = theme.border;
              if (tensePicked !== null) {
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
                    if (tensePicked !== null) return;
                    setTensePicked(oi);
                    if (!isCorrect) {
                      addMistake({
                        kind: 'grammar',
                        title: selectedTense.nameVi,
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
          {tensePicked !== null ? (
            <Text style={[styles.explain, { color: theme.muted }]}>{q.explanationVi}</Text>
          ) : null}
        </PaperCard>
      </ScrollView>
    );
  }

  // Detail view: Vietlish lesson
  if (selected) {
    const allAnswered = selected.quiz.every((_, idx) => answers[idx] !== undefined);
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: 'transparent' }}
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
            <Text style={[styles.backText, { color: theme.ink }]}>Lỗi Vietlish</Text>
          </Pressable>
          <Badge label={selected.level} bg={theme.accentSoft} color={theme.accent} />
        </View>

        <Text style={[styles.title, { color: theme.ink }]}>{selected.title}</Text>
        <Text style={[styles.summary, { color: theme.muted }]}>{selected.summaryVi}</Text>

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

        <PaperCard theme={theme} style={{ gap: 8, marginTop: 12 }}>
          <Text style={[styles.subLabel, { color: theme.subtle }]}>GHI NHỚ NGẮN</Text>
          {selected.points.map((p, idx) => (
            <Text key={idx} style={[styles.point, { color: theme.ink }]}>
              •  {p}
            </Text>
          ))}
        </PaperCard>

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

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: 'transparent' }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <PageTitle
        theme={theme}
        kicker={`12 thì · ${ENGLISH_PHRASES.length} cụm từ · ${allLessons.length} bài Vietlish`}
        title="Ngữ pháp & Cụm từ"
        subtitle="Đủ 12 thì tiếng Anh, cụm danh từ, cụm động từ, thành ngữ và lỗi hay gặp."
      />

      {/* 3 crisp glass mode tabs */}
      <View
        style={[
          styles.modeSwitch,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        {(
          [
            { key: 'tenses', label: '12 Thì' },
            { key: 'phrases', label: 'Cụm từ & DT' },
            { key: 'lessons', label: 'Vietlish' },
          ] as Array<{ key: GrammarTab; label: string }>
        ).map((item) => {
          const active = tab === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setTab(item.key)}
              style={[
                styles.modeBtn,
                { backgroundColor: active ? theme.accent : 'transparent' },
              ]}
            >
              <Text
                style={[
                  styles.modeBtnText,
                  { color: active ? theme.accentInk : theme.muted },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {tab === 'tenses' ? (
        <View style={{ gap: 12 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 6 }}
          >
            {TENSE_GROUPS.map((g) => {
              const active = tenseGroup === g;
              return (
                <Pressable
                  key={g}
                  onPress={() => setTenseGroup(g)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? theme.aquaSoft : theme.card,
                      borderColor: active ? theme.aqua : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: active ? theme.aqua : theme.muted,
                    }}
                  >
                    {g}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {filteredTenses.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => {
                setSelectedTense(t);
                setTensePicked(null);
              }}
            >
              <PaperCard theme={theme} style={{ gap: 6 }}>
                <View style={styles.cardTop}>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <Badge label={t.group} bg={theme.aquaSoft} color={theme.aqua} />
                    <Badge label={t.level} bg={theme.accentSoft} color={theme.accent} />
                  </View>
                  <Feather name="chevron-right" size={16} color={theme.subtle} />
                </View>
                <Text style={[styles.cardTitle, { color: theme.ink }]}>{t.nameVi}</Text>
                <Text style={[styles.cardSub, { color: theme.accent, fontWeight: '600' }]}>
                  {t.nameEn} · {t.formula.affirmative}
                </Text>
                <Text style={[styles.cardSub, { color: theme.muted }]}>{t.usageVi}</Text>
                <Text style={[styles.previewEx, { color: theme.ink }]}>
                  “{t.examples[0]?.en}”
                </Text>
              </PaperCard>
            </Pressable>
          ))}
        </View>
      ) : null}

      {tab === 'phrases' ? (
        <View style={{ gap: 12 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 6 }}
          >
            {PHRASE_CATEGORIES.map((cat) => {
              const active = phraseCat === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setPhraseCat(cat)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? theme.accentSoft : theme.card,
                      borderColor: active ? theme.accent : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: active ? theme.accent : theme.muted,
                    }}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {filteredPhrases.map((p) => (
            <PaperCard key={p.id} theme={theme} style={{ gap: 6 }}>
              <View style={styles.cardTop}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  <Badge label={p.category} bg={theme.aquaSoft} color={theme.aqua} />
                  <Badge label={p.level} bg={theme.accentSoft} color={theme.accent} />
                  {p.structure ? (
                    <Badge label={p.structure} bg={theme.surface} color={theme.muted} />
                  ) : null}
                </View>
                <Pressable
                  onPress={() => speakEnglish(p.phrase, { accent: state.accent })}
                  style={[styles.audioCircle, { backgroundColor: theme.accentSoft }]}
                  hitSlop={6}
                >
                  <Feather name="volume-2" size={14} color={theme.accent} />
                </Pressable>
              </View>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>{p.phrase}</Text>
              <Text style={[styles.meaningText, { color: theme.accent }]}>{p.meaningVi}</Text>
              <Text style={[styles.cardSub, { color: theme.muted }]}>{p.nuanceVi}</Text>
              <Pressable
                onPress={() => speakEnglish(p.exampleEn, { accent: state.accent })}
                style={[styles.exampleBox, { backgroundColor: theme.surface, borderColor: theme.border, marginTop: 2 }]}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={[styles.exampleEn, { color: theme.ink }]}>{p.exampleEn}</Text>
                  <Feather name="volume-2" size={13} color={theme.muted} />
                </View>
                <Text style={[styles.exampleVi, { color: theme.muted }]}>{p.exampleVi}</Text>
              </Pressable>
            </PaperCard>
          ))}
        </View>
      ) : null}

      {tab === 'lessons' ? (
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
  modeSwitch: {
    flexDirection: 'row',
    borderWidth: 1.2,
    borderRadius: 99,
    padding: 4,
    gap: 4,
    marginBottom: 14,
  },
  modeBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 99,
  },
  modeBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  filterChip: {
    borderWidth: 1.2,
    borderRadius: 99,
    paddingHorizontal: 13,
    paddingVertical: 7,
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
    fontWeight: '700',
  },
  title: {
    fontFamily: FONT_SERIF,
    fontSize: 25,
    fontWeight: '700',
    lineHeight: 32,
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
  formulaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  formulaSign: {
    fontSize: 16,
    fontWeight: '800',
    width: 16,
    textAlign: 'center',
  },
  formulaText: {
    fontSize: 14,
    fontWeight: '600',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  exampleBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
    gap: 3,
  },
  exampleEn: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    lineHeight: 20,
  },
  exampleVi: {
    fontSize: 12,
    lineHeight: 17,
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
    fontSize: 15,
    fontWeight: '600',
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
    fontSize: 16,
    fontWeight: '600',
  },
  opt: {
    borderWidth: 1.2,
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  optText: {
    fontSize: 14,
    fontWeight: '600',
  },
  explain: {
    fontSize: 13,
    lineHeight: 19,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontFamily: FONT_SERIF,
    fontSize: 19,
    fontWeight: '700',
  },
  meaningText: {
    fontSize: 14,
    fontWeight: '700',
  },
  cardSub: {
    fontSize: 13,
    lineHeight: 19,
  },
  previewEx: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 2,
  },
  audioCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
