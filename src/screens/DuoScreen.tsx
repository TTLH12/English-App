import React, { useEffect, useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { getWordsByLevel } from '../services/dictionary';
import { SPEAKING_SCENARIOS } from '../data/scenarios';
import { speakEnglish } from '../services/speech';
import { FONT_SERIF } from '../theme/theme';
import type { CEFRLevel, WordEntry } from '../types';
import { Badge, PageTitle, PaperCard, PrimaryButton, ProgressBar } from '../components/UI';

type DuoMode = 'hub' | 'pomodoro' | 'versus' | 'challenge' | 'roleplay';
const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const BREAK_TOPICS = [
  'Kể về 1 bộ phim hoặc video hay bạn vừa xem gần đây.',
  'Hôm nay có chuyện gì vui hoặc bất ngờ xảy ra với bạn không?',
  'Nếu được nghỉ 3 ngày cuối tuần này, bạn muốn đi đâu nhất?',
  'Đố nhau 3 từ tiếng Anh mới vừa học trong 25 phút vừa rồi!',
];

interface QuizItem {
  word: WordEntry;
  options: string[];
  correctIdx: number;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildSeededQuiz(level: CEFRLevel, seed: number, count: number): QuizItem[] {
  const pool = getWordsByLevel(level);
  const safePool = pool.length >= 12 ? pool : getWordsByLevel('B1');
  const rng = seededRand(seed);
  const shuffled = [...safePool].sort(() => rng() - 0.5);
  const picked = shuffled.slice(0, Math.min(count, shuffled.length));

  return picked.map((word) => {
    const distractors: string[] = [];
    let guard = 0;
    while (distractors.length < 3 && guard < 100) {
      guard += 1;
      const cand = safePool[Math.floor(rng() * safePool.length)];
      if (cand.id !== word.id && !distractors.includes(cand.meaningVi)) {
        distractors.push(cand.meaningVi);
      }
    }
    const opts = [word.meaningVi, ...distractors].sort(() => rng() - 0.5);
    return { word, options: opts, correctIdx: opts.indexOf(word.meaningVi) };
  });
}

function parseChallengeCode(raw: string): { level: CEFRLevel; seed: number } | null {
  const m = raw.trim().toUpperCase().match(/^VOCA-(A1|A2|B1|B2|C1|C2)-(\d{3,6})$/);
  if (!m) return null;
  return { level: m[1] as CEFRLevel, seed: Number(m[2]) };
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const DuoScreen: React.FC = () => {
  const { state, theme, recordPracticeActivity, setRoute } = useApp();
  const [mode, setMode] = useState<DuoMode>('hub');
  const [level, setLevel] = useState<CEFRLevel>(state.selectedLevel);

  // Pomodoro state (25 min study / 5 min break)
  const [phase, setPhase] = useState<'study' | 'break'>('study');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [breakTipIdx, setBreakTipIdx] = useState(0);
  const [mediaUrl, setMediaUrl] = useState('');

  // Versus state
  const [p1Name, setP1Name] = useState(state.displayName || 'Người 1');
  const [p2Name, setP2Name] = useState(state.friends[0]?.name || 'Bạn học');
  const [started, setStarted] = useState(false);
  const [questions, setQuestions] = useState<QuizItem[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [scores, setScores] = useState<[number, number]>([0, 0]);

  // Challenge Code state
  const [codeInput, setCodeInput] = useState('');
  const [activeCode, setActiveCode] = useState('');
  const [codeErr, setCodeErr] = useState<string | null>(null);
  const [challengeDone, setChallengeDone] = useState(false);
  const [challengeScore, setChallengeScore] = useState(0);

  // Roleplay state
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [showVi, setShowVi] = useState(true);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          const nextPhase = phase === 'study' ? 'break' : 'study';
          setPhase(nextPhase);
          if (nextPhase === 'break') {
            setBreakTipIdx((i) => (i + 1) % BREAK_TOPICS.length);
            recordPracticeActivity();
          }
          setTimerRunning(false);
          return nextPhase === 'study' ? 25 * 60 : 5 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, phase, recordPracticeActivity]);

  const currentScenario = useMemo(
    () => SPEAKING_SCENARIOS[scenarioIdx % SPEAKING_SCENARIOS.length],
    [scenarioIdx]
  );

  // ===== GATE: REQUIRE ACCOUNT ID TO USE STUDY TOGETHER =====
  if (!state.hasAccount || !state.userId) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: 'transparent' }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <PageTitle
          theme={theme}
          kicker="Yêu cầu mã ID"
          title="Học cùng bạn"
          subtitle="Tạo nhanh tài khoản bằng tên để nhận mã ID riêng trước khi mở phòng học chung, Pomodoro và thi đấu cùng bạn."
        />
        <PaperCard theme={theme} style={{ gap: 12, alignItems: 'center', paddingVertical: 26 }}>
          <View style={[styles.iconBox, { backgroundColor: theme.accentSoft, width: 58, height: 58, borderRadius: 29 }]}>
            <Feather name="lock" size={24} color={theme.accent} />
          </View>
          <Text style={[styles.cardTitle, { color: theme.ink, textAlign: 'center' }]}>
            Cần có mã ID để học chung
          </Text>
          <Text style={[styles.cardDesc, { color: theme.muted, textAlign: 'center' }]}>
            Chỉ mất 3 giây nhập tên — không cần email hay mật khẩu.
          </Text>
          <PrimaryButton
            theme={theme}
            label="Tạo tài khoản nhận mã ID"
            icon="user-plus"
            onPress={() => setRoute('social')}
            style={{ width: '100%' }}
          />
        </PaperCard>
      </ScrollView>
    );
  }

  const startVersus = () => {
    const seed = Math.floor(1000 + Math.random() * 8999);
    setQuestions(buildSeededQuiz(level, seed, 10));
    setQIndex(0);
    setPickedIdx(null);
    setScores([0, 0]);
    setStarted(true);
  };

  const generateChallenge = () => {
    const seed = Math.floor(1000 + Math.random() * 8999);
    setActiveCode(`VOCA-${level}-${seed}`);
    setCodeErr(null);
    setQuestions(buildSeededQuiz(level, seed, 8));
    setQIndex(0);
    setPickedIdx(null);
    setChallengeScore(0);
    setChallengeDone(false);
    setStarted(true);
  };

  const joinChallenge = () => {
    const parsed = parseChallengeCode(codeInput);
    if (!parsed) {
      setCodeErr('Mã chưa đúng định dạng. Ví dụ: VOCA-B1-4821');
      return;
    }
    setCodeErr(null);
    setLevel(parsed.level);
    setActiveCode(`VOCA-${parsed.level}-${parsed.seed}`);
    setQuestions(buildSeededQuiz(parsed.level, parsed.seed, 8));
    setQIndex(0);
    setPickedIdx(null);
    setChallengeScore(0);
    setChallengeDone(false);
    setStarted(true);
  };

  const backToHub = () => {
    setMode('hub');
    setStarted(false);
    setChallengeDone(false);
    setPickedIdx(null);
    setCodeErr(null);
  };

  // ===== MODE: POMODORO STUDY + BREAK =====
  if (mode === 'pomodoro') {
    const total = phase === 'study' ? 25 * 60 : 5 * 60;
    const progress = (total - secondsLeft) / total;

    return (
      <ScrollView style={{ flex: 1, backgroundColor: 'transparent' }} contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <Pressable onPress={backToHub} style={styles.backBtn}>
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Học cùng bạn</Text>
          </Pressable>
          <Badge label={state.userId} bg={theme.aquaSoft} color={theme.aqua} />
        </View>

        <PaperCard theme={theme} style={{ alignItems: 'center', gap: 14, paddingVertical: 24 }}>
          <View style={styles.chipRow}>
            <Pressable
              onPress={() => {
                setTimerRunning(false);
                setPhase('study');
                setSecondsLeft(25 * 60);
              }}
              style={[
                styles.chip,
                {
                  backgroundColor: phase === 'study' ? theme.accent : theme.surface,
                  borderColor: phase === 'study' ? theme.accent : theme.border,
                },
              ]}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: phase === 'study' ? '#fff' : theme.ink }}>
                Học tập (25p)
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setTimerRunning(false);
                setPhase('break');
                setSecondsLeft(5 * 60);
              }}
              style={[
                styles.chip,
                {
                  backgroundColor: phase === 'break' ? theme.aqua : theme.surface,
                  borderColor: phase === 'break' ? theme.aqua : theme.border,
                },
              ]}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: phase === 'break' ? '#fff' : theme.ink }}>
                Giải lao (5p)
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.timerText, { color: theme.ink }]}>{formatTime(secondsLeft)}</Text>
          <ProgressBar theme={theme} value={progress} height={10} />

          <Text style={[styles.cardDesc, { color: theme.muted, textAlign: 'center' }]}>
            {phase === 'study'
              ? 'Tập trung ôn từ vựng hoặc đọc bài cùng nhau. Hết giờ sẽ chuyển sang giờ giải lao!'
              : `Giờ giải lao! Gợi ý nói chuyện: ${BREAK_TOPICS[breakTipIdx]}`}
          </Text>

          <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
            <PrimaryButton
              theme={theme}
              label={timerRunning ? 'Tạm dừng' : 'Bắt đầu'}
              icon={timerRunning ? 'pause' : 'play'}
              onPress={() => setTimerRunning((r) => !r)}
              style={{ flex: 1.4 }}
            />
            <PrimaryButton
              theme={theme}
              label="Đặt lại"
              variant="outline"
              onPress={() => {
                setTimerRunning(false);
                setSecondsLeft(phase === 'study' ? 25 * 60 : 5 * 60);
              }}
              style={{ flex: 0.8 }}
            />
          </View>
        </PaperCard>

        {/* Relax together with YouTube / music link */}
        <PaperCard theme={theme} style={{ gap: 10, marginTop: 14 }}>
          <Text style={[styles.cardTitle, { color: theme.ink }]}>Thư giãn giờ giải lao (Nhạc / Video)</Text>
          <Text style={[styles.cardDesc, { color: theme.muted }]}>
            Dán link YouTube công khai hoặc podcast để cả 2 mở xem/nghe cùng nhau lúc nghỉ 5 phút.
          </Text>
          <TextInput
            value={mediaUrl}
            onChangeText={setMediaUrl}
            placeholder="https://youtube.com/watch?v=..."
            placeholderTextColor={theme.subtle}
            autoCapitalize="none"
            style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink }]}
          />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <PrimaryButton
              theme={theme}
              label="Mở link"
              icon="external-link"
              variant="soft"
              onPress={() => {
                const target = mediaUrl.trim() || 'https://www.youtube.com/results?search_query=lofi+study+music';
                void Linking.openURL(target);
              }}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              theme={theme}
              label="Nhắn bạn bè"
              icon="message-circle"
              variant="outline"
              onPress={() => setRoute('social')}
              style={{ flex: 1 }}
            />
          </View>
        </PaperCard>
      </ScrollView>
    );
  }

  // ===== MODE: VERSUS =====
  if (mode === 'versus') {
    const isDone = started && qIndex >= questions.length;
    const currentTurn = qIndex % 2;
    const currentQ = questions[qIndex];

    return (
      <ScrollView style={{ flex: 1, backgroundColor: 'transparent' }} contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <Pressable onPress={backToHub} style={styles.backBtn}>
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Học cùng bạn</Text>
          </Pressable>
          <Badge label={`Đấu nhanh · ${level}`} bg={theme.accentSoft} color={theme.accent} />
        </View>

        {!started ? (
          <PaperCard theme={theme} style={{ gap: 12 }}>
            <Text style={[styles.cardTitle, { color: theme.ink }]}>Thi đấu trên cùng 1 máy</Text>
            <Text style={[styles.label, { color: theme.subtle }]}>NGƯỜI CHƠI 1</Text>
            <TextInput
              value={p1Name}
              onChangeText={setP1Name}
              style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink }]}
            />
            <Text style={[styles.label, { color: theme.subtle }]}>NGƯỜI CHƠI 2</Text>
            <TextInput
              value={p2Name}
              onChangeText={setP2Name}
              style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink }]}
            />
            <View style={styles.chipRow}>
              {LEVELS.map((lv) => (
                <Pressable
                  key={lv}
                  onPress={() => setLevel(lv)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: level === lv ? theme.accent : theme.surface,
                      borderColor: level === lv ? theme.accent : theme.border,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: level === lv ? '#fff' : theme.ink }}>
                    {lv}
                  </Text>
                </Pressable>
              ))}
            </View>
            <PrimaryButton theme={theme} label="Bắt đầu đấu!" icon="zap" onPress={startVersus} />
          </PaperCard>
        ) : isDone ? (
          <PaperCard theme={theme} style={{ gap: 14, alignItems: 'center', paddingVertical: 26 }}>
            <Badge label="Kết quả" bg={theme.aquaSoft} color={theme.aqua} />
            <Text style={[styles.winnerText, { color: theme.ink }]}>
              {scores[0] === scores[1] ? 'Hòa nhau!' : scores[0] > scores[1] ? `${p1Name} thắng!` : `${p2Name} thắng!`}
            </Text>
            <View style={styles.scoreRow}>
              <View style={[styles.scoreBox, { backgroundColor: theme.accentSoft }]}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted }}>{p1Name}</Text>
                <Text style={{ fontSize: 28, fontWeight: '700', color: theme.accent }}>{scores[0]}/5</Text>
              </View>
              <View style={[styles.scoreBox, { backgroundColor: theme.aquaSoft }]}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted }}>{p2Name}</Text>
                <Text style={{ fontSize: 28, fontWeight: '700', color: theme.aqua }}>{scores[1]}/5</Text>
              </View>
            </View>
            <PrimaryButton theme={theme} label="Đấu ván mới" icon="rotate-ccw" onPress={startVersus} style={{ width: '100%' }} />
          </PaperCard>
        ) : currentQ ? (
          <View style={{ gap: 12 }}>
            <View style={styles.scoreRow}>
              <PaperCard theme={theme} style={[styles.playerPill, { backgroundColor: currentTurn === 0 ? theme.accentSoft : theme.card }]}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.ink }} numberOfLines={1}>{p1Name}</Text>
                <Text style={{ fontSize: 20, fontWeight: '800', color: theme.accent }}>{scores[0]}</Text>
              </PaperCard>
              <PaperCard theme={theme} style={[styles.playerPill, { backgroundColor: currentTurn === 1 ? theme.aquaSoft : theme.card }]}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.ink }} numberOfLines={1}>{p2Name}</Text>
                <Text style={{ fontSize: 20, fontWeight: '800', color: theme.aqua }}>{scores[1]}</Text>
              </PaperCard>
            </View>
            <ProgressBar theme={theme} value={(qIndex + 1) / questions.length} />
            <PaperCard theme={theme} style={{ gap: 12 }}>
              <Badge
                label={`Lượt ${currentTurn === 0 ? p1Name : p2Name} · Câu ${qIndex + 1}/${questions.length}`}
                bg={currentTurn === 0 ? theme.accentSoft : theme.aquaSoft}
                color={currentTurn === 0 ? theme.accent : theme.aqua}
              />
              <Text style={[styles.quizWord, { color: theme.ink }]}>{currentQ.word.word}</Text>
              <View style={{ gap: 8 }}>
                {currentQ.options.map((opt, idx) => {
                  const isCorrect = idx === currentQ.correctIdx;
                  const isPicked = pickedIdx === idx;
                  const bg = pickedIdx === null ? theme.surface : isCorrect ? theme.successSoft : isPicked ? theme.dangerSoft : theme.surface;
                  const border = pickedIdx === null ? theme.border : isCorrect ? theme.success : isPicked ? theme.danger : theme.border;
                  return (
                    <Pressable
                      key={`${qIndex}-${idx}`}
                      onPress={() => {
                        if (pickedIdx !== null) return;
                        setPickedIdx(idx);
                        if (isCorrect) setScores((prev) => (currentTurn === 0 ? [prev[0] + 1, prev[1]] : [prev[0], prev[1] + 1]));
                        recordPracticeActivity();
                      }}
                      style={[styles.optBtn, { backgroundColor: bg, borderColor: border }]}
                    >
                      <Text style={{ fontSize: 14, fontWeight: '600', color: theme.ink }}>{opt}</Text>
                    </Pressable>
                  );
                })}
              </View>
              {pickedIdx !== null ? (
                <PrimaryButton
                  theme={theme}
                  label={qIndex + 1 >= questions.length ? 'Xem kết quả' : 'Lượt tiếp theo'}
                  icon="arrow-right"
                  onPress={() => {
                    setPickedIdx(null);
                    setQIndex((i) => i + 1);
                  }}
                />
              ) : null}
            </PaperCard>
          </View>
        ) : null}
      </ScrollView>
    );
  }

  // ===== MODE: CHALLENGE CODE =====
  if (mode === 'challenge') {
    const currentQ = questions[qIndex];
    return (
      <ScrollView style={{ flex: 1, backgroundColor: 'transparent' }} contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <Pressable onPress={backToHub} style={styles.backBtn}>
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Học cùng bạn</Text>
          </Pressable>
          {activeCode ? <Badge label={activeCode} bg={theme.aquaSoft} color={theme.aqua} /> : null}
        </View>

        {!started ? (
          <View style={{ gap: 14 }}>
            <PaperCard theme={theme} style={{ gap: 12 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Tạo mã thách đấu mới</Text>
              <View style={styles.chipRow}>
                {LEVELS.map((lv) => (
                  <Pressable
                    key={lv}
                    onPress={() => setLevel(lv)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: level === lv ? theme.accent : theme.surface,
                        borderColor: level === lv ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: level === lv ? '#fff' : theme.ink }}>
                      {lv}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <PrimaryButton theme={theme} label="Tạo mã & Bắt đầu" icon="share-2" onPress={generateChallenge} />
            </PaperCard>

            <PaperCard theme={theme} style={{ gap: 10 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Nhập mã của bạn bè</Text>
              <TextInput
                value={codeInput}
                onChangeText={setCodeInput}
                placeholder="VOCA-B1-4821"
                placeholderTextColor={theme.subtle}
                autoCapitalize="characters"
                style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink }]}
              />
              {codeErr ? <Text style={{ fontSize: 12, color: theme.danger }}>{codeErr}</Text> : null}
              <PrimaryButton theme={theme} label="Vào đúng bộ đề" icon="play" variant="soft" onPress={joinChallenge} />
            </PaperCard>
          </View>
        ) : challengeDone ? (
          <PaperCard theme={theme} style={{ gap: 12, alignItems: 'center', paddingVertical: 26 }}>
            <Badge label={activeCode} bg={theme.aquaSoft} color={theme.aqua} />
            <Text style={[styles.winnerText, { color: theme.ink }]}>
              {challengeScore}/{questions.length} điểm
            </Text>
            <PrimaryButton theme={theme} label="Thử thách mới" onPress={generateChallenge} style={{ width: '100%' }} />
          </PaperCard>
        ) : currentQ ? (
          <PaperCard theme={theme} style={{ gap: 12 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted }}>
              Câu {qIndex + 1}/{questions.length} · Điểm: {challengeScore}
            </Text>
            <ProgressBar theme={theme} value={(qIndex + 1) / questions.length} />
            <Text style={[styles.quizWord, { color: theme.ink }]}>{currentQ.word.word}</Text>
            <View style={{ gap: 8 }}>
              {currentQ.options.map((opt, idx) => {
                const isCorrect = idx === currentQ.correctIdx;
                const isPicked = pickedIdx === idx;
                const bg = pickedIdx === null ? theme.surface : isCorrect ? theme.successSoft : isPicked ? theme.dangerSoft : theme.surface;
                return (
                  <Pressable
                    key={`${qIndex}-${idx}`}
                    onPress={() => {
                      if (pickedIdx !== null) return;
                      setPickedIdx(idx);
                      if (isCorrect) setChallengeScore((s) => s + 1);
                      recordPracticeActivity();
                    }}
                    style={[styles.optBtn, { backgroundColor: bg, borderColor: theme.border }]}
                  >
                    <Text style={{ fontSize: 14, fontWeight: '600', color: theme.ink }}>{opt}</Text>
                  </Pressable>
                );
              })}
            </View>
            {pickedIdx !== null ? (
              <PrimaryButton
                theme={theme}
                label={qIndex + 1 >= questions.length ? 'Hoàn thành' : 'Câu tiếp'}
                onPress={() => {
                  setPickedIdx(null);
                  if (qIndex + 1 >= questions.length) setChallengeDone(true);
                  else setQIndex((i) => i + 1);
                }}
              />
            ) : null}
          </PaperCard>
        ) : null}
      </ScrollView>
    );
  }

  // ===== MODE: ROLEPLAY A / B =====
  if (mode === 'roleplay') {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: 'transparent' }} contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <Pressable onPress={backToHub} style={styles.backBtn}>
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Học cùng bạn</Text>
          </Pressable>
          <Pressable onPress={() => setShowVi((v) => !v)}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: theme.accent }}>
              {showVi ? 'Ẩn dịch' : 'Hiện dịch'}
            </Text>
          </Pressable>
        </View>

        <PaperCard theme={theme} style={{ gap: 8, marginBottom: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Badge label={currentScenario.level} bg={theme.accentSoft} color={theme.accent} />
            <Pressable
              onPress={() => setScenarioIdx((i) => (i + 1) % SPEAKING_SCENARIOS.length)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
            >
              <Feather name="refresh-cw" size={13} color={theme.accent} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.accent }}>Đổi kịch bản</Text>
            </Pressable>
          </View>
          <Text style={[styles.cardTitle, { color: theme.ink }]}>{currentScenario.title}</Text>
        </PaperCard>

        <View style={{ gap: 10 }}>
          {currentScenario.turns.map((turn) => {
            const isA = turn.speaker === 'partner';
            return (
              <PaperCard
                key={turn.id}
                theme={theme}
                style={{ backgroundColor: isA ? theme.accentSoft : theme.aquaSoft, gap: 5 }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Badge label={isA ? 'Vai A' : 'Vai B'} bg={isA ? theme.accent : theme.aqua} color="#fff" />
                  <Pressable onPress={() => speakEnglish(turn.text, { accent: state.accent })} hitSlop={8}>
                    <Feather name="volume-2" size={15} color={isA ? theme.accent : theme.aqua} />
                  </Pressable>
                </View>
                <Text style={{ fontSize: 16, fontWeight: '600', color: theme.ink }}>{turn.text}</Text>
                {showVi ? <Text style={{ fontSize: 13, color: theme.muted }}>{turn.vi}</Text> : null}
              </PaperCard>
            );
          })}
        </View>
      </ScrollView>
    );
  }

  // ===== HUB =====
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: 'transparent' }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <PageTitle
        theme={theme}
        kicker={`ID của bạn: ${state.userId}`}
        title="Học cùng bạn"
        subtitle="Học chung Pomodoro, nghỉ giải lao thư giãn, thi đấu từ vựng và đóng vai A – B."
      />

      <View style={{ gap: 12 }}>
        <Pressable onPress={() => setMode('pomodoro')}>
          <PaperCard theme={theme} style={[styles.modeCard, { backgroundColor: theme.aquaSoft }]}>
            <View style={[styles.iconBox, { backgroundColor: theme.aqua }]}>
              <Feather name="clock" size={20} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Học chung Pomodoro (25p / 5p)</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>
                Cùng tính giờ học — giải lao 5p với gợi ý nói chuyện & link nhạc/video YouTube.
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.aqua} />
          </PaperCard>
        </Pressable>

        <Pressable onPress={() => setMode('versus')}>
          <PaperCard theme={theme} style={[styles.modeCard, { backgroundColor: theme.accentSoft }]}>
            <View style={[styles.iconBox, { backgroundColor: theme.accent }]}>
              <Feather name="zap" size={20} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Thi đấu nhanh (2 người / 1 máy)</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>
                Luân phiên trả lời 10 câu từ vựng theo cấp độ và so điểm ngay.
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.accent} />
          </PaperCard>
        </Pressable>

        <Pressable onPress={() => setMode('challenge')}>
          <PaperCard theme={theme} style={styles.modeCard}>
            <View style={[styles.iconBox, { backgroundColor: theme.surfaceStrong }]}>
              <Feather name="share-2" size={20} color={theme.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Mã thách đấu bạn bè</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>
                Tạo mã bộ đề cố định gửi qua Zalo/Messenger để 2 máy làm chung 1 đề.
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.subtle} />
          </PaperCard>
        </Pressable>

        <Pressable onPress={() => setMode('roleplay')}>
          <PaperCard theme={theme} style={styles.modeCard}>
            <View style={[styles.iconBox, { backgroundColor: theme.surfaceStrong }]}>
              <Feather name="users" size={20} color={theme.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Đóng vai hội thoại A – B</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>
                Chia rõ 2 vai kèm loa nghe mẫu để luyện nói trực tiếp cùng nhau.
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.subtle} />
          </PaperCard>
        </Pressable>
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
    marginBottom: 14,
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
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 15,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardDesc: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  input: {
    borderWidth: 1.2,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 14,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  chip: {
    borderWidth: 1.2,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  timerText: {
    fontFamily: FONT_SERIF,
    fontSize: 54,
    fontWeight: '700',
    letterSpacing: 1,
  },
  scoreRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  playerPill: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  scoreBox: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  winnerText: {
    fontFamily: FONT_SERIF,
    fontSize: 26,
    fontWeight: '700',
  },
  quizWord: {
    fontFamily: FONT_SERIF,
    fontSize: 28,
    fontWeight: '700',
  },
  optBtn: {
    borderWidth: 1.2,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
});
