import React, { useMemo, useRef, useState } from 'react';
import {
  Modal,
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
  CHAT_TOPICS,
  TOPIC_CATEGORIES,
  type ChatTopic,
  type TopicCategory,
} from '../data/chatTopics';
import { SPEAKING_SCENARIOS } from '../data/scenarios';
import { speakEnglish } from '../services/speech';
import { recognizeSpeechOnce } from '../services/nativeBridge';
import { FONT_SERIF } from '../theme/theme';
import type { SpeakingScenario } from '../types';
import { Badge, PageTitle, PaperCard, PrimaryButton } from '../components/UI';

type SpeakMode = 'chat' | 'scripts';

interface ChatMessage {
  id: string;
  sender: 'partner' | 'you';
  text: string;
  vi?: string;
  tip?: string;
  better?: string;
}

export const SpeakScreen: React.FC = () => {
  const { state, theme, addMistake } = useApp();
  const [mode, setMode] = useState<SpeakMode>('chat');

  // Chat state
  const [activeTopic, setActiveTopic] = useState<ChatTopic>(CHAT_TOPICS[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-0',
      sender: 'partner',
      text: CHAT_TOPICS[0].greeting,
      vi: CHAT_TOPICS[0].greetingVi,
    },
  ]);
  const [draft, setDraft] = useState('');
  const [showVi, setShowVi] = useState(true);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [showTopicPicker, setShowTopicPicker] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'Tất cả' | TopicCategory>('Tất cả');
  const [topicSearch, setTopicSearch] = useState('');
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  // Scripted scenario state
  const [selectedScenario, setSelectedScenario] = useState<SpeakingScenario | null>(null);

  const filteredTopics = useMemo(() => {
    const q = topicSearch.trim().toLowerCase();
    return CHAT_TOPICS.filter((t) => {
      if (categoryFilter !== 'Tất cả' && t.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.partnerRole.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, topicSearch]);

  const recommendedScenarios = useMemo(() => {
    const first = SPEAKING_SCENARIOS.filter((s) => s.level === state.selectedLevel);
    const rest = SPEAKING_SCENARIOS.filter((s) => s.level !== state.selectedLevel);
    return [...first, ...rest];
  }, [state.selectedLevel]);

  const switchTopic = (topic: ChatTopic) => {
    setActiveTopic(topic);
    setMessages([
      {
        id: `init-${topic.id}`,
        sender: 'partner',
        text: topic.greeting,
        vi: topic.greetingVi,
      },
    ]);
    setDraft('');
    setVoiceNote(null);
    setShowTopicPicker(false);
  };

  const sendMessage = (textOverride?: string) => {
    const raw = (textOverride ?? draft).trim();
    if (!raw) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'you',
      text: raw,
    };

    const lower = raw.toLowerCase();
    const matched = activeTopic.replies.find((r) =>
      r.keywords.some((k) => lower.includes(k))
    );

    const partnerMsg: ChatMessage = matched
      ? {
          id: `p-${Date.now() + 1}`,
          sender: 'partner',
          text: matched.reply,
          vi: matched.vi,
          better: matched.better,
          tip: matched.tip,
        }
      : {
          id: `p-${Date.now() + 1}`,
          sender: 'partner',
          text: activeTopic.fallback.reply,
          vi: activeTopic.fallback.vi,
          better: activeTopic.fallback.better,
          tip: activeTopic.fallback.tip,
        };

    if (!matched && raw.split(/\s+/).length <= 3) {
      addMistake({
        kind: 'speaking',
        title: activeTopic.title,
        yourAnswer: raw,
        betterAnswer: activeTopic.fallback.better,
        noteVi: activeTopic.fallback.tip,
      });
    }

    setMessages((prev) => [...prev, userMsg, partnerMsg]);
    setDraft('');
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 80);
  };

  const handleMicPress = async () => {
    setVoiceNote(null);
    setListening(true);
    try {
      const spoken = await recognizeSpeechOnce(state.accent);
      if (spoken) {
        sendMessage(spoken);
        setVoiceNote(`Đã nghe: "${spoken}"`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thu âm được.';
      if (!/cancel|hủy|chưa ghi/i.test(msg)) {
        setVoiceNote(msg);
      }
    } finally {
      setListening(false);
    }
  };

  // Sub-screen for scripted dialogue detail
  if (mode === 'scripts' && selectedScenario) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: theme.bg }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable
            onPress={() => setSelectedScenario(null)}
            style={styles.backBtn}
          >
            <Feather name="arrow-left" size={18} color={theme.ink} />
            <Text style={[styles.backText, { color: theme.ink }]}>Kịch bản mẫu</Text>
          </Pressable>
          <Pressable onPress={() => setShowVi((v) => !v)} hitSlop={6}>
            <Text style={[styles.toggleVi, { color: theme.accent }]}>
              {showVi ? 'Ẩn dịch' : 'Hiện dịch'}
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.scenarioTitle, { color: theme.ink }]}>
          {selectedScenario.title}
        </Text>
        <Text style={[styles.scenarioCtx, { color: theme.muted }]}>
          {selectedScenario.partnerName} ({selectedScenario.partnerRole}) ·{' '}
          {selectedScenario.context}
        </Text>

        <View style={{ gap: 10, marginTop: 16 }}>
          {selectedScenario.turns.map((turn) => {
            const isYou = turn.speaker === 'you';
            return (
              <PaperCard
                key={turn.id}
                theme={theme}
                style={{
                  backgroundColor: isYou ? theme.accentSoft : theme.card,
                  borderColor: isYou ? theme.accent : theme.border,
                  gap: 6,
                }}
              >
                <View style={styles.turnTop}>
                  <Text style={[styles.speaker, { color: isYou ? theme.accent : theme.muted }]}>
                    {turn.name}
                  </Text>
                  <Pressable
                    onPress={() =>
                      speakEnglish(turn.text, { accent: state.accent, rate: 0.92 })
                    }
                    style={[styles.audioMini, { backgroundColor: theme.surface }]}
                    hitSlop={6}
                  >
                    <Feather name="volume-2" size={13} color={theme.accent} />
                    <Text style={[styles.audioMiniText, { color: theme.ink }]}>Nghe</Text>
                  </Pressable>
                </View>

                <Text style={[styles.turnEn, { color: theme.ink }]}>{turn.text}</Text>
                {showVi ? (
                  <Text style={[styles.turnVi, { color: theme.muted }]}>{turn.vi}</Text>
                ) : null}
                {turn.naturalTip ? (
                  <Text style={[styles.turnTip, { color: theme.warn }]}>
                    Mẹo: {turn.naturalTip}
                  </Text>
                ) : null}
              </PaperCard>
            );
          })}
        </View>

        <PrimaryButton
          theme={theme}
          label="Chuyển sang trò chuyện trực tiếp"
          icon="message-circle"
          onPress={() => {
            setSelectedScenario(null);
            setMode('chat');
          }}
          style={{ marginTop: 18 }}
        />
      </ScrollView>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: 'transparent' }}>
      <View style={styles.headerWrap}>
        <PageTitle
          theme={theme}
          kicker={`${CHAT_TOPICS.length} ngữ cảnh trò chuyện · ${SPEAKING_SCENARIOS.length} kịch bản`}
          title="Trò chuyện & Hội thoại"
          subtitle="Chọn ngữ cảnh bất kỳ rồi nói bằng micro hoặc gõ để luyện phản xạ tự nhiên."
          right={
            <Pressable onPress={() => setShowVi((v) => !v)} hitSlop={8}>
              <Text style={[styles.toggleVi, { color: theme.accent }]}>
                {showVi ? 'Ẩn dịch' : 'Hiện dịch'}
              </Text>
            </Pressable>
          }
        />

        {/* Clear 2-mode toggle */}
        <View
          style={[
            styles.modeSwitch,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Pressable
            onPress={() => setMode('chat')}
            style={[
              styles.modeBtn,
              { backgroundColor: mode === 'chat' ? theme.card : 'transparent' },
            ]}
          >
            <Feather
              name="message-circle"
              size={15}
              color={mode === 'chat' ? theme.accent : theme.muted}
            />
            <Text
              style={[
                styles.modeBtnText,
                { color: mode === 'chat' ? theme.ink : theme.muted },
              ]}
            >
              Trò chuyện ({CHAT_TOPICS.length})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setMode('scripts')}
            style={[
              styles.modeBtn,
              { backgroundColor: mode === 'scripts' ? theme.card : 'transparent' },
            ]}
          >
            <Feather
              name="file-text"
              size={15}
              color={mode === 'scripts' ? theme.accent : theme.muted}
            />
            <Text
              style={[
                styles.modeBtnText,
                { color: mode === 'scripts' ? theme.ink : theme.muted },
              ]}
            >
              Kịch bản mẫu ({SPEAKING_SCENARIOS.length})
            </Text>
          </Pressable>
        </View>
      </View>

      {mode === 'chat' ? (
        <View style={{ flex: 1 }}>
          {/* Active context bar + button to browse all 20 topics */}
          <View style={styles.activeTopicBar}>
            <Pressable
              onPress={() => setShowTopicPicker(true)}
              style={[
                styles.topicBanner,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Badge label={activeTopic.level} bg={theme.accentSoft} color={theme.accent} />
                  <Text style={[styles.topicBannerCat, { color: theme.subtle }]}>
                    {activeTopic.category} · {activeTopic.partnerName} ({activeTopic.partnerRole})
                  </Text>
                </View>
                <Text style={[styles.topicBannerTitle, { color: theme.ink }]} numberOfLines={1}>
                  {activeTopic.title}
                </Text>
              </View>
              <View style={[styles.changeBtn, { backgroundColor: theme.accentSoft }]}>
                <Feather name="grid" size={13} color={theme.accent} />
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>
                  Đổi ngữ cảnh
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Messages */}
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={styles.chatScroll}
            showsVerticalScrollIndicator={false}
          >
            {messages.map((m) => {
              const isYou = m.sender === 'you';
              return (
                <View
                  key={m.id}
                  style={[
                    styles.bubble,
                    isYou ? styles.bubbleRight : styles.bubbleLeft,
                    {
                      backgroundColor: isYou ? theme.accent : theme.card,
                      borderColor: isYou ? theme.accent : theme.border,
                    },
                  ]}
                >
                  <View style={styles.bubbleTop}>
                    <Text
                      style={[
                        styles.bubbleName,
                        { color: isYou ? theme.accentInk : theme.muted },
                      ]}
                    >
                      {isYou ? 'Bạn' : activeTopic.partnerName}
                    </Text>
                    <Pressable
                      onPress={() => speakEnglish(m.text, { accent: state.accent })}
                      hitSlop={8}
                    >
                      <Feather
                        name="volume-2"
                        size={14}
                        color={isYou ? theme.accentInk : theme.accent}
                      />
                    </Pressable>
                  </View>
                  <Text
                    style={[
                      styles.bubbleText,
                      { color: isYou ? theme.accentInk : theme.ink },
                    ]}
                  >
                    {m.text}
                  </Text>
                  {showVi && m.vi ? (
                    <Text style={[styles.bubbleVi, { color: theme.muted }]}>{m.vi}</Text>
                  ) : null}
                  {m.better ? (
                    <View
                      style={[
                        styles.tipBox,
                        { backgroundColor: theme.surface, borderColor: theme.border },
                      ]}
                    >
                      <Text style={[styles.tipLabel, { color: theme.accent }]}>
                        Câu tự nhiên hơn:
                      </Text>
                      <Text style={[styles.tipSample, { color: theme.ink }]}>{m.better}</Text>
                      {m.tip ? (
                        <Text style={[styles.tipNote, { color: theme.muted }]}>{m.tip}</Text>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </ScrollView>

          {/* Quick reply chips + Mic + Input bar */}
          <View
            style={[
              styles.composerWrap,
              { backgroundColor: theme.tabBg, borderTopColor: theme.border },
            ]}
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 6, paddingBottom: 8 }}
            >
              {activeTopic.suggestions.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => sendMessage(s)}
                  style={[
                    styles.quickChip,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.quickChipText, { color: theme.ink }]}>{s}</Text>
                </Pressable>
              ))}
            </ScrollView>

            {voiceNote ? (
              <Text style={[styles.voiceStatus, { color: theme.muted }]}>{voiceNote}</Text>
            ) : null}

            <View style={styles.inputRow}>
              <Pressable
                onPress={() => {
                  void handleMicPress();
                }}
                style={[
                  styles.micBtn,
                  {
                    backgroundColor: listening ? theme.danger : theme.accentSoft,
                    borderColor: listening ? theme.danger : theme.accent,
                  },
                ]}
              >
                <Feather
                  name="mic"
                  size={18}
                  color={listening ? '#fff' : theme.accent}
                />
              </Pressable>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder={
                  listening
                    ? 'Đang nghe giọng nói...'
                    : 'Nói bằng micro hoặc gõ tiếng Anh...'
                }
                placeholderTextColor={theme.subtle}
                onSubmitEditing={() => sendMessage()}
                returnKeyType="send"
                style={[
                  styles.chatInput,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.border,
                    color: theme.ink,
                  },
                ]}
              />
              <Pressable
                onPress={() => sendMessage()}
                style={[styles.sendBtn, { backgroundColor: theme.accent }]}
              >
                <Feather name="send" size={17} color={theme.accentInk} />
              </Pressable>
            </View>
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: 12 }}>
            {recommendedScenarios.map((sc) => {
              const isMatch = sc.level === state.selectedLevel;
              return (
                <Pressable key={sc.id} onPress={() => setSelectedScenario(sc)}>
                  <PaperCard
                    theme={theme}
                    style={{
                      gap: 8,
                      borderColor: isMatch ? theme.accent : theme.border,
                    }}
                  >
                    <View style={styles.cardTop}>
                      <Badge
                        label={sc.level}
                        bg={isMatch ? theme.accent : theme.surface}
                        color={isMatch ? theme.accentInk : theme.ink}
                      />
                      <Text style={[styles.partnerMeta, { color: theme.subtle }]}>
                        Cùng {sc.partnerName} · {sc.partnerRole}
                      </Text>
                    </View>
                    <Text style={[styles.cardTitle, { color: theme.ink }]}>{sc.title}</Text>
                    <Text style={[styles.cardCtx, { color: theme.muted }]}>{sc.context}</Text>
                  </PaperCard>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      )}

      {/* Topic Picker Modal (20 contexts with category filter + search) */}
      <Modal
        visible={showTopicPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTopicPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setShowTopicPicker(false)}
          />
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View style={[styles.handle, { backgroundColor: theme.border }]} />
            <View style={styles.modalHead}>
              <Text style={[styles.modalTitle, { color: theme.ink }]}>
                Chọn ngữ cảnh ({filteredTopics.length})
              </Text>
              <Pressable onPress={() => setShowTopicPicker(false)} hitSlop={8}>
                <Feather name="x" size={20} color={theme.muted} />
              </Pressable>
            </View>

            <View
              style={[
                styles.searchWrap,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Feather name="search" size={16} color={theme.subtle} />
              <TextInput
                value={topicSearch}
                onChangeText={setTopicSearch}
                placeholder="Tìm ngữ cảnh (sân bay, phỏng vấn, bác sĩ...)"
                placeholderTextColor={theme.subtle}
                style={[styles.searchInput, { color: theme.ink }]}
              />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ maxHeight: 40, marginVertical: 10 }}
              contentContainerStyle={{ gap: 6 }}
            >
              {TOPIC_CATEGORIES.map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategoryFilter(cat)}
                    style={[
                      styles.catChip,
                      {
                        backgroundColor: active ? theme.accent : theme.surface,
                        borderColor: active ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.catText,
                        { color: active ? theme.accentInk : theme.muted },
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingBottom: 24 }}
            >
              {filteredTopics.map((t) => {
                const isCurrent = t.id === activeTopic.id;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => switchTopic(t)}
                    style={[
                      styles.topicItem,
                      {
                        backgroundColor: isCurrent ? theme.accentSoft : theme.surface,
                        borderColor: isCurrent ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <View style={{ flex: 1, gap: 2 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Badge label={t.level} bg={theme.card} color={theme.accent} />
                        <Text style={[styles.topicItemCat, { color: theme.subtle }]}>
                          {t.category}
                        </Text>
                      </View>
                      <Text style={[styles.topicItemTitle, { color: theme.ink }]}>{t.title}</Text>
                      <Text style={[styles.topicItemSub, { color: theme.muted }]}>
                        Cùng {t.partnerName} · {t.partnerRole}
                      </Text>
                    </View>
                    <Feather
                      name={isCurrent ? 'check-circle' : 'chevron-right'}
                      size={18}
                      color={isCurrent ? theme.accent : theme.subtle}
                    />
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  headerWrap: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 10,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  modeSwitch: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 9,
  },
  modeBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  activeTopicBar: {
    paddingHorizontal: 20,
    paddingBottom: 4,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  topicBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    padding: 11,
  },
  topicBannerCat: {
    fontSize: 11,
  },
  topicBannerTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 3,
  },
  changeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  changeBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  chatScroll: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 10,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  bubble: {
    maxWidth: '88%',
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    gap: 4,
  },
  bubbleLeft: {
    alignSelf: 'flex-start',
    borderTopLeftRadius: 4,
  },
  bubbleRight: {
    alignSelf: 'flex-end',
    borderTopRightRadius: 4,
  },
  bubbleTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  bubbleName: {
    fontSize: 11,
    fontWeight: '700',
  },
  bubbleText: {
    fontFamily: FONT_SERIF,
    fontSize: 16,
    lineHeight: 22,
  },
  bubbleVi: {
    fontSize: 12,
    lineHeight: 17,
  },
  tipBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 9,
    marginTop: 6,
    gap: 2,
  },
  tipLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  tipSample: {
    fontFamily: FONT_SERIF,
    fontSize: 13,
  },
  tipNote: {
    fontSize: 11,
    lineHeight: 16,
  },
  composerWrap: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  quickChip: {
    borderWidth: 1,
    borderRadius: 99,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  quickChipText: {
    fontSize: 12,
  },
  voiceStatus: {
    fontSize: 11,
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  micBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  toggleVi: {
    fontSize: 13,
    fontWeight: '600',
  },
  scenarioTitle: {
    fontFamily: FONT_SERIF,
    fontSize: 26,
  },
  scenarioCtx: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  turnTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  speaker: {
    fontSize: 12,
    fontWeight: '700',
  },
  audioMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 99,
  },
  audioMiniText: {
    fontSize: 11,
    fontWeight: '600',
  },
  turnEn: {
    fontFamily: FONT_SERIF,
    fontSize: 17,
    lineHeight: 24,
  },
  turnVi: {
    fontSize: 13,
    lineHeight: 19,
  },
  turnTip: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  partnerMeta: {
    fontSize: 12,
  },
  cardTitle: {
    fontFamily: FONT_SERIF,
    fontSize: 20,
  },
  cardCtx: {
    fontSize: 13,
    lineHeight: 19,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(20, 17, 14, 0.45)',
  },
  modalSheet: {
    maxHeight: '85%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 99,
    alignSelf: 'center',
    marginBottom: 12,
  },
  modalHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalTitle: {
    fontFamily: FONT_SERIF,
    fontSize: 21,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  catChip: {
    borderWidth: 1,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  catText: {
    fontSize: 12,
    fontWeight: '600',
  },
  topicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    padding: 13,
    gap: 10,
  },
  topicItemCat: {
    fontSize: 11,
  },
  topicItemTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  topicItemSub: {
    fontSize: 12,
  },
});
