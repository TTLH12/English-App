import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { lookupWordFromText, searchWords } from '../services/dictionary';
import { recognizeSpeechOnce } from '../services/nativeBridge';
import { speakEnglish } from '../services/speech';
import { FONT_SERIF } from '../theme/theme';
import { Badge, PageTitle, PaperCard } from '../components/UI';

interface TutorMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  speakText?: string;
}

const VIET_FIXES: Array<{ match: RegExp; right: string; why: string }> = [
  {
    match: /i\s+am\s+boring/i,
    right: 'I am bored.',
    why: 'Cảm xúc của chính mình dùng đuôi "-ed" (bored). "I am boring" nghĩa là "Tôi là người nhàm chán".',
  },
  {
    match: /suggest\s+(me|you|him|her)\s+to/i,
    right: 'I suggest going / I suggest that you go...',
    why: 'Động từ "suggest" không đi với "someone to do". Hãy dùng V-ing hoặc mệnh đề "that + S + V".',
  },
  {
    match: /on\s+the\s+morning|in\s+monday|at\s+monday/i,
    right: 'in the morning / on Monday',
    why: 'Buổi chung chung dùng "in"; ngày/thứ cụ thể dùng "on"; giờ cụ thể dùng "at".',
  },
  {
    match: /wait\s+(me|him|her|bus|train)/i,
    right: 'Wait for me / Wait for the bus.',
    why: 'Động từ "wait" luôn cần giới từ "for" khi đi kèm tân ngữ phía sau.',
  },
  {
    match: /i\s+very\s+like/i,
    right: 'I really like...',
    why: 'Không dùng "very" trước động từ. Dùng "really like" hoặc "like ... very much".',
  },
  {
    match: /listen\s+music/i,
    right: 'listen to music',
    why: 'Động từ "listen" luôn đi kèm giới từ "to".',
  },
  {
    match: /depend\s+in/i,
    right: 'depend on',
    why: '"depend" luôn đi với giới từ "on" (depend on the weather).',
  },
  {
    match: /give\s+me\s+(a|one|the)\s+coffee/i,
    right: 'Could I grab a coffee, please?',
    why: 'Trong quán cà phê, dùng "Could I grab/have..." nghe lịch sự và tự nhiên hơn nhiều.',
  },
];

function buildOfflineReply(prompt: string, level: string): { text: string; speakText?: string } {
  const clean = prompt.trim();
  const lower = clean.toLowerCase();

  // 1. Check common Vietlish / grammar mistakes
  for (const fix of VIET_FIXES) {
    if (fix.match.test(clean)) {
      return {
        text: `Gợi ý sửa tự nhiên hơn:\n→ ${fix.right}\n\nGiải thích: ${fix.why}`,
        speakText: fix.right,
      };
    }
  }

  // 2. Grammar keyword help
  if (lower.includes('in on at') || lower.includes('giới từ thời gian')) {
    return {
      text: 'Quy tắc nhớ nhanh in / on / at:\n• at → giờ cụ thể (at 7:30, at noon, at night)\n• on → ngày / thứ (on Monday, on May 5th)\n• in → tháng / năm / mùa / buổi (in the morning, in 2027)',
    };
  }
  if (lower.includes('thì hiện tại') || lower.includes('present')) {
    return {
      text: 'Phân biệt nhanh:\n• Hiện tại đơn (I work / She studies): thói quen, sự thật.\n• Hiện tại tiếp diễn (I am working): việc đang diễn ra ngay lúc nói.\n• Hiện tại hoàn thành (I have finished): việc đã xảy ra nhưng kết quả vẫn liên quan tới hiện tại.',
    };
  }
  if (lower.includes('mẹo học') || lower.includes('cách học') || lower.includes('nên học')) {
    return {
      text: `Với cấp độ ${level}, bạn chỉ cần giữ nhịp nhẹ mỗi ngày:\n1. Ôn 15–20 từ bằng Flashcard (5 phút).\n2. Đọc 1 bài ngắn và chạm vào từ chưa biết.\n3. Vào mục Giao tiếp, bấm micro nói 2–3 câu thật ngắn rồi nghe lại mẫu.`,
    };
  }

  // 3. Dictionary lookup for single words or short queries ("nghĩa của từ X", "từ X là gì")
  const stripped = clean
    .replace(/^(nghĩa của|từ|dịch|giải thích|what does|meaning of)\s+/i, '')
    .replace(/\s+(là gì|nghĩa là gì|mean)\??$/i, '')
    .trim();

  if (stripped.split(/\s+/).length <= 3) {
    const found = lookupWordFromText(stripped) ?? searchWords(stripped)[0];
    if (found) {
      const ex = found.examples[0]?.en ? `\nVí dụ: “${found.examples[0].en}”` : '';
      return {
        text: `${found.word} (${found.level} · ${found.pos})\n${found.ipaUs || found.ipaUk}\nNghĩa: ${found.meaningVi}${ex}`,
        speakText: found.examples[0]?.en || found.word,
      };
    }
  }

  // 4. Default helpful response
  return {
    text: `Mình đang chạy ở chế độ Trợ lý Offline nên có thể:\n• Giải nghĩa hơn 8.400 từ (gõ ví dụ: "subtle là gì")\n• Sửa lỗi Vietlish phổ biến (gõ thử: "I am boring" hoặc "suggest me to go")\n• Tóm tắt ngữ pháp (gõ: "in on at", "thì hiện tại", "mẹo học")\n\nNếu muốn hỏi đáp tự do mọi chủ đề bằng AI, bạn có thể bấm nút "Kết nối Gemini" ở góc trên để dán API Key cá nhân.`,
  };
}

