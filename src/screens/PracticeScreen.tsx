import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import {
  PRACTICE_SENTENCES,
  WRITING_PROMPTS,
  compareSentenceWords,
  normalizeForCompare,
  type WordDiffItem,
} from '../data/practice';
import { recognizeSpeechOnce } from '../services/nativeBridge';
import { speakEnglish } from '../services/speech';
import { FONT_SERIF } from '../theme/theme';
import { Badge, PageTitle, PaperCard, PrimaryButton } from '../components/UI';

type PracticeTab = 'dictation' | 'shadowing' | 'scramble' | 'writing';

const TABS: Array<{ key: PracticeTab; label: string; icon: React.ComponentProps<typeof Feather>['name'] }> = [
  { key: 'dictation', label: 'Nghe chép', icon: 'headphones' },
  { key: 'shadowing', label: 'Phát âm', icon: 'mic' },
  { key: 'scramble', label: 'Sắp xếp câu', icon: 'shuffle' },
  { key: 'writing', label: 'Viết ngắn', icon: 'feather' },
];

export const PracticeScreen: React.FC = () => {
  const { state, theme, recordPracticeActivity, addJournalEntry } = useApp();
  const [tab, setTab] = useState<PracticeTab>('dictation');

  // Filter sentences prioritizing user's level first
  const orderedSentences = useMemo(() => {
    const exact = PRACTICE_SENTENCES.filter((s) => s.level === state.selectedLevel);
    const others = PRACTICE_SENTENCES.filter((s) => s.level !== state.selectedLevel);
    return [...exact, ...others];
  }, [state.selectedLevel]);

  const [idx, setIdx] = useState(0);
  const current = orderedSentences[idx % orderedSentences.length];

  // Dictation state
  const [speed, setSpeed] = useState(0.95);
  const [dictInput, setDictInput] = useState('');
  const [dictResult, setDictResult] = useState<{ scorePct: number; items: WordDiffItem[] } | null>(null);

  // Shadowing state
  const [listening, setListening] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [shadowResult, setShadowResult] = useState<{ scorePct: number; items: WordDiffItem[] } | null>(null);
  const [shadowErr, setShadowErr] = useState<string | null>(null);

  // Scramble state
  const targetTokens = useMemo(() => normalizeForCompare(current.en), [current.en]);
  const shuffledTokens = useMemo(() => {
    const copy = targetTokens.map((w, i) => ({ id: `${current.id}-${i}-${w}`, word: w }));
    // Deterministic shuffle so chips don't jump on re-render
    return copy.sort((a, b) => ((a.word.charCodeAt(0) * 31 + a.id.length) % 17) - ((b.word.charCodeAt(0) * 31 + b.id.length) % 17));
  }, [targetTokens, current.id]);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [scrambleChecked, setScrambleChecked] = useState<'ok' | 'wrong' | null>(null);

  // Writing state
  const activePrompt = useMemo(
    () => WRITING_PROMPTS.find((p) => p.level === state.selectedLevel) ?? WRITING_PROMPTS[0],
    [state.selectedLevel]
  );
  const [writingDraft, setWritingDraft] = useState('');
  const [writingFeedback, setWritingFeedback] = useState<string | null>(null);

  const nextSentence = () => {
    setIdx((prev) => (prev + 1) % orderedSentences.length);
    setDictInput('');
    setDictResult(null);
    setSpokenText('');
    setShadowResult(null);
    setShadowErr(null);
    setPickedIds([]);
    setScrambleChecked(null);
  };

  const checkDictation = () => {
    if (!dictInput.trim()) return;
    const res = compareSentenceWords(current.en, dictInput);
    setDictResult(res);
    recordPracticeActivity();
  };

  const startShadowing = async () => {
    setShadowErr(null);
    setListening(true);
    try {
      const text = await recognizeSpeechOnce(state.accent);
      if (text) {
        setSpokenText(text);
        setShadowResult(compareSentenceWords(current.en, text));
        recordPracticeActivity();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Chưa nghe rõ giọng nói.';
      if (!/cancel|hủy|chưa ghi/i.test(msg)) setShadowErr(msg);
    } finally {
      setListening(false);
    }
  };

  const checkScramble = () => {
    const built = pickedIds
      .map((id) => shuffledTokens.find((t) => t.id === id)?.word ?? '')
      .join(' ');
    const target = targetTokens.join(' ');
    setScrambleChecked(built === target ? 'ok' : 'wrong');
    recordPracticeActivity();
  };

  const submitWriting = () => {
    const clean = writingDraft.trim();
    if (!clean) return;
    const words = clean.split(/\s+/).filter(Boolean);
    const lower = clean.toLowerCase();
    const usedKeywords = activePrompt.keywords.filter((k) => lower.includes(k.toLowerCase()));
    let tip = '';

    if (words.length < 8) {
      tip = 'Đoạn hơi ngắn — thử viết thêm 1 câu lý do hoặc ví dụ ngắn nhé.';
    } else if (/i am boring/i.test(clean)) {
      tip = 'Lưu ý: dùng "I am bored" (cảm xúc của mình), không dùng "boring".';
    } else if (/on the morning/i.test(clean)) {
      tip = 'Lưu ý: buổi sáng chung chung dùng "in the morning".';
    } else if (usedKeywords.length >= 2) {
      tip = `Rất tự nhiên! Bạn đã dùng tốt các từ khóa: ${usedKeywords.join(', ')}.`;
    } else {
      tip = `Câu rõ ý rồi! Lần tới bạn có thể thử thêm cụm gợi ý: ${activePrompt.keywords.slice(0, 3).join(', ')}.`;
    }

    setWritingFeedback(tip);
    addJournalEntry({
      promptEn: activePrompt.promptEn,
      text: clean,
      wordCount: words.length,
      feedbackVi: tip,
    });
  };

  const renderDiffChips = (items: WordDiffItem[]) => (
    <View style={styles.diffWrap}>
      {items.map((item, i) => (
        <View
          key={`${item.word}-${i}`}
          style={[
            styles.diffChip,
            { backgroundColor: item.matched ? theme.successSoft : theme.dangerSoft },
          ]}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: '600',
              color: item.matched ? theme.success : theme.danger,
            }}
          >
            {item.word}
          </Text>
        </View>
      ))}
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: 'transparent' }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <PageTitle
        theme={theme}
        kicker="4 kỹ năng cốt lõi"
        title="Luyện tập tổng hợp"
        subtitle="Nghe chép chính tả, kiểm tra phát âm, sắp xếp câu và viết ngắn mỗi ngày."
      />

      {/* Mode tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginBottom: 16 }}
        contentContainerStyle={{ gap: 8 }}
      >
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => setTab(t.key)}
              style={[
                styles.tabChip,
                {
                  backgroundColor: active ? theme.accent : theme.card,
                  borderColor: active ? theme.accent : theme.border,
                },
              ]}
            >
              <Feather
                name={t.icon}
                size={14}
                color={active ? theme.accentInk : theme.muted}
              />
              <Text
                style={[
                  styles.tabText,
                  { color: active ? theme.accentInk : theme.ink },
                ]}
              >
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {tab === 'dictation' ? (
        <PaperCard theme={theme} style={{ gap: 12 }}>
          <View style={styles.cardTop}>
            <Badge label={current.level} bg={theme.accentSoft} color={theme.accent} />
            <Text style={[styles.counter, { color: theme.subtle }]}>
              Câu {(idx % orderedSentences.length) + 1}/{orderedSentences.length}
            </Text>
          </View>

          <Text style={[styles.promptTitle, { color: theme.ink }]}>
            Nghe và chép lại câu bạn vừa nghe:
          </Text>
          <Text style={[styles.subText, { color: theme.muted }]}>
            Gợi ý nghĩa: {current.vi}
          </Text>

          <View style={styles.audioBar}>
            <PrimaryButton
              theme={theme}
              label="Nghe câu mẫu"
              icon="volume-2"
              onPress={() => speakEnglish(current.en, { accent: state.accent, rate: speed })}
              style={{ flex: 1 }}
            />
            {[0.75, 0.95, 1.2].map((sp) => (
              <Pressable
                key={sp}
                onPress={() => setSpeed(sp)}
                style={[
                  styles.speedBtn,
                  {
                    backgroundColor: speed === sp ? theme.accentSoft : theme.surface,
                    borderColor: speed === sp ? theme.accent : theme.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: speed === sp ? theme.accent : theme.muted,
                  }}
                >
                  {sp === 0.95 ? '1x' : `${sp}x`}
                </Text>
              </Pressable>
            ))}
          </View>

          <TextInput
            value={dictInput}
            onChangeText={setDictInput}
            placeholder="Gõ lại câu tiếng Anh bạn nghe được..."
            placeholderTextColor={theme.subtle}
            multiline
            style={[
              styles.textarea,
              { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink },
            ]}
          />

          <View style={{ flexDirection: 'row', gap: 8 }}>
            <PrimaryButton
              theme={theme}
              label="Kiểm tra"
              icon="check"
              onPress={checkDictation}
              style={{ flex: 1.4 }}
            />
            <PrimaryButton
              theme={theme}
              label="Câu khác"
              variant="outline"
              onPress={nextSentence}
              style={{ flex: 0.8 }}
            />
          </View>

          {dictResult ? (
            <View style={[styles.resultBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.scoreText, { color: theme.ink }]}>
                Độ chính xác: <Text style={{ color: theme.accent }}>{dictResult.scorePct}%</Text>
              </Text>
              {renderDiffChips(dictResult.items)}
              <Text style={[styles.subText, { color: theme.muted, marginTop: 4 }]}>
                Câu chuẩn: <Text style={{ fontFamily: FONT_SERIF, color: theme.ink }}>{current.en}</Text>
              </Text>
              <Text style={[styles.tipText, { color: theme.warn }]}>{current.focusTip}</Text>
            </View>
          ) : null}
        </PaperCard>
      ) : null}

      {tab === 'shadowing' ? (
        <PaperCard theme={theme} style={{ gap: 12 }}>
          <View style={styles.cardTop}>
            <Badge label={current.level} bg={theme.accentSoft} color={theme.accent} />
            <Text style={[styles.counter, { color: theme.subtle }]}>
              Câu {(idx % orderedSentences.length) + 1}/{orderedSentences.length}
            </Text>
          </View>

          <Text style={[styles.bigSentence, { color: theme.ink }]}>{current.en}</Text>
          <Text style={[styles.subText, { color: theme.muted }]}>{current.vi}</Text>
          <Text style={[styles.tipText, { color: theme.warn }]}>Mẹo: {current.focusTip}</Text>

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
            <PrimaryButton
              theme={theme}
              label="Nghe mẫu"
              icon="volume-2"
              variant="soft"
              onPress={() => speakEnglish(current.en, { accent: state.accent, rate: 0.9 })}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              theme={theme}
              label={listening ? 'Đang nghe...' : 'Bấm đọc theo'}
              icon="mic"
              onPress={() => {
                void startShadowing();
              }}
              style={{ flex: 1.2 }}
            />
          </View>

          {shadowErr ? (
            <Text style={{ fontSize: 12, color: theme.danger }}>{shadowErr}</Text>
          ) : null}

          {shadowResult ? (
            <View style={[styles.resultBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.scoreText, { color: theme.ink }]}>
                Độ khớp phát âm: <Text style={{ color: theme.accent }}>{shadowResult.scorePct}%</Text>
              </Text>
              <Text style={[styles.subText, { color: theme.muted }]}>
                Máy nghe được: “{spokenText}”
              </Text>
              {renderDiffChips(shadowResult.items)}
            </View>
          ) : null}

          <PrimaryButton
            theme={theme}
            label="Chuyển câu tiếp theo"
            variant="outline"
            icon="arrow-right"
            onPress={nextSentence}
          />
        </PaperCard>
      ) : null}

      {tab === 'scramble' ? (
        <PaperCard theme={theme} style={{ gap: 12 }}>
          <View style={styles.cardTop}>
            <Badge label={current.level} bg={theme.accentSoft} color={theme.accent} />
            <Text style={[styles.counter, { color: theme.subtle }]}>
              Câu {(idx % orderedSentences.length) + 1}/{orderedSentences.length}
            </Text>
          </View>

          <Text style={[styles.promptTitle, { color: theme.ink }]}>
            Ghép các từ thành câu tự nhiên:
          </Text>
          <Text style={[styles.subText, { color: theme.muted }]}>{current.vi}</Text>

          {/* Answer area */}
          <View
            style={[
              styles.answerSlot,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            {pickedIds.length === 0 ? (
              <Text style={{ color: theme.subtle, fontSize: 13 }}>
                Chạm vào các thẻ từ bên dưới để xếp câu...
              </Text>
            ) : (
              pickedIds.map((id) => {
                const tok = shuffledTokens.find((t) => t.id === id);
                if (!tok) return null;
                return (
                  <Pressable
                    key={id}
                    onPress={() => {
                      setPickedIds((prev) => prev.filter((x) => x !== id));
                      setScrambleChecked(null);
                    }}
                    style={[styles.wordPill, { backgroundColor: theme.accentSoft, borderColor: theme.accent }]}
                  >
                    <Text style={{ color: theme.accent, fontWeight: '600', fontSize: 14 }}>
                      {tok.word}
                    </Text>
                  </Pressable>
                );
              })
            )}
          </View>

          {/* Pool */}
          <View style={styles.diffWrap}>
            {shuffledTokens.map((tok) => {
              const used = pickedIds.includes(tok.id);
              return (
                <Pressable
                  key={tok.id}
                  disabled={used}
                  onPress={() => {
                    setPickedIds((prev) => [...prev, tok.id]);
                    setScrambleChecked(null);
                  }}
                  style={[
                    styles.wordPill,
                    {
                      backgroundColor: used ? theme.surface : theme.card,
                      borderColor: theme.border,
                      opacity: used ? 0.35 : 1,
                    },
                  ]}
                >
                  <Text style={{ color: theme.ink, fontSize: 14 }}>{tok.word}</Text>
                </Pressable>
              );
            })}
          </View>

          {scrambleChecked ? (
            <View
              style={[
                styles.resultBox,
                {
                  backgroundColor: scrambleChecked === 'ok' ? theme.successSoft : theme.dangerSoft,
                  borderColor: scrambleChecked === 'ok' ? theme.success : theme.danger,
                },
              ]}
            >
              <Text
                style={{
                  fontWeight: '700',
                  fontSize: 13,
                  color: scrambleChecked === 'ok' ? theme.success : theme.danger,
                }}
              >
                {scrambleChecked === 'ok'
                  ? 'Chính xác! Rất tự nhiên.'
                  : `Chưa đúng thứ tự. Gợi ý: ${current.en}`}
              </Text>
            </View>
          ) : null}

          <View style={{ flexDirection: 'row', gap: 8 }}>
            <PrimaryButton
              theme={theme}
              label="Kiểm tra"
              icon="check"
              onPress={checkScramble}
              style={{ flex: 1.2 }}
            />
            <PrimaryButton
              theme={theme}
              label="Làm lại"
              variant="outline"
              onPress={() => {
                setPickedIds([]);
                setScrambleChecked(null);
              }}
              style={{ flex: 0.8 }}
            />
            <PrimaryButton
              theme={theme}
              label="Câu khác"
              variant="soft"
              onPress={nextSentence}
              style={{ flex: 0.9 }}
            />
          </View>
        </PaperCard>
      ) : null}

      {tab === 'writing' ? (
        <View style={{ gap: 14 }}>
          <PaperCard theme={theme} style={{ gap: 10 }}>
            <Badge label={`Chủ đề ${activePrompt.level}`} bg={theme.accentSoft} color={theme.accent} />
            <Text style={[styles.promptTitle, { color: theme.ink }]}>{activePrompt.titleVi}</Text>
            <Text style={[styles.bigSentence, { color: theme.ink, fontSize: 19 }]}>
              {activePrompt.promptEn}
            </Text>
            <Text style={[styles.subText, { color: theme.muted }]}>{activePrompt.hintVi}</Text>

            <TextInput
              value={writingDraft}
              onChangeText={setWritingDraft}
              placeholder="Viết 2–3 câu ngắn bằng tiếng Anh..."
              placeholderTextColor={theme.subtle}
              multiline
              style={[
                styles.textarea,
                {
                  minHeight: 110,
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.ink,
                },
              ]}
            />

            <PrimaryButton
              theme={theme}
              label="Lưu & nhận góp ý"
              icon="check-circle"
              onPress={submitWriting}
            />

            {writingFeedback ? (
              <View style={[styles.resultBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={[styles.scoreText, { color: theme.accent }]}>Góp ý nhanh</Text>
                <Text style={[styles.subText, { color: theme.ink }]}>{writingFeedback}</Text>
                <Text style={[styles.subText, { color: theme.muted, marginTop: 6 }]}>
                  Bài mẫu tham khảo: “{activePrompt.sampleEn}”
                </Text>
              </View>
            ) : null}
          </PaperCard>

          {state.journalEntries.length > 0 ? (
            <PaperCard theme={theme} style={{ gap: 10 }}>
              <Text style={[styles.promptTitle, { color: theme.ink }]}>
                Nhật ký đã viết ({state.journalEntries.length})
              </Text>
              {state.journalEntries.slice(0, 5).map((j) => (
                <View
                  key={j.id}
                  style={{ borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 8, gap: 3 }}
                >
                  <Text style={{ fontSize: 11, color: theme.subtle }}>
                    {j.dateKey} · {j.wordCount} từ
                  </Text>
                  <Text style={{ fontFamily: FONT_SERIF, fontSize: 14, color: theme.ink }}>
                    {j.text}
                  </Text>
                  <Text style={{ fontSize: 12, color: theme.muted }}>{j.feedbackVi}</Text>
                </View>
              ))}
            </PaperCard>
          ) : null}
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
  tabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 99,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  counter: {
    fontSize: 12,
    fontWeight: '600',
  },
  promptTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  bigSentence: {
    fontFamily: FONT_SERIF,
    fontSize: 22,
    lineHeight: 30,
  },
  subText: {
    fontSize: 13,
    lineHeight: 19,
  },
  tipText: {
    fontSize: 12,
    lineHeight: 18,
  },
  audioBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  speedBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 11,
  },
  textarea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 82,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  resultBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  scoreText: {
    fontSize: 13,
    fontWeight: '700',
  },
  diffWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  diffChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  answerSlot: {
    minHeight: 62,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
  },
  wordPill: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
