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
import {
  createDuoMatch,
  createStudySession,
  fetchDuoMatch,
  fetchStudySession,
  joinDuoMatch,
  joinStudySession,
  updateDuoMatchProgress,
  updateStudySession,
  type DuoMatchRow,
  type StudySessionRow,
} from '../services/socialApi';
import { FONT_SERIF } from '../theme/theme';
import type { CEFRLevel, WordEntry } from '../types';
import { Badge, PageTitle, PaperCard, PrimaryButton, ProgressBar } from '../components/UI';

type DuoMode = 'hub' | 'pomodoro' | 'challenge' | 'versus' | 'roleplay';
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

function formatTime(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const DuoScreen: React.FC = () => {
  const { state, theme, recordPracticeActivity, setRoute } = useApp();
  const [mode, setMode] = useState<DuoMode>('hub');
  const [level, setLevel] = useState<CEFRLevel>(state.selectedLevel);

  // ===== ONLINE SHARED POMODORO =====
  const [pomoRoom, setPomoRoom] = useState<StudySessionRow | null>(null);
  const [pomoCodeInput, setPomoCodeInput] = useState('');
  const [pomoErr, setPomoErr] = useState<string | null>(null);
  const [displaySec, setDisplaySec] = useState(25 * 60);
  const [breakTipIdx, setBreakTipIdx] = useState(0);
  const [mediaUrlInput, setMediaUrlInput] = useState('');

  // ===== ONLINE LIVE 2-PLAYER DUEL =====
  const [match, setMatch] = useState<DuoMatchRow | null>(null);
  const [matchCodeInput, setMatchCodeInput] = useState('');
  const [matchErr, setMatchErr] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizItem[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [myScore, setMyScore] = useState(0);
  const [matchDone, setMatchDone] = useState(false);

  // ===== PASS & PLAY (1 device) =====
  const [p1Name, setP1Name] = useState(state.displayName || 'Người 1');
  const [p2Name, setP2Name] = useState('Bạn học');
  const [startedLocal, setStartedLocal] = useState(false);
  const [localScores, setLocalScores] = useState<[number, number]>([0, 0]);

  // ===== ROLEPLAY A/B =====
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [showVi, setShowVi] = useState(true);

  const currentScenario = useMemo(
    () => SPEAKING_SCENARIOS[scenarioIdx % SPEAKING_SCENARIOS.length],
    [scenarioIdx]
  );

  // Poll synced Pomodoro room every 2.5s
  useEffect(() => {
    if (mode !== 'pomodoro' || !pomoRoom) return;
    const t = setInterval(() => {
      void fetchStudySession(pomoRoom.room_code).then((row) => {
        if (!row) return;
        setPomoRoom(row);
        if (row.media_url && !mediaUrlInput) setMediaUrlInput(row.media_url);
      });
    }, 2500);
    return () => clearInterval(t);
  }, [mode, pomoRoom, mediaUrlInput]);

  // Local 1-second tick derived from synced `ends_at`
  useEffect(() => {
    if (!pomoRoom) return;
    const compute = () => {
      if (pomoRoom.is_running && pomoRoom.ends_at) {
        const left = Math.max(0, Math.round((pomoRoom.ends_at - Date.now()) / 1000));
        setDisplaySec(left);
        if (left === 0 && pomoRoom.phase === 'study') {
          setBreakTipIdx((i) => (i + 1) % BREAK_TOPICS.length);
          recordPracticeActivity();
        }
      } else {
        setDisplaySec(pomoRoom.remaining_sec);
      }
    };
    compute();
    const id = setInterval(compute, 1000);
    return () => clearInterval(id);
  }, [pomoRoom, recordPracticeActivity]);

  // Poll live Duel match every 2.5s
  useEffect(() => {
    if (mode !== 'challenge' || !match) return;
    const t = setInterval(() => {
      void fetchDuoMatch(match.room_code).then((row) => {
        if (row) setMatch(row);
      });
    }, 2500);
    return () => clearInterval(t);
  }, [mode, match]);

  // ===== GATE: REQUIRE ACCOUNT ID =====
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
          subtitle="Tạo nhanh tài khoản bằng tên để nhận mã ID riêng trước khi mở phòng Pomodoro và đấu từ vựng online."
        />
        <PaperCard theme={theme} style={{ gap: 12, alignItems: 'center', paddingVertical: 26 }}>
          <View style={[styles.iconBox, { backgroundColor: theme.accentSoft, width: 58, height: 58, borderRadius: 29 }]}>
            <Feather name="lock" size={24} color={theme.accent} />
          </View>
          <Text style={[styles.cardTitle, { color: theme.ink, textAlign: 'center' }]}>
            Cần có mã ID để học chung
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

  const backToHub = () => {
    setMode('hub');
    setStartedLocal(false);
    setMatchDone(false);
    setPickedIdx(null);
    setPomoErr(null);
    setMatchErr(null);
  };

  // ===== MODE 1: SYNCED ONLINE POMODORO =====
  if (mode === 'pomodoro') {
    const phase = pomoRoom?.phase ?? 'study';
    const total = phase === 'study' ? 25 * 60 : 5 * 60;
    const progress = (total - displaySec) / total;

    const handleCreatePomo = async () => {
      setPomoErr(null);
      try {
        const room = await createStudySession(state.userId);
        setPomoRoom(room);
        setDisplaySec(room.remaining_sec);
      } catch {
        setPomoErr('Không tạo được phòng online. Kiểm tra mạng nhé.');
      }
    };

    const handleJoinPomo = async () => {
      setPomoErr(null);
      try {
        const room = await joinStudySession(pomoCodeInput, state.userId);
        if (!room) {
          setPomoErr('Không tìm thấy mã phòng này (vd: POMO-4821).');
          return;
        }
        setPomoRoom(room);
        setMediaUrlInput(room.media_url || '');
      } catch {
        setPomoErr('Lỗi kết nối mạng.');
      }
    };

    const togglePomoRun = async () => {
      if (!pomoRoom) return;
      if (pomoRoom.is_running) {
        const left = Math.max(
          0,
          pomoRoom.ends_at ? Math.round((pomoRoom.ends_at - Date.now()) / 1000) : displaySec
        );
        const next: StudySessionRow = { ...pomoRoom, is_running: false, remaining_sec: left, ends_at: null };
        setPomoRoom(next);
        await updateStudySession(pomoRoom.room_code, {
          is_running: false,
          remaining_sec: left,
          ends_at: null,
        });
      } else {
        const endsAt = Date.now() + displaySec * 1000;
        const next: StudySessionRow = { ...pomoRoom, is_running: true, ends_at: endsAt, remaining_sec: displaySec };
        setPomoRoom(next);
        await updateStudySession(pomoRoom.room_code, {
          is_running: true,
          ends_at: endsAt,
          remaining_sec: displaySec,
        });
      }
    };

    const switchPomoPhase = async (nextPhase: 'study' | 'break') => {
      if (!pomoRoom) return;
      const secs = nextPhase === 'study' ? 25 * 60 : 5 * 60;
      setPomoRoom({ ...pomoRoom, phase: nextPhase, is_running: false, remaining_sec: secs, ends_at: null });
      setDisplaySec(secs);
      await updateStudySession(pomoRoom.room_code, {
        phase: nextPhase,
        is_running: false,
        remaining_sec: secs,
        ends_at: null,
      });
    };

    return (
      <ScrollView style={{ flex: 1, backgroundColor: 'transparent' }} contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <Pressable onPress={backToHub} style={styles.backBtn}>
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Học cùng bạn</Text>
          </Pressable>
          {pomoRoom ? <Badge label={pomoRoom.room_code} bg={theme.aquaSoft} color={theme.aqua} /> : null}
        </View>

        {!pomoRoom ? (
          <View style={{ gap: 14 }}>
            <PaperCard theme={theme} style={{ gap: 10 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Tạo phòng Pomodoro online</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>
                Hai máy dùng chung 1 đồng hồ 25p học / 5p nghỉ đồng bộ tới từng giây qua Supabase + chia sẻ link nhạc/YouTube giải lao.
              </Text>
              <PrimaryButton theme={theme} label="Tạo phòng mới" icon="clock" onPress={() => void handleCreatePomo()} />
            </PaperCard>

            <PaperCard theme={theme} style={{ gap: 10 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Vào phòng của bạn bè</Text>
              <TextInput
                value={pomoCodeInput}
                onChangeText={setPomoCodeInput}
                placeholder="Ví dụ: POMO-4821"
                placeholderTextColor={theme.subtle}
                autoCapitalize="characters"
                style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink }]}
              />
              {pomoErr ? <Text style={{ fontSize: 12, color: theme.danger }}>{pomoErr}</Text> : null}
              <PrimaryButton theme={theme} label="Vào phòng" icon="log-in" variant="soft" onPress={() => void handleJoinPomo()} />
            </PaperCard>
          </View>
        ) : (
          <View style={{ gap: 14 }}>
            <PaperCard theme={theme} style={{ alignItems: 'center', gap: 14, paddingVertical: 22 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted }}>
                Mã phòng: <Text style={{ color: theme.accent }}>{pomoRoom.room_code}</Text> ·{' '}
                {pomoRoom.guest_id ? `Đã có 2 người (${pomoRoom.host_id} & ${pomoRoom.guest_id})` : 'Đang chờ người thứ 2 vào…'}
              </Text>

              <View style={styles.chipRow}>
                <Pressable
                  onPress={() => void switchPomoPhase('study')}
                  style={[
                    styles.chip,
                    { backgroundColor: phase === 'study' ? theme.accent : theme.surface, borderColor: theme.border },
                  ]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: phase === 'study' ? '#fff' : theme.ink }}>
                    Học tập (25p)
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => void switchPomoPhase('break')}
                  style={[
                    styles.chip,
                    { backgroundColor: phase === 'break' ? theme.aqua : theme.surface, borderColor: theme.border },
                  ]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: phase === 'break' ? '#fff' : theme.ink }}>
                    Giải lao (5p)
                  </Text>
                </Pressable>
              </View>

              <Text style={[styles.timerText, { color: theme.ink }]}>{formatTime(displaySec)}</Text>
              <ProgressBar theme={theme} value={progress} height={10} />

              <Text style={[styles.cardDesc, { color: theme.muted, textAlign: 'center' }]}>
                {phase === 'study'
                  ? 'Đồng hồ đồng bộ cả 2 máy. Bấm Bắt đầu là máy kia cũng chạy ngay!'
                  : `Giờ giải lao! Gợi ý nói chuyện: ${BREAK_TOPICS[breakTipIdx]}`}
              </Text>

              <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
                <PrimaryButton
                  theme={theme}
                  label={pomoRoom.is_running ? 'Tạm dừng' : 'Bắt đầu chung'}
                  icon={pomoRoom.is_running ? 'pause' : 'play'}
                  onPress={() => void togglePomoRun()}
                  style={{ flex: 1.4 }}
                />
                <PrimaryButton
                  theme={theme}
                  label="Đặt lại"
                  variant="outline"
                  onPress={() => void switchPomoPhase(phase)}
                  style={{ flex: 0.8 }}
                />
              </View>
            </PaperCard>

            <PaperCard theme={theme} style={{ gap: 10 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Chia sẻ nhạc / YouTube giải lao</Text>
              <TextInput
                value={mediaUrlInput}
                onChangeText={setMediaUrlInput}
                placeholder="https://youtube.com/watch?v=..."
                placeholderTextColor={theme.subtle}
                autoCapitalize="none"
                style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink }]}
              />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <PrimaryButton
                  theme={theme}
                  label="Lưu & Gửi link"
                  icon="share-2"
                  onPress={() => {
                    void updateStudySession(pomoRoom.room_code, { media_url: mediaUrlInput.trim() });
                  }}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  theme={theme}
                  label="Mở xem/nghe"
                  icon="external-link"
                  variant="soft"
                  onPress={() => {
                    const target =
                      pomoRoom.media_url ||
                      mediaUrlInput.trim() ||
                      'https://www.youtube.com/results?search_query=lofi+study+music';
                    void Linking.openURL(target);
                  }}
                  style={{ flex: 1 }}
                />
              </View>
            </PaperCard>
          </View>
        )}
      </ScrollView>
    );
  }

  // ===== MODE 2: ONLINE REAL-TIME DUEL =====
  if (mode === 'challenge') {
    const isHost = match?.host_id === state.userId;
    const currentQ = questions[qIndex];

    const handleCreateMatch = async () => {
      setMatchErr(null);
      try {
        const created = await createDuoMatch(state.userId, state.displayName, level);
        setMatch(created);
        setQuestions(buildSeededQuiz(created.level, created.seed, 8));
        setQIndex(0);
        setPickedIdx(null);
        setMyScore(0);
        setMatchDone(false);
      } catch {
        setMatchErr('Không tạo được phòng đấu. Kiểm tra mạng nhé.');
      }
    };

    const handleJoinMatch = async () => {
      setMatchErr(null);
      try {
        const joined = await joinDuoMatch(matchCodeInput, state.userId, state.displayName);
        if (!joined) {
          setMatchErr('Không tìm thấy mã phòng đấu này (vd: DUEL-4821).');
          return;
        }
        setMatch(joined);
        setLevel(joined.level);
        setQuestions(buildSeededQuiz(joined.level, joined.seed, 8));
        setQIndex(0);
        setPickedIdx(null);
        setMyScore(joined.host_id === state.userId ? joined.host_score : joined.guest_score);
        setMatchDone(false);
      } catch {
        setMatchErr('Lỗi kết nối mạng.');
      }
    };

    return (
      <ScrollView style={{ flex: 1, backgroundColor: 'transparent' }} contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <Pressable onPress={backToHub} style={styles.backBtn}>
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Học cùng bạn</Text>
          </Pressable>
          {match ? <Badge label={match.room_code} bg={theme.aquaSoft} color={theme.aqua} /> : null}
        </View>

        {!match ? (
          <View style={{ gap: 14 }}>
            <PaperCard theme={theme} style={{ gap: 12 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Tạo phòng đấu online</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>
                Điểm số và tiến độ câu hỏi của 2 người tự động đồng bộ trực tiếp qua Supabase!
              </Text>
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
              <PrimaryButton theme={theme} label="Tạo phòng đấu" icon="zap" onPress={() => void handleCreateMatch()} />
            </PaperCard>

            <PaperCard theme={theme} style={{ gap: 10 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Vào phòng bằng mã</Text>
              <TextInput
                value={matchCodeInput}
                onChangeText={setMatchCodeInput}
                placeholder="Ví dụ: DUEL-4821"
                placeholderTextColor={theme.subtle}
                autoCapitalize="characters"
                style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink }]}
              />
              {matchErr ? <Text style={{ fontSize: 12, color: theme.danger }}>{matchErr}</Text> : null}
              <PrimaryButton theme={theme} label="Tham gia đấu" icon="play" variant="soft" onPress={() => void handleJoinMatch()} />
            </PaperCard>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {/* Live Scoreboard */}
            <View style={styles.scoreRow}>
              <PaperCard theme={theme} style={[styles.playerPill, { backgroundColor: theme.accentSoft }]}>
                <View>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: theme.ink }} numberOfLines={1}>
                    {match.host_name}
                  </Text>
                  <Text style={{ fontSize: 10, color: theme.muted }}>
                    Câu {match.host_progress}/{questions.length}
                  </Text>
                </View>
                <Text style={{ fontSize: 22, fontWeight: '800', color: theme.accent }}>
                  {match.host_score}
                </Text>
              </PaperCard>

              <PaperCard theme={theme} style={[styles.playerPill, { backgroundColor: theme.aquaSoft }]}>
                <View>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: theme.ink }} numberOfLines={1}>
                    {match.guest_name || 'Đang chờ…'}
                  </Text>
                  <Text style={{ fontSize: 10, color: theme.muted }}>
                    {match.guest_id ? `Câu ${match.guest_progress}/${questions.length}` : 'Chưa vào'}
                  </Text>
                </View>
                <Text style={{ fontSize: 22, fontWeight: '800', color: theme.aqua }}>
                  {match.guest_score}
                </Text>
              </PaperCard>
            </View>

            {matchDone ? (
              <PaperCard theme={theme} style={{ gap: 12, alignItems: 'center', paddingVertical: 24 }}>
                <Badge label={`Phòng ${match.room_code}`} bg={theme.aquaSoft} color={theme.aqua} />
                <Text style={[styles.winnerText, { color: theme.ink }]}>
                  {match.host_score === match.guest_score
                    ? 'Hòa nhau!'
                    : match.host_score > match.guest_score
                    ? `${match.host_name} thắng!`
                    : `${match.guest_name || 'Bạn học'} thắng!`}
                </Text>
                <PrimaryButton theme={theme} label="Tạo trận mới" onPress={() => void handleCreateMatch()} style={{ width: '100%' }} />
              </PaperCard>
            ) : currentQ ? (
              <PaperCard theme={theme} style={{ gap: 12 }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted }}>
                  Câu {qIndex + 1}/{questions.length} · Mã phòng: {match.room_code}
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
                          const nextScore = isCorrect ? myScore + 1 : myScore;
                          if (isCorrect) setMyScore(nextScore);
                          const nextProg = qIndex + 1;
                          void updateDuoMatchProgress(
                            match.room_code,
                            isHost,
                            nextScore,
                            nextProg,
                            nextProg >= questions.length
                          );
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
                    label={qIndex + 1 >= questions.length ? 'Xem bảng điểm' : 'Câu tiếp'}
                    onPress={() => {
                      setPickedIdx(null);
                      if (qIndex + 1 >= questions.length) setMatchDone(true);
                      else setQIndex((i) => i + 1);
                    }}
                  />
                ) : null}
              </PaperCard>
            ) : null}
          </View>
        )}
      </ScrollView>
    );
  }

  // ===== MODE 3: PASS & PLAY (1 device) =====
  if (mode === 'versus') {
    const isDone = startedLocal && qIndex >= questions.length;
    const currentTurn = qIndex % 2;
    const currentQ = questions[qIndex];

    const startLocal = () => {
      const seed = Math.floor(1000 + Math.random() * 8999);
      setQuestions(buildSeededQuiz(level, seed, 10));
      setQIndex(0);
      setPickedIdx(null);
      setLocalScores([0, 0]);
      setStartedLocal(true);
    };

    return (
      <ScrollView style={{ flex: 1, backgroundColor: 'transparent' }} contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <Pressable onPress={backToHub} style={styles.backBtn}>
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Học cùng bạn</Text>
          </Pressable>
          <Badge label={`Cùng 1 máy · ${level}`} bg={theme.accentSoft} color={theme.accent} />
        </View>
        {!startedLocal ? (
          <PaperCard theme={theme} style={{ gap: 12 }}>
            <Text style={[styles.cardTitle, { color: theme.ink }]}>Thi đấu trên cùng 1 máy</Text>
            <TextInput value={p1Name} onChangeText={setP1Name} style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink }]} />
            <TextInput value={p2Name} onChangeText={setP2Name} style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink }]} />
            <PrimaryButton theme={theme} label="Bắt đầu đấu!" icon="zap" onPress={startLocal} />
          </PaperCard>
        ) : isDone ? (
          <PaperCard theme={theme} style={{ gap: 14, alignItems: 'center', paddingVertical: 24 }}>
            <Text style={[styles.winnerText, { color: theme.ink }]}>
              {localScores[0] === localScores[1] ? 'Hòa nhau!' : localScores[0] > localScores[1] ? `${p1Name} thắng!` : `${p2Name} thắng!`}
            </Text>
            <PrimaryButton theme={theme} label="Đấu ván mới" onPress={startLocal} style={{ width: '100%' }} />
          </PaperCard>
        ) : currentQ ? (
          <PaperCard theme={theme} style={{ gap: 12 }}>
            <Badge label={`Lượt ${currentTurn === 0 ? p1Name : p2Name} · ${qIndex + 1}/${questions.length}`} bg={currentTurn === 0 ? theme.accentSoft : theme.aquaSoft} color={currentTurn === 0 ? theme.accent : theme.aqua} />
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
                      if (isCorrect) setLocalScores((prev) => (currentTurn === 0 ? [prev[0] + 1, prev[1]] : [prev[0], prev[1] + 1]));
                    }}
                    style={[styles.optBtn, { backgroundColor: bg, borderColor: theme.border }]}
                  >
                    <Text style={{ fontSize: 14, fontWeight: '600', color: theme.ink }}>{opt}</Text>
                  </Pressable>
                );
              })}
            </View>
            {pickedIdx !== null ? (
              <PrimaryButton theme={theme} label="Lượt tiếp" onPress={() => { setPickedIdx(null); setQIndex((i) => i + 1); }} />
            ) : null}
          </PaperCard>
        ) : null}
      </ScrollView>
    );
  }

  // ===== MODE 4: ROLEPLAY A/B =====
  if (mode === 'roleplay') {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: 'transparent' }} contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <Pressable onPress={backToHub} style={styles.backBtn}>
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Học cùng bạn</Text>
          </Pressable>
          <Pressable onPress={() => setShowVi((v) => !v)}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: theme.accent }}>{showVi ? 'Ẩn dịch' : 'Hiện dịch'}</Text>
          </Pressable>
        </View>
        <PaperCard theme={theme} style={{ gap: 8, marginBottom: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Badge label={currentScenario.level} bg={theme.accentSoft} color={theme.accent} />
            <Pressable onPress={() => setScenarioIdx((i) => (i + 1) % SPEAKING_SCENARIOS.length)}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.accent }}>Đổi kịch bản</Text>
            </Pressable>
          </View>
          <Text style={[styles.cardTitle, { color: theme.ink }]}>{currentScenario.title}</Text>
        </PaperCard>
        <View style={{ gap: 10 }}>
          {currentScenario.turns.map((turn) => {
            const isA = turn.speaker === 'partner';
            return (
              <PaperCard key={turn.id} theme={theme} style={{ backgroundColor: isA ? theme.accentSoft : theme.aquaSoft, gap: 5 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Badge label={isA ? 'Vai A' : 'Vai B'} bg={isA ? theme.accent : theme.aqua} color="#fff" />
                  <Pressable onPress={() => speakEnglish(turn.text, { accent: state.accent })}>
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
    <ScrollView style={{ flex: 1, backgroundColor: 'transparent' }} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <PageTitle
        theme={theme}
        kicker={`Online · ID: ${state.userId}`}
        title="Học cùng bạn"
        subtitle="Đồng hồ Pomodoro đồng bộ 2 máy, đấu từ vựng trực tiếp và đóng vai hội thoại."
      />
      <View style={{ gap: 12 }}>
        <Pressable onPress={() => setMode('pomodoro')}>
          <PaperCard theme={theme} style={[styles.modeCard, { backgroundColor: theme.aquaSoft }]}>
            <View style={[styles.iconBox, { backgroundColor: theme.aqua }]}>
              <Feather name="clock" size={20} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Pomodoro đồng bộ online (POMO-XXXX)</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>
                2 máy cùng chạy 1 đồng hồ 25p/5p + chia sẻ link nhạc/YouTube giải lao.
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.aqua} />
          </PaperCard>
        </Pressable>

        <Pressable onPress={() => setMode('challenge')}>
          <PaperCard theme={theme} style={[styles.modeCard, { backgroundColor: theme.accentSoft }]}>
            <View style={[styles.iconBox, { backgroundColor: theme.accent }]}>
              <Feather name="zap" size={20} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Đấu từ vựng online (DUEL-XXXX)</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>
                Bảng điểm & tiến độ 2 người nhảy trực tiếp theo thời gian thực.
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.accent} />
          </PaperCard>
        </Pressable>

        <Pressable onPress={() => setMode('versus')}>
          <PaperCard theme={theme} style={styles.modeCard}>
            <View style={[styles.iconBox, { backgroundColor: theme.surfaceStrong }]}>
              <Feather name="smartphone" size={20} color={theme.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Thi đấu nhanh (2 người / 1 máy)</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>Chơi luân phiên trên cùng 1 điện thoại hoặc laptop.</Text>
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
              <Text style={[styles.cardDesc, { color: theme.muted }]}>Chia rõ 2 vai kèm loa nghe mẫu để luyện nói cùng nhau.</Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.subtle} />
          </PaperCard>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 36, maxWidth: 760, width: '100%', alignSelf: 'center' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { fontSize: 15, fontWeight: '700' },
  modeCard: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 15 },
  iconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardDesc: { fontSize: 13, lineHeight: 19, marginTop: 2 },
  input: { borderWidth: 1.2, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 10, fontSize: 14 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: { borderWidth: 1.2, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 },
  timerText: { fontFamily: FONT_SERIF, fontSize: 54, fontWeight: '700', letterSpacing: 1 },
  scoreRow: { flexDirection: 'row', gap: 10, width: '100%' },
  playerPill: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11, paddingHorizontal: 14 },
  winnerText: { fontFamily: FONT_SERIF, fontSize: 26, fontWeight: '700' },
  quizWord: { fontFamily: FONT_SERIF, fontSize: 28, fontWeight: '700' },
  optBtn: { borderWidth: 1.2, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14 },
});