const QUICK_PROMPTS = [
  'Sửa giúp: I am boring',
  'suggest me to go đúng không?',
  'subtle là gì',
  'in on at dùng sao?',
  'Mẹo học nhanh',
];

export const AssistantScreen: React.FC = () => {
  const { state, theme, setGeminiApiKey } = useApp();
  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Chào ${state.displayName}! Mình là trợ lý học tiếng Anh của Lexi. Bạn có thể hỏi nghĩa từ, gửi một câu để mình sửa tự nhiên hơn, hoặc bấm micro để nói trực tiếp.`,
    },
  ]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [keyInput, setKeyInput] = useState(state.geminiApiKey ?? '');
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const hasLiveKey = Boolean(state.geminiApiKey && state.geminiApiKey.trim().length > 10);

  const ask = async (textOverride?: string) => {
    const q = (textOverride ?? draft).trim();
    if (!q || loading) return;

    const userMsg: TutorMessage = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setDraft('');
    setLoading(true);

    try {
      if (hasLiveKey && state.geminiApiKey) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            state.geminiApiKey.trim()
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Bạn là trợ lý học tiếng Anh thân thiện, tự nhiên cho người Việt (trình độ ${state.selectedLevel}). Hãy trả lời ngắn gọn, dễ hiểu, không rườm rà.\nCâu hỏi: ${q}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const reply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
          'Mình chưa nhận được phản hồi, bạn thử hỏi lại nhé.';
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', text: reply },
        ]);
      } else {
        const off = buildOfflineReply(q, state.selectedLevel);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: off.text,
            speakText: off.speakText,
          },
        ]);
      }
    } catch {
      const off = buildOfflineReply(q, state.selectedLevel);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: `(Không kết nối được Gemini API — chuyển tạm sang trả lời offline)\n\n${off.text}`,
          speakText: off.speakText,
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    }
  };

  const handleMic = async () => {
    try {
      const spoken = await recognizeSpeechOnce(state.accent);
      if (spoken) {
        void ask(spoken);
      }
    } catch {
      // User cancelled or device unsupported
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'transparent' }}>
      <View style={styles.header}>
        <PageTitle
          theme={theme}
          kicker={hasLiveKey ? 'AI Trực tuyến (Gemini)' : 'AI Hỗ trợ (Offline miễn phí)'}
          title="Trợ lý học tập"
          subtitle="Hỏi nghĩa từ, sửa câu tự nhiên hơn hoặc giải thích ngữ pháp ngắn gọn."
          right={
            <Pressable
              onPress={() => setShowKeyBox((v) => !v)}
              style={[
                styles.keyBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Feather name="settings" size={14} color={theme.muted} />
              <Text style={[styles.keyBtnText, { color: theme.ink }]}>
                {hasLiveKey ? 'Đã nối AI' : 'Kết nối Gemini'}
              </Text>
            </Pressable>
          }
        />

        {showKeyBox ? (
          <PaperCard theme={theme} style={{ gap: 8, marginBottom: 8 }}>
            <Text style={[styles.keyNote, { color: theme.muted }]}>
              Tùy chọn: Dán Gemini API Key cá nhân (chỉ lưu cục bộ trên máy bạn) để mở hỏi đáp AI tự
              do. Để trống vẫn dùng Offline miễn phí bình thường.
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={keyInput}
                onChangeText={setKeyInput}
                placeholder="AIza..."
                placeholderTextColor={theme.subtle}
                secureTextEntry
                style={[
                  styles.keyInput,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    color: theme.ink,
                  },
                ]}
              />
              <Pressable
                onPress={() => {
                  setGeminiApiKey(keyInput);
                  setShowKeyBox(false);
                }}
                style={[styles.saveKeyBtn, { backgroundColor: theme.accent }]}
              >
                <Text style={{ color: theme.accentInk, fontWeight: '600', fontSize: 13 }}>
                  Lưu
                </Text>
              </Pressable>
            </View>
          </PaperCard>
        ) : null}
      </View>

      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={styles.chatList}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <View
              key={m.id}
              style={[
                styles.bubble,
                isUser ? styles.right : styles.left,
                {
                  backgroundColor: isUser ? theme.accent : theme.card,
                  borderColor: isUser ? theme.accent : theme.border,
                },
              ]}
            >
              <View style={styles.bubbleHead}>
                <Badge
                  label={isUser ? 'Bạn' : 'Lexi AI'}
                  bg={isUser ? 'rgba(255,255,255,0.2)' : theme.accentSoft}
                  color={isUser ? theme.accentInk : theme.accent}
                />
                {m.speakText ? (
                  <Pressable
                    onPress={() => speakEnglish(m.speakText ?? '', { accent: state.accent })}
                    hitSlop={8}
                  >
                    <Feather name="volume-2" size={14} color={theme.accent} />
                  </Pressable>
                ) : null}
              </View>
              <Text
                style={[
                  styles.msgText,
                  { color: isUser ? theme.accentInk : theme.ink },
                ]}
              >
                {m.text}
              </Text>
            </View>
          );
        })}
        {loading ? (
          <View style={{ alignSelf: 'flex-start', padding: 10 }}>
            <ActivityIndicator color={theme.accent} />
          </View>
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.composer,
          { backgroundColor: theme.tabBg, borderTopColor: theme.border },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 6, paddingBottom: 8 }}
        >
          {QUICK_PROMPTS.map((q) => (
            <Pressable
              key={q}
              onPress={() => {
                void ask(q);
              }}
              style={[
                styles.quickChip,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.quickText, { color: theme.ink }]}>{q}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.inputRow}>
          <Pressable
            onPress={() => {
              void handleMic();
            }}
            style={[
              styles.iconBtn,
              { backgroundColor: theme.accentSoft, borderColor: theme.accent },
            ]}
          >
            <Feather name="mic" size={18} color={theme.accent} />
          </Pressable>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Hỏi nghĩa từ, ngữ pháp hoặc dán câu cần sửa..."
            placeholderTextColor={theme.subtle}
            onSubmitEditing={() => {
              void ask();
            }}
            returnKeyType="send"
            style={[
              styles.input,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
                color: theme.ink,
              },
            ]}
          />
          <Pressable
            onPress={() => {
              void ask();
            }}
            style={[styles.sendBtn, { backgroundColor: theme.accent }]}
          >
            <Feather name="send" size={17} color={theme.accentInk} />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 18,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  keyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  keyBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  keyNote: {
    fontSize: 12,
    lineHeight: 17,
  },
  keyInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 13,
  },
  saveKeyBtn: {
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  chatList: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 10,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  bubble: {
    maxWidth: '90%',
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 6,
  },
  left: {
    alignSelf: 'flex-start',
    borderTopLeftRadius: 4,
  },
  right: {
    alignSelf: 'flex-end',
    borderTopRightRadius: 4,
  },
  bubbleHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 21,
  },
  composer: {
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
  quickText: {
    fontSize: 12,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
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
});
