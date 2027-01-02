import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { CORE_WORDS } from '../data/dictionary';
import { getAllLevelCounts, getWordsByLevel } from '../services/dictionary';
import { formatIntervalLabel, isDueForReview } from '../services/sm2';
import { speakEnglish } from '../services/speech';
import { FONT_SERIF, LEVEL_LABELS } from '../theme/theme';
import type { CEFRLevel, SRSRating } from '../types';
import { Badge, PageTitle, PaperCard, PrimaryButton, ProgressBar } from '../components/UI';

const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

type Mode = 'decks' | 'flashcard' | 'quiz';

export const VocabularyScreen: React.FC = () => {
  const { state, theme, reviewWord, addMistake, openWord } = useApp();
  const [mode, setMode] = useState<Mode>('decks');
  const [activeLevel, setActiveLevel] = useState<CEFRLevel>(state.selectedLevel);
  const [sessionWords, setSessionWords] = useState<typeof CORE_WORDS>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  const counts = useMemo(() => getAllLevelCounts(), []);
  const orderedLevels = useMemo(
    () => [state.selectedLevel, ...LEVELS.filter((l) => l !== state.selectedLevel)],
    [state.selectedLevel]
  );

  // Snapshot the active deck at session start so updating `state.reviews` never shifts
  // the current flashcard or quiz question mid-session.
  const deckWords = useMemo(() => {
    if (sessionWords.length > 0) return sessionWords;
    const words = getWordsByLevel(activeLevel);
    const pool = words.length > 0 ? words : CORE_WORDS.slice(0, 6);
    const due = pool.filter((w) => isDueForReview(state.reviews[w.id]));
    const source = due.length > 0 ? due : pool;
    return source.slice(0, 20);
  }, [sessionWords, activeLevel, state.reviews]);

  const currentCard = deckWords[cardIndex % deckWords.length];

  const startDeck = (lv: CEFRLevel, nextMode: 'flashcard' | 'quiz') => {
    const words = getWordsByLevel(lv);
    const pool = words.length > 0 ? words : CORE_WORDS.slice(0, 6);
    const due = pool.filter((w) => isDueForReview(state.reviews[w.id]));
    const source = due.length > 0 ? due : pool;
    setActiveLevel(lv);
    setSessionWords(source.slice(0, 20));
    setCardIndex(0);
    setFlipped(false);
    setQuizIndex(0);
    setQuizPicked(null);
    setQuizScore(0);
    setMode(nextMode);
  };

  const exitToDecks = () => {
    setMode('decks');
    setSessionWords([]);
    setQuizPicked(null);
  };

  const handleRate = (rating: SRSRating) => {
    reviewWord(currentCard.id, rating, currentCard.word, currentCard.meaningVi);
    setFlipped(false);
    setCardIndex((prev) => (prev + 1) % deckWords.length);
  };

  // Build quiz options for current quiz word
  const quizWord = deckWords[quizIndex % deckWords.length];
  const quizOptions = useMemo(() => {
    const candidates = CORE_WORDS.filter((w) => w.id !== quizWord.id);
    const distractors = [
      candidates[(quizIndex * 3 + 1) % candidates.length],
      candidates[(quizIndex * 3 + 7) % candidates.length],
      candidates[(quizIndex * 3 + 13) % candidates.length],
    ].filter(Boolean);
    const list = [quizWord, ...distractors];
    // Deterministic shuffle
    const shift = quizIndex % list.length;
    return [...list.slice(shift), ...list.slice(0, shift)];
  }, [quizWord, quizIndex]);

  if (mode === 'flashcard' && currentCard) {
    const ipa = state.accent === 'UK' ? currentCard.ipaUk : currentCard.ipaUs;
    const progress = state.reviews[currentCard.id];
    const ratings: Array<{ key: SRSRating; label: string; color: string; bg: string }> = [
      { key: 'again', label: 'Quên', color: theme.danger, bg: theme.dangerSoft },
      { key: 'hard', label: 'Khó', color: theme.warn, bg: theme.warnSoft },
      { key: 'good', label: 'Nhớ', color: theme.success, bg: theme.successSoft },
      { key: 'easy', label: 'Rất dễ', color: theme.accent, bg: theme.accentSoft },
    ];

    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: theme.bg }}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.studyHeader}>
          <Pressable onPress={exitToDecks} style={styles.backBtn}>
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Bộ {activeLevel}</Text>
          </Pressable>
          <Text style={[styles.counter, { color: theme.muted }]}>
            {(cardIndex % deckWords.length) + 1} / {deckWords.length}
          </Text>
        </View>
        <ProgressBar theme={theme} value={((cardIndex % deckWords.length) + 1) / deckWords.length} />

        <Pressable
          onPress={() => setFlipped((f) => !f)}
          style={[
            styles.flashcard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={styles.cardBadges}>
            <Badge label={currentCard.level} bg={theme.accentSoft} color={theme.accent} />
            <Badge label={currentCard.register} bg={theme.surface} color={theme.muted} />
          </View>

          <Text style={[styles.cardWord, { color: theme.ink }]}>{currentCard.word}</Text>
          <Text style={[styles.cardIpa, { color: theme.muted }]}>
            {state.accent} {ipa} · {currentCard.pos}
          </Text>

          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              speakEnglish(currentCard.word, { accent: state.accent });
            }}
            style={[styles.listenPill, { backgroundColor: theme.surface }]}
          >
            <Feather name="volume-2" size={15} color={theme.accent} />
            <Text style={[styles.listenText, { color: theme.ink }]}>Nghe phát âm</Text>
          </Pressable>

          {!flipped ? (
            <Text style={[styles.tapHint, { color: theme.subtle }]}>
              Chạm vào thẻ để xem nghĩa và ngữ cảnh
            </Text>
          ) : (
            <View style={[styles.answerArea, { borderTopColor: theme.border }]}>
              <Text style={[styles.cardMeaning, { color: theme.ink }]}>
                {currentCard.meaningVi}
              </Text>
              <Text style={[styles.cardNuance, { color: theme.muted }]}>
                {currentCard.nuanceVi}
              </Text>
              {currentCard.examples[0] ? (
                <View style={[styles.exampleBox, { backgroundColor: theme.surface }]}>
                  <Text style={[styles.exEn, { color: theme.ink }]}>
                    {currentCard.examples[0].en}
                  </Text>
                  <Text style={[styles.exVi, { color: theme.muted }]}>
                    {currentCard.examples[0].vi}
                  </Text>
                </View>
              ) : null}
              <Pressable onPress={() => openWord(currentCard)} hitSlop={6}>
                <Text style={[styles.detailLink, { color: theme.accent }]}>
                  Xem chi tiết collocation & lưu ý Vietlish →
                </Text>
              </Pressable>
            </View>
          )}
        </Pressable>

        {flipped ? (
          <View style={styles.ratingGrid}>
            {ratings.map((r) => (
              <Pressable
                key={r.key}
                onPress={() => handleRate(r.key)}
                style={[styles.rateBtn, { backgroundColor: r.bg }]}
              >
                <Text style={[styles.rateLabel, { color: r.color }]}>{r.label}</Text>
                <Text style={[styles.rateInterval, { color: theme.muted }]}>
                  {formatIntervalLabel(progress, currentCard.id, r.key)}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <PrimaryButton
            theme={theme}
            label="Lật thẻ xem nghĩa"
            onPress={() => setFlipped(true)}
            style={{ marginTop: 14 }}
          />
        )}
      </ScrollView>
    );
  }

  if (mode === 'quiz' && quizWord) {
    const isFinished = quizIndex >= deckWords.length;
    if (isFinished) {
      return (
        <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={styles.scroll}>
          <PaperCard theme={theme} style={{ alignItems: 'center', gap: 12, paddingVertical: 30 }}>
            <Badge label={`Hoàn thành bộ ${activeLevel}`} bg={theme.successSoft} color={theme.success} />
            <Text style={[styles.cardWord, { color: theme.ink }]}>
              {quizScore} / {deckWords.length}
            </Text>
            <Text style={[styles.cardNuance, { color: theme.muted, textAlign: 'center' }]}>
              Các câu chưa đúng đã được lưu tự động vào Sổ tay lỗi sai để bạn ôn lại.
            </Text>
            <PrimaryButton
              theme={theme}
              label="Quay lại danh sách bộ từ"
              onPress={exitToDecks}
              style={{ marginTop: 8, width: '100%' }}
            />
          </PaperCard>
        </ScrollView>
      );
    }

    const pickOption = (idx: number) => {
      if (quizPicked !== null) return;
      setQuizPicked(idx);
      const chosen = quizOptions[idx];
      if (chosen.id === quizWord.id) {
        setQuizScore((s) => s + 1);
        reviewWord(quizWord.id, 'good');
      } else {
        reviewWord(quizWord.id, 'again', quizWord.word, quizWord.meaningVi);
        addMistake({
          kind: 'vocab',
          title: quizWord.word,
          yourAnswer: chosen.meaningVi,
          betterAnswer: quizWord.meaningVi,
          noteVi: `Ví dụ: ${quizWord.examples[0]?.en ?? ''}`,
          wordId: quizWord.id,
        });
      }
    };

    return (
      <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={styles.scroll}>
        <View style={styles.studyHeader}>
          <Pressable onPress={exitToDecks} style={styles.backBtn}>
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Trắc nghiệm {activeLevel}</Text>
          </Pressable>
          <Text style={[styles.counter, { color: theme.muted }]}>
            {quizIndex + 1} / {deckWords.length}
          </Text>
        </View>
        <ProgressBar theme={theme} value={(quizIndex + 1) / deckWords.length} />

        <PaperCard theme={theme} style={{ marginTop: 14, gap: 12 }}>
          <Text style={[styles.quizHint, { color: theme.subtle }]}>CHỌN NGHĨA TỰ NHIÊN NHẤT</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={[styles.cardWord, { color: theme.ink }]}>{quizWord.word}</Text>
            <Pressable
              onPress={() => speakEnglish(quizWord.word, { accent: state.accent })}
              style={[styles.listenIcon, { backgroundColor: theme.surface }]}
            >
              <Feather name="volume-2" size={18} color={theme.accent} />
            </Pressable>
          </View>
          <Text style={[styles.cardIpa, { color: theme.muted }]}>
            {state.accent === 'UK' ? quizWord.ipaUk : quizWord.ipaUs} · {quizWord.pos}
          </Text>

          <View style={{ gap: 8, marginTop: 6 }}>
            {quizOptions.map((opt, idx) => {
              const isCorrect = opt.id === quizWord.id;
              const isPicked = quizPicked === idx;
              let bg = theme.surface;
              let border = theme.border;
              if (quizPicked !== null) {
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
                  key={opt.id}
                  onPress={() => pickOption(idx)}
                  style={[styles.quizOpt, { backgroundColor: bg, borderColor: border }]}
                >
                  <Text style={[styles.quizOptText, { color: theme.ink }]}>{opt.meaningVi}</Text>
                </Pressable>
              );
            })}
          </View>

          {quizPicked !== null ? (
            <PrimaryButton
              theme={theme}
              label={quizIndex + 1 >= deckWords.length ? 'Xem kết quả' : 'Câu tiếp theo'}
              icon="arrow-right"
              onPress={() => {
                setQuizPicked(null);
                setQuizIndex((i) => i + 1);
              }}
              style={{ marginTop: 4 }}
            />
          ) : null}
        </PaperCard>
      </ScrollView>
    );
  }

  // Decks view
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: 'transparent' }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <PageTitle
        theme={theme}
        kicker="Lặp lại ngắt quãng · SM-2"
        title="Từ vựng theo cấp độ"
        subtitle={`Ưu tiên bộ ${state.selectedLevel} của bạn lên đầu. Có thể học flashcard hoặc làm trắc nghiệm nhanh.`}
      />

      <View style={{ gap: 12 }}>
        {orderedLevels.map((lv) => {
          const isCurrent = lv === state.selectedLevel;
          const words = getWordsByLevel(lv);
          const due = words.filter((w) => isDueForReview(state.reviews[w.id])).length;
          return (
            <PaperCard
              key={lv}
              theme={theme}
              style={{
                gap: 10,
                borderColor: isCurrent ? theme.accent : theme.border,
              }}
            >
              <View style={styles.deckTop}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Badge
                    label={lv}
                    bg={isCurrent ? theme.accent : theme.surface}
                    color={isCurrent ? theme.accentInk : theme.ink}
                  />
                  <Text style={[styles.deckTitle, { color: theme.ink }]}>
                    {LEVEL_LABELS[lv].title}
                  </Text>
                  {isCurrent ? (
                    <Badge label="Đang học" bg={theme.accentSoft} color={theme.accent} />
                  ) : null}
                </View>
                <Text style={[styles.deckCount, { color: theme.subtle }]}>
                  {counts[lv].toLocaleString('vi-VN')} từ · {due.toLocaleString('vi-VN')} cần ôn
                </Text>
              </View>
              <Text style={[styles.deckDesc, { color: theme.muted }]}>
                {LEVEL_LABELS[lv].subtitle}
              </Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <PrimaryButton
                  theme={theme}
                  label="Flashcard"
                  icon="layers"
                  variant={isCurrent ? 'solid' : 'soft'}
                  onPress={() => startDeck(lv, 'flashcard')}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  theme={theme}
                  label="Trắc nghiệm"
                  icon="check-circle"
                  variant="outline"
                  onPress={() => startDeck(lv, 'quiz')}
                  style={{ flex: 1 }}
                />
              </View>
            </PaperCard>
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
  deckTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  deckTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  deckCount: {
    fontSize: 12,
  },
  deckDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  studyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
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
  counter: {
    fontSize: 13,
    fontWeight: '600',
  },
  flashcard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 24,
    marginTop: 16,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  cardBadges: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  cardWord: {
    fontFamily: FONT_SERIF,
    fontSize: 34,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  cardIpa: {
    fontSize: 13,
  },
  listenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    marginTop: 4,
  },
  listenText: {
    fontSize: 13,
    fontWeight: '600',
  },
  tapHint: {
    fontSize: 12,
    marginTop: 16,
  },
  answerArea: {
    borderTopWidth: 1,
    width: '100%',
    paddingTop: 16,
    marginTop: 12,
    alignItems: 'center',
    gap: 8,
  },
  cardMeaning: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  cardNuance: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  exampleBox: {
    borderRadius: 12,
    padding: 12,
    width: '100%',
    marginTop: 4,
    gap: 4,
  },
  exEn: {
    fontFamily: FONT_SERIF,
    fontSize: 14,
    lineHeight: 20,
  },
  exVi: {
    fontSize: 12,
    lineHeight: 17,
  },
  detailLink: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  ratingGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  rateBtn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 2,
  },
  rateLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  rateInterval: {
    fontSize: 11,
  },
  quizHint: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  listenIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quizOpt: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  quizOptText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
