import React, { useEffect, useMemo, useState } from 'react';
import {
  Linking,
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
import { getWordsByLevel } from '../services/dictionary';
import { SPEAKING_SCENARIOS } from '../data/scenarios';
import { speakEnglish } from '../services/speech';
import { MEDIA_PRESETS, parseMediaEmbed } from '../services/mediaEmbed';
import {
  createDuoMatch,
  createStudySession,
  fetchDuoMatch,
  fetchStudySession,
  joinDuoMatch,
  joinStudySession,
  MAX_GROUP_MEMBERS,
  updateDuoMatchProgress,
  updateStudySession,
  type DuoMatchRow,
  type GroupMember,
  type StudySessionRow,
} from '../services/socialApi';
import { FONT_SERIF } from '../theme/theme';
import type { CEFRLevel, WordEntry } from '../types';
import { Badge, PageTitle, PaperCard, PrimaryButton, ProgressBar } from '../components/UI';

type DuoMode = 'hub' | 'pomodoro' | 'challenge' | 'versus' | 'roleplay';
const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const BREAK_TOPICS = [
  'Kể về 1 bộ phim hoặc video hay bạn vừa xem gần đây.',
  'Hôm nay có chuyện gì vui xảy ra với bạn không?',
  'Nếu được nghỉ 3 ngày cuối tuần, bạn muốn đi đâu nhất?',
  'Đố nhau 3 từ tiếng Anh mới vừa học!',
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

  // ===== ONLINE GROUP POMODORO + CINEMA (MAX 5) =====
  const [pomoRoom, setPomoRoom] = useState<StudySessionRow | null>(null);
  const [pomoCodeInput, setPomoCodeInput] = useState('');
  const [pomoErr, setPomoErr] = useState<string | null>(null);
  const [displaySec, setDisplaySec] = useState(25 * 60);
  const [breakTipIdx, setBreakTipIdx] = useState(0);
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [activeMediaUrl, setActiveMediaUrl] = useState('');

  // ===== ONLINE GROUP DUEL (MAX 5) =====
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

  const parsedMedia = useMemo(
    () => parseMediaEmbed(activeMediaUrl),
    [activeMediaUrl]
  );

  // Poll synced group Pomodoro room every 2.5s
  useEffect(() => {
    if (mode !== 'pomodoro' || !pomoRoom) return;
    const t = setInterval(() => {
      void fetchStudySession(pomoRoom.room_code).then((row) => {
        if (!row) return;
        setPomoRoom(row);
        if (row.media_url && row.media_url !== activeMediaUrl) {
          setActiveMediaUrl(row.media_url);
          if (!mediaUrlInput) setMediaUrlInput(row.media_url);
        }
      });
    }, 2500);
    return () => clearInterval(t);
  }, [mode, pomoRoom, activeMediaUrl, mediaUrlInput]);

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

  // Poll live group Duel match every 2.5s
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
          title="Học nhóm (tối đa 5 người)"
          subtitle="Tạo tài khoản bằng tên để nhận ID trước khi mở phòng học & rạp xem/nghe chung."
        />
        <PaperCard theme={theme} style={{ gap: 12, alignItems: 'center', paddingVertical: 26 }}>
          <View
            style={[
              styles.iconBox,
              { backgroundColor: theme.accentSoft, width: 58, height: 58, borderRadius: 29 },
            ]}
          >
            <Feather name="lock" size={24} color={theme.accent} />
          </View>
          <Text style={[styles.cardTitle, { color: theme.ink, textAlign: 'center' }]}>
            Cần có mã ID để học nhóm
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

  // ===== MODE 1: GROUP POMODORO + EMBEDDED CINEMA & MUSIC (MAX 5) =====
  if (mode === 'pomodoro') {
    const phase = pomoRoom?.phase ?? 'study';
    const total = phase === 'study' ? 25 * 60 : 5 * 60;
    const progress = (total - displaySec) / total;
    const members: GroupMember[] = pomoRoom
      ? Array.isArray(pomoRoom.members) && pomoRoom.members.length > 0
        ? pomoRoom.members
        : [{ id: pomoRoom.host_id, name: pomoRoom.host_id }]
      : [];

    const handleCreatePomo = async () => {
      setPomoErr(null);
      try {
        const room = await createStudySession(state.userId, state.displayName);
        setPomoRoom(room);
        setDisplaySec(room.remaining_sec);
        setActiveMediaUrl(room.media_url || '');
      } catch {
        setPomoErr('Không tạo được phòng. Kiểm tra mạng nhé.');
      }
    };

    const handleJoinPomo = async () => {
      setPomoErr(null);
      try {
        const res = await joinStudySession(pomoCodeInput, state.userId, state.displayName);
        if (!res.room) {
          setPomoErr(res.error || 'Không tìm thấy mã phòng.');
          return;
        }
        setPomoRoom(res.room);
        setMediaUrlInput(res.room.media_url || '');
        setActiveMediaUrl(res.room.media_url || '');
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
        setPomoRoom({ ...pomoRoom, is_running: false, remaining_sec: left, ends_at: null });
        await updateStudySession(pomoRoom.room_code, {
          is_running: false,
          remaining_sec: left,
          ends_at: null,
        });
      } else {
        const endsAt = Date.now() + displaySec * 1000;
        setPomoRoom({ ...pomoRoom, is_running: true, ends_at: endsAt, remaining_sec: displaySec });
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

    const shareMediaUrl = async (urlToShare: string) => {
      if (!pomoRoom) return;
      const clean = urlToShare.trim();
      setMediaUrlInput(clean);
      setActiveMediaUrl(clean);
      await updateStudySession(pomoRoom.room_code, { media_url: clean });
    };

    const renderEmbeddedPlayer = () => {
      if (!parsedMedia) return null;
      if (Platform.OS === 'web') {
        if (parsedMedia.kind === 'iframe') {
          const isSpotify = parsedMedia.providerLabel === 'Spotify';
          return (
            <View style={{ borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: theme.border }}>
              {React.createElement('iframe', {
                src: parsedMedia.embedUrl,
                title: `VOCA ${parsedMedia.providerLabel}`,
                style: {
                  width: '100%',
                  height: isSpotify ? 152 : 290,
                  border: 0,
                  display: 'block',
                  backgroundColor: '#000',
                },
                allow: 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture',
                allowFullScreen: true,
              })}
            </View>
          );
        }
        if (parsedMedia.kind === 'video') {
          return (
            <View style={{ borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: theme.border }}>
              {React.createElement('video', {
                src: parsedMedia.embedUrl,
                controls: true,
                style: { width: '100%', maxHeight: 300, display: 'block', backgroundColor: '#000' },
              })}
            </View>
          );
        }
        if (parsedMedia.kind === 'audio') {
          return (
            <View style={{ borderRadius: 14, overflow: 'hidden', padding: 6, backgroundColor: theme.surface }}>
              {React.createElement('audio', {
                src: parsedMedia.embedUrl,
                controls: true,
                style: { width: '100%' },
              })}
            </View>
          );
        }
      }
      return (
        <View
          style={{
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.border,
            backgroundColor: theme.surface,
            padding: 12,
            gap: 6,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: '700', color: theme.ink }}>
            {parsedMedia.providerLabel} · {Platform.OS === 'web' ? 'Không nhúng được' : 'Nhúng xem trực tiếp trên Web'}
          </Text>
          {parsedMedia.hint ? (
            <Text style={{ fontSize: 12, color: theme.muted, lineHeight: 17 }}>{parsedMedia.hint}</Text>
          ) : null}
          <PrimaryButton
            theme={theme}
            label="Mở xem / nghe"
            icon="external-link"
            variant="soft"
            onPress={() => void Linking.openURL(parsedMedia.originalUrl)}
          />
        </View>
      );
    };

    return (
      <ScrollView style={{ flex: 1, backgroundColor: 'transparent' }} contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <Pressable onPress={backToHub} style={styles.backBtn}>
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Học nhóm</Text>
          </Pressable>
          {pomoRoom ? <Badge label={pomoRoom.room_code} bg={theme.aquaSoft} color={theme.aqua} /> : null}
        </View>

        {!pomoRoom ? (
          <View style={{ gap: 14 }}>
            <PaperCard theme={theme} style={{ gap: 10 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Tạo phòng học & rạp chung</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>
                Tối đa {MAX_GROUP_MEMBERS} người: chung đồng hồ 25p/5p + xem video/nghe nhạc nhúng ngay trong phòng.
              </Text>
              <PrimaryButton theme={theme} label="Tạo phòng mới" icon="clock" onPress={() => void handleCreatePomo()} />
            </PaperCard>

            <PaperCard theme={theme} style={{ gap: 10 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Vào phòng bằng mã</Text>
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
            {/* Members strip */}
            <PaperCard theme={theme} style={{ gap: 8, paddingVertical: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted }}>
                  Thành viên ({members.length}/{MAX_GROUP_MEMBERS})
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.accent }}>
                  Mã: {pomoRoom.room_code}
                </Text>
              </View>
              <View style={styles.chipRow}>
                {members.map((m) => (
                  <View
                    key={m.id}
                    style={[
                      styles.memberChip,
                      { backgroundColor: m.id === state.userId ? theme.accentSoft : theme.surface, borderColor: theme.border },
                    ]}
                  >
                    <Feather name="user" size={11} color={m.id === state.userId ? theme.accent : theme.muted} />
                    <Text style={{ fontSize: 12, fontWeight: '600', color: theme.ink }} numberOfLines={1}>
                      {m.name}
                    </Text>
                  </View>
                ))}
              </View>
            </PaperCard>

            {/* Timer card */}
            <PaperCard theme={theme} style={{ alignItems: 'center', gap: 12, paddingVertical: 20 }}>
              <View style={styles.chipRow}>
                <Pressable
                  onPress={() => void switchPomoPhase('study')}
                  style={[
                    styles.chip,
                    { backgroundColor: phase === 'study' ? theme.accent : theme.surface, borderColor: theme.border },
                  ]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: phase === 'study' ? '#fff' : theme.ink }}>
                    Học (25p)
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
              <ProgressBar theme={theme} value={progress} height={8} />

              {phase === 'break' ? (
                <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'center' }}>
                  Gợi ý: {BREAK_TOPICS[breakTipIdx]}
                </Text>
              ) : null}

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

            {/* Embedded Cinema & Music Room */}
            <PaperCard theme={theme} style={{ gap: 10 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[styles.cardTitle, { color: theme.ink }]}>Rạp xem phim & Nghe nhạc</Text>
                <Badge
                  label={parsedMedia ? parsedMedia.providerLabel : 'Nhúng link'}
                  bg={theme.aquaSoft}
                  color={theme.aqua}
                />
              </View>

              {renderEmbeddedPlayer()}

              <View style={styles.chipRow}>
                {MEDIA_PRESETS.map((preset) => (
                  <Pressable
                    key={preset.label}
                    onPress={() => void shareMediaUrl(preset.url)}
                    style={[styles.presetChip, { backgroundColor: theme.surface, borderColor: theme.border }]}
                  >
                    <Feather name={preset.icon} size={12} color={theme.accent} />
                    <Text style={{ fontSize: 11, fontWeight: '600', color: theme.ink }}>{preset.label}</Text>
                  </Pressable>
                ))}
              </View>

              <TextInput
                value={mediaUrlInput}
                onChangeText={setMediaUrlInput}
                placeholder="Dán link YouTube, Spotify, SoundCloud, Vimeo, .mp4/.mp3..."
                placeholderTextColor={theme.subtle}
                autoCapitalize="none"
                style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink }]}
              />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <PrimaryButton
                  theme={theme}
                  label="Phát chung trong phòng"
                  icon="play-circle"
                  onPress={() => void shareMediaUrl(mediaUrlInput)}
                  style={{ flex: 1.3 }}
                />
                {activeMediaUrl ? (
                  <PrimaryButton
                    theme={theme}
                    label="Mở ngoài"
                    icon="external-link"
                    variant="outline"
                    onPress={() => void Linking.openURL(activeMediaUrl)}
                    style={{ flex: 0.7 }}
                  />
                ) : null}
              </View>
            </PaperCard>
          </View>
        )}
      </ScrollView>
    );
  }

  // ===== MODE 2: GROUP LIVE DUEL (MAX 5) =====
  if (mode === 'challenge') {
    const isHost = match?.host_id === state.userId;
    const currentQ = questions[qIndex];
    const rankedMembers: GroupMember[] = match
      ? (Array.isArray(match.members) && match.members.length > 0
          ? [...match.members]
          : [
              { id: match.host_id, name: match.host_name, score: match.host_score, progress: match.host_progress },
              ...(match.guest_id
                ? [{ id: match.guest_id, name: match.guest_name || match.guest_id, score: match.guest_score, progress: match.guest_progress }]
                : []),
            ]
        ).sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      : [];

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
        const res = await joinDuoMatch(matchCodeInput, state.userId, state.displayName);
        if (!res.match) {
          setMatchErr(res.error || 'Không tìm thấy mã phòng đấu này.');
          return;
        }
        setMatch(res.match);
        setLevel(res.match.level);
        setQuestions(buildSeededQuiz(res.match.level, res.match.seed, 8));
        setQIndex(0);
        setPickedIdx(null);
        const me = res.match.members?.find((m) => m.id === state.userId);
        setMyScore(me?.score ?? (res.match.host_id === state.userId ? res.match.host_score : res.match.guest_score));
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
            <Text style={[styles.backText, { color: theme.ink }]}>Học nhóm</Text>
          </Pressable>
          {match ? <Badge label={match.room_code} bg={theme.aquaSoft} color={theme.aqua} /> : null}
        </View>

        {!match ? (
          <View style={{ gap: 14 }}>
            <PaperCard theme={theme} style={{ gap: 12 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Đấu từ vựng nhóm (tối đa {MAX_GROUP_MEMBERS} người)</Text>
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
            {/* Live Leaderboard up to 5 players */}
            <PaperCard theme={theme} style={{ gap: 8, paddingVertical: 12 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted }}>
                Bảng điểm trực tiếp ({rankedMembers.length}/{MAX_GROUP_MEMBERS}) · Mã: {match.room_code}
              </Text>
              <View style={{ gap: 6 }}>
                {rankedMembers.map((m, idx) => (
                  <View
                    key={m.id}
                    style={[
                      styles.rankRow,
                      {
                        backgroundColor: m.id === state.userId ? theme.accentSoft : theme.surface,
                        borderColor: idx === 0 ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '700', color: idx === 0 ? theme.accent : theme.muted, width: 22 }}>
                      #{idx + 1}
                    </Text>
                    <Text style={{ fontSize: 13, fontWeight: '600', color: theme.ink, flex: 1 }} numberOfLines={1}>
                      {m.name}
                    </Text>
                    <Text style={{ fontSize: 11, color: theme.muted }}>
                      {m.progress ?? 0}/{questions.length}
                    </Text>
                    <Text style={{ fontSize: 16, fontWeight: '800', color: theme.accent, width: 28, textAlign: 'right' }}>
                      {m.score ?? 0}
                    </Text>
                  </View>
                ))}
              </View>
            </PaperCard>

            {matchDone ? (
              <PaperCard theme={theme} style={{ gap: 12, alignItems: 'center', paddingVertical: 24 }}>
                <Badge label={`Hoàn thành · ${match.room_code}`} bg={theme.aquaSoft} color={theme.aqua} />
                <Text style={[styles.winnerText, { color: theme.ink }]}>
                  {rankedMembers[0] ? `Top 1: ${rankedMembers[0].name} (${rankedMembers[0].score ?? 0} điểm)` : 'Xong!'}
                </Text>
                <PrimaryButton theme={theme} label="Tạo trận mới" onPress={() => void handleCreateMatch()} style={{ width: '100%' }} />
              </PaperCard>
            ) : currentQ ? (
              <PaperCard theme={theme} style={{ gap: 12 }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted }}>
                  Câu {qIndex + 1}/{questions.length}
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
                            state.userId,
                            state.displayName,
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
                    label={qIndex + 1 >= questions.length ? 'Xem bảng xếp hạng' : 'Câu tiếp'}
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
            <Text style={[styles.backText, { color: theme.ink }]}>Học nhóm</Text>
          </Pressable>
          <Badge label={`1 máy · ${level}`} bg={theme.accentSoft} color={theme.accent} />
        </View>
        {!startedLocal ? (
          <PaperCard theme={theme} style={{ gap: 12 }}>
            <Text style={[styles.cardTitle, { color: theme.ink }]}>Thi đấu trên 1 máy</Text>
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
            <Text style={[styles.backText, { color: theme.ink }]}>Học nhóm</Text>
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
        kicker={`Tối đa ${MAX_GROUP_MEMBERS} người · ID: ${state.userId}`}
        title="Học cùng nhóm"
        subtitle="Pomodoro + rạp xem/nghe nhạc nhúng, đấu từ vựng nhóm & đóng vai A–B."
      />
      <View style={{ gap: 12 }}>
        <Pressable onPress={() => setMode('pomodoro')}>
          <PaperCard theme={theme} style={[styles.modeCard, { backgroundColor: theme.aquaSoft }]}>
            <View style={[styles.iconBox, { backgroundColor: theme.aqua }]}>
              <Feather name="film" size={20} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Pomodoro & Rạp chung (tối đa 5)</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>
                Đồng hồ 25p/5p + nhúng YouTube/Spotify/SoundCloud ngay trong phòng.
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
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Đấu từ vựng nhóm (tối đa 5)</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>
                Bảng xếp hạng trực tiếp theo thời gian thực.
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
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Thi đấu nhanh (1 máy)</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>Luân phiên trên cùng thiết bị.</Text>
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
              <Text style={[styles.cardTitle, { color: theme.ink }]}>Đóng vai A – B</Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>Kèm dịch & loa phát âm mẫu.</Text>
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
  cardTitle: { fontSize: 15, fontWeight: '700' },
  cardDesc: { fontSize: 12.5, lineHeight: 18, marginTop: 2 },
  input: { borderWidth: 1.2, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 10, fontSize: 13.5 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: { borderWidth: 1.2, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 },
  memberChip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5, maxWidth: 150 },
  presetChip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6 },
  timerText: { fontFamily: FONT_SERIF, fontSize: 52, fontWeight: '700', letterSpacing: 1 },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, paddingVertical: 9, paddingHorizontal: 12 },
  winnerText: { fontFamily: FONT_SERIF, fontSize: 22, fontWeight: '700', textAlign: 'center' },
  quizWord: { fontFamily: FONT_SERIF, fontSize: 28, fontWeight: '700' },
  optBtn: { borderWidth: 1.2, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14 },
});
