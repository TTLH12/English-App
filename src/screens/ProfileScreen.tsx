import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { getWordById } from '../services/dictionary';
import { FONT_SERIF } from '../theme/theme';
import type { Accent, CEFRLevel } from '../types';
import { Badge, PageTitle, PaperCard, PrimaryButton, SectionHeader } from '../components/UI';
import { PlacementModal } from '../components/PlacementModal';

const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const GOALS = [10, 15, 20, 30];

export const ProfileScreen: React.FC = () => {
  const {
    state,
    theme,
    setLevel,
    setAccent,
    toggleTheme,
    setDailyGoal,
    clearMistake,
    openWord,
    syncToCloud,
    restoreFromCloud,
    resetAllData,
  } = useApp();
  const [showTest, setShowTest] = useState(false);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [syncMsg, setSyncMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [syncing, setSyncing] = useState(false);

  const reviewedCount = Object.keys(state.reviews).length;

  const last7Days = useMemo(() => {
    const out: Array<{ label: string; key: string; count: number }> = [];
    const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      out.push({
        label: i === 0 ? 'Nay' : dayNames[d.getDay()],
        key,
        count: state.activityHistory[key] ?? 0,
      });
    }
    return out;
  }, [state.activityHistory]);

  const maxAct = Math.max(1, ...last7Days.map((d) => d.count));

  const exportBackup = () => {
    const json = JSON.stringify(state, null, 2);
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lexi-backup-${state.lastStudyDate}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupMsg('Đã tải file sao lưu lexi-backup.json về máy tính!');
    } else {
      setBackupMsg(`Đã sẵn sàng ${state.bookmarks.length} từ lưu & ${reviewedCount} tiến độ SRS (hãy mở bản Web để tải file JSON).`);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: 'transparent' }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <PageTitle
        theme={theme}
        kicker="Cá nhân & Sổ tay"
        title={state.displayName}
        subtitle={`Trình độ hiện tại: ${state.selectedLevel}${
          state.hasAccount && state.userId ? ` · ID: ${state.userId}` : ' · Chưa tạo mã ID'
        }`}
        right={
          <Pressable
            onPress={toggleTheme}
            style={[styles.themePill, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <Feather
              name={theme.mode === 'paper' ? 'moon' : 'sun'}
              size={14}
              color={theme.ink}
            />
            <Text style={[styles.themeText, { color: theme.ink }]}>
              {theme.mode === 'paper' ? 'Ban đêm' : 'Giấy ấm'}
            </Text>
          </Pressable>
        }
      />

      {/* Stats */}
      <View style={styles.statsRow}>
        <PaperCard theme={theme} style={styles.statCard}>
          <Text style={[styles.statNum, { color: theme.accent }]}>{state.streak}</Text>
          <Text style={[styles.statLabel, { color: theme.muted }]}>Chuỗi ngày</Text>
        </PaperCard>
        <PaperCard theme={theme} style={styles.statCard}>
          <Text style={[styles.statNum, { color: theme.ink }]}>{reviewedCount}</Text>
          <Text style={[styles.statLabel, { color: theme.muted }]}>Từ đã ôn</Text>
        </PaperCard>
        <PaperCard theme={theme} style={styles.statCard}>
          <Text style={[styles.statNum, { color: theme.ink }]}>{state.bookmarks.length}</Text>
          <Text style={[styles.statLabel, { color: theme.muted }]}>Từ đã lưu</Text>
        </PaperCard>
      </View>

      {/* 7-day calm activity strip */}
      <PaperCard theme={theme} style={{ gap: 10, marginTop: 14 }}>
        <View style={styles.settingHead}>
          <Text style={[styles.settingTitle, { color: theme.ink }]}>Nhịp học 7 ngày qua</Text>
          <Text style={{ fontSize: 12, color: theme.subtle }}>
            {last7Days.reduce((s, d) => s + d.count, 0)} lượt hoạt động
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 64 }}>
          {last7Days.map((d) => {
            const pct = Math.max(10, Math.round((d.count / maxAct) * 100));
            return (
              <View key={d.key} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <View
                  style={{
                    width: '100%',
                    height: 44,
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                  }}
                >
                  <View
                    style={{
                      width: '72%',
                      height: d.count > 0 ? `${pct}%` : 4,
                      borderRadius: 6,
                      backgroundColor: d.count > 0 ? theme.accent : theme.surfaceStrong,
                    }}
                  />
                </View>
                <Text style={{ fontSize: 11, color: theme.muted }}>{d.label}</Text>
              </View>
            );
          })}
        </View>
      </PaperCard>

      {/* Cloud Sync Card */}
      <PaperCard theme={theme} style={{ gap: 10, marginTop: 14 }}>
        <View style={styles.settingHead}>
          <Text style={[styles.settingTitle, { color: theme.ink }]}>Đồng bộ quá trình học (Cloud)</Text>
          <Badge
            label={state.hasAccount && state.userId ? 'Tự động lưu' : 'Chưa bật ID'}
            bg={state.hasAccount ? theme.successSoft : theme.surface}
            color={state.hasAccount ? theme.success : theme.muted}
          />
        </View>
        <Text style={{ fontSize: 12, color: theme.muted, lineHeight: 17 }}>
          {state.hasAccount && state.userId
            ? `Lưu tự động theo ID ${state.userId} (từ đã ôn, lỗi sai, streak, bài đã đọc).`
            : 'Tạo mã ID ở mục Bạn bè & ID để đồng bộ giữa Web và điện thoại.'}
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <PrimaryButton
            theme={theme}
            label={syncing ? 'Đang lưu…' : 'Lưu lên mây'}
            icon="upload-cloud"
            variant="soft"
            onPress={() => {
              if (syncing) return;
              setSyncing(true);
              void syncToCloud().then((r) => {
                setSyncMsg({ ok: r.ok, text: r.msg });
                setSyncing(false);
              });
            }}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            theme={theme}
            label="Khôi phục"
            icon="download-cloud"
            variant="outline"
            onPress={() => {
              if (syncing) return;
              setSyncing(true);
              void restoreFromCloud().then((r) => {
                setSyncMsg({ ok: r.ok, text: r.msg });
                setSyncing(false);
              });
            }}
            style={{ flex: 1 }}
          />
        </View>
        {syncMsg ? (
          <Text style={{ fontSize: 12, color: syncMsg.ok ? theme.success : theme.danger }}>
            {syncMsg.text}
          </Text>
        ) : null}
      </PaperCard>

      {/* Level Switcher */}
      <PaperCard theme={theme} style={{ gap: 10, marginTop: 16 }}>
        <View style={styles.settingHead}>
          <Text style={[styles.settingTitle, { color: theme.ink }]}>Đổi cấp độ học</Text>
          <Pressable onPress={() => setShowTest(true)} hitSlop={8}>
            <Text style={[styles.link, { color: theme.accent }]}>Làm bài test nhanh</Text>
          </Pressable>
        </View>
        <View style={styles.chipRow}>
          {LEVELS.map((lv) => {
            const active = state.selectedLevel === lv;
            return (
              <Pressable
                key={lv}
                onPress={() => setLevel(lv)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.accent : theme.surface,
                    borderColor: active ? theme.accent : theme.border,
                  },
                ]}
              >
                <Text
                  style={[styles.chipText, { color: active ? theme.accentInk : theme.ink }]}
                >
                  {lv}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </PaperCard>

      {/* Accent & Daily Goal */}
      <PaperCard theme={theme} style={{ gap: 14, marginTop: 12 }}>
        <View style={styles.settingRow}>
          <Text style={[styles.settingTitle, { color: theme.ink }]}>Giọng phát âm</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {(['US', 'UK'] as Accent[]).map((ac) => {
              const active = state.accent === ac;
              return (
                <Pressable
                  key={ac}
                  onPress={() => setAccent(ac)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.accentSoft : theme.surface,
                      borderColor: active ? theme.accent : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? theme.accent : theme.muted },
                    ]}
                  >
                    {ac === 'US' ? 'Anh–Mỹ' : 'Anh–Anh'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={{ gap: 8 }}>
          <Text style={[styles.settingTitle, { color: theme.ink }]}>Mục tiêu mỗi ngày</Text>
          <View style={styles.chipRow}>
            {GOALS.map((g) => {
              const active = state.dailyGoal === g;
              return (
                <Pressable
                  key={g}
                  onPress={() => setDailyGoal(g)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.accentSoft : theme.surface,
                      borderColor: active ? theme.accent : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[styles.chipText, { color: active ? theme.accent : theme.muted }]}
                  >
                    {g} lượt/ngày
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </PaperCard>

      {/* Mistake Notebook */}
      <View style={{ marginTop: 22 }}>
        <SectionHeader
          theme={theme}
          title="Sổ tay lỗi hay gặp"
          subtitle="Tự gom từ các câu quiz, ngữ pháp và luyện nói cần xem lại."
        />
        {state.mistakes.length === 0 ? (
          <PaperCard theme={theme}>
            <Text style={[styles.emptyText, { color: theme.muted }]}>
              Chưa có mục lỗi nào. Khi bạn trả lời sai hoặc đánh dấu "Quên" trên flashcard, Lexi. sẽ
              ghi lại gọn gàng ở đây.
            </Text>
          </PaperCard>
        ) : (
          <View style={{ gap: 9 }}>
            {state.mistakes.slice(0, 10).map((m) => (
              <PaperCard key={m.id} theme={theme} style={{ gap: 5 }}>
                <View style={styles.settingHead}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Badge
                      label={m.kind === 'vocab' ? 'Từ vựng' : m.kind === 'grammar' ? 'Ngữ pháp' : 'Giao tiếp'}
                      bg={theme.warnSoft}
                      color={theme.warn}
                    />
                    <Pressable
                      onPress={() => {
                        if (m.wordId) {
                          const w = getWordById(m.wordId);
                          if (w) openWord(w);
                        }
                      }}
                    >
                      <Text style={[styles.mistakeTitle, { color: theme.ink }]}>{m.title}</Text>
                    </Pressable>
                  </View>
                  <Pressable onPress={() => clearMistake(m.id)} hitSlop={8}>
                    <Feather name="x" size={16} color={theme.subtle} />
                  </Pressable>
                </View>
                <Text style={[styles.mistakeLine, { color: theme.muted }]}>
                  Bạn chọn: {m.yourAnswer}
                </Text>
                <Text style={[styles.mistakeLine, { color: theme.success, fontWeight: '600' }]}>
                  Tự nhiên hơn: {m.betterAnswer}
                </Text>
                <Text style={[styles.mistakeNote, { color: theme.subtle }]}>{m.noteVi}</Text>
              </PaperCard>
            ))}
          </View>
        )}
      </View>

      {/* Backup & Reset */}
      <View style={{ gap: 10, marginTop: 22 }}>
        <PrimaryButton
          theme={theme}
          label="Sao lưu tiến độ học (Xuất JSON)"
          variant="soft"
          icon="download"
          onPress={exportBackup}
        />
        {backupMsg ? (
          <Text style={{ fontSize: 12, color: theme.success, textAlign: 'center' }}>
            {backupMsg}
          </Text>
        ) : null}
        <PrimaryButton
          theme={theme}
          label="Đặt lại dữ liệu học mẫu"
          variant="outline"
          icon="rotate-ccw"
          onPress={() => {
            void resetAllData();
          }}
        />
      </View>

      <PlacementModal
        visible={showTest}
        onClose={() => setShowTest(false)}
        onResult={(lv) => setLevel(lv)}
      />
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
  themePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
  },
  themeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
  },
  statNum: {
    fontFamily: FONT_SERIF,
    fontSize: 26,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  settingHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  link: {
    fontSize: 13,
    fontWeight: '600',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  divider: {
    height: 1,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 19,
  },
  mistakeTitle: {
    fontFamily: FONT_SERIF,
    fontSize: 16,
  },
  mistakeLine: {
    fontSize: 13,
    lineHeight: 18,
  },
  mistakeNote: {
    fontSize: 12,
    lineHeight: 17,
  },
});
