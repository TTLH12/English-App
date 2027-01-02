import React, { useMemo, useRef, useState } from 'react';
import {
  Modal,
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
import { lookupWordFromText } from '../services/dictionary';
import { speakEnglish } from '../services/speech';
import { FONT_SERIF } from '../theme/theme';
import type { CEFRLevel, FriendEntry } from '../types';
import { Badge, PageTitle, PaperCard, PrimaryButton } from '../components/UI';

const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const SocialScreen: React.FC = () => {
  const {
    state,
    theme,
    createAccount,
    addFriend,
    removeFriend,
    sendFriendMessage,
    setDisplayName,
    openWord,
    setRoute,
  } = useApp();

  // Account creation form
  const [nameDraft, setNameDraft] = useState(
    state.displayName === 'Bạn' ? '' : state.displayName
  );
  const [nameErr, setNameErr] = useState<string | null>(null);
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);

  // Add friend form
  const [friendName, setFriendName] = useState('');
  const [friendIdInput, setFriendIdInput] = useState('');
  const [friendLevel, setFriendLevel] = useState<CEFRLevel>(state.selectedLevel);
  const [friendErr, setFriendErr] = useState<string | null>(null);
  const [friendOk, setFriendOk] = useState<string | null>(null);

  // Direct chat state
  const [activeFriend, setActiveFriend] = useState<FriendEntry | null>(null);
  const [chatDraft, setChatDraft] = useState('');
  const [showCallModal, setShowCallModal] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const threadMessages = useMemo(() => {
    if (!activeFriend) return [];
    return state.friendMessages.filter((m) => m.friendId === activeFriend.id);
  }, [activeFriend, state.friendMessages]);

  const copyId = async () => {
    const id = state.userId;
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(id);
        setCopiedMsg('Đã sao chép mã ID!');
      } else {
        setCopiedMsg(`Mã của bạn: ${id}`);
      }
    } catch {
      setCopiedMsg(`Mã của bạn: ${id}`);
    }
    setTimeout(() => setCopiedMsg(null), 2600);
  };

  // ===== GATE: REQUIRE ACCOUNT CREATION BY NAME =====
  if (!state.hasAccount || !state.userId) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: 'transparent' }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <PageTitle
          theme={theme}
          kicker="Kết nối bạn bè"
          title="Tạo tài khoản nhận ID"
          subtitle="Chỉ cần nhập tên hiển thị — VOCA sẽ cấp cho bạn 1 mã ID riêng (VOCA-XXXX) để kết bạn, nhắn tin, gọi thoại và vào phòng học chung."
        />

        <PaperCard theme={theme} style={{ gap: 12 }}>
          <View style={styles.lockIconRow}>
            <View style={[styles.iconBox, { backgroundColor: theme.accent }]}>
              <Feather name="user-plus" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>
                Tạo nhanh trong 3 giây
              </Text>
              <Text style={[styles.cardDesc, { color: theme.muted }]}>
                Không cần email, không cần mật khẩu, miễn phí 100%.
              </Text>
            </View>
          </View>

          <Text style={[styles.label, { color: theme.subtle }]}>TÊN HIỂN THỊ CỦA BẠN</Text>
          <TextInput
            value={nameDraft}
            onChangeText={(t) => {
              setNameDraft(t);
              setNameErr(null);
            }}
            placeholder="Ví dụ: Minh, Trường Ninh, Lan Anh..."
            placeholderTextColor={theme.subtle}
            style={[
              styles.input,
              { backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink },
            ]}
          />
          {nameErr ? <Text style={{ fontSize: 12, color: theme.danger }}>{nameErr}</Text> : null}

          <PrimaryButton
            theme={theme}
            label="Tạo tài khoản & Cấp mã ID"
            icon="check-circle"
            onPress={() => {
              if (!nameDraft.trim()) {
                setNameErr('Hãy nhập tên của bạn để người khác dễ nhận diện nhé.');
                return;
              }
              createAccount(nameDraft.trim());
            }}
          />
        </PaperCard>
      </ScrollView>
    );
  }

  // ===== ACTIVE 1-1 CHAT WITH A FRIEND =====
  if (activeFriend) {
    const sendMsg = () => {
      if (!chatDraft.trim()) return;
      sendFriendMessage(activeFriend.id, chatDraft.trim(), 'me');
      setChatDraft('');
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    };

    const handleWordTap = (tok: string) => {
      const found = lookupWordFromText(tok);
      if (found) openWord(found);
    };

    return (
      <View style={{ flex: 1, backgroundColor: 'transparent' }}>
        <View style={styles.chatHeaderWrap}>
          <PaperCard theme={theme} style={styles.chatHeaderCard}>
            <Pressable onPress={() => setActiveFriend(null)} hitSlop={8}>
              <Feather name="arrow-left" size={20} color={theme.ink} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>{activeFriend.name}</Text>
              <Text style={{ fontSize: 11, color: theme.subtle }}>
                {activeFriend.id} · Cấp độ {activeFriend.level}
              </Text>
            </View>
            <Pressable
              onPress={() => setShowCallModal(true)}
              style={[styles.callCircle, { backgroundColor: theme.aquaSoft }]}
              hitSlop={6}
            >
              <Feather name="phone" size={17} color={theme.aqua} />
            </Pressable>
          </PaperCard>
        </View>

        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={styles.chatList}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.chatHint, { color: theme.subtle }]}>
            Chạm vào từ tiếng Anh trong tin nhắn để tra nghĩa nhanh hoặc bấm loa để nghe.
          </Text>

          {threadMessages.map((m) => {
            const isMe = m.sender === 'me';
            const tokens = m.text.split(/(\s+)/);
            return (
              <View
                key={m.id}
                style={[
                  styles.bubble,
                  isMe ? styles.bubbleRight : styles.bubbleLeft,
                  {
                    backgroundColor: isMe ? theme.accent : theme.card,
                    borderColor: isMe ? theme.accent : theme.border,
                  },
                ]}
              >
                <View style={styles.bubbleTop}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: isMe ? '#fff' : theme.muted }}>
                    {isMe ? state.displayName : activeFriend.name}
                  </Text>
                  <Pressable
                    onPress={() => speakEnglish(m.text, { accent: state.accent })}
                    hitSlop={6}
                  >
                    <Feather name="volume-2" size={13} color={isMe ? '#fff' : theme.accent} />
                  </Pressable>
                </View>
                <Text style={{ lineHeight: 21 }}>
                  {tokens.map((tok, i) => {
                    if (/^\s+$/.test(tok)) return tok;
                    const match = lookupWordFromText(tok);
                    return (
                      <Text
                        key={i}
                        onPress={() => handleWordTap(tok)}
                        style={{
                          fontSize: 14,
                          color: isMe ? '#fff' : theme.ink,
                          textDecorationLine: match && !isMe ? 'underline' : 'none',
                          textDecorationColor: theme.accent,
                        }}
                      >
                        {tok}
                      </Text>
                    );
                  })}
                </Text>
              </View>
            );
          })}
        </ScrollView>

        <View style={[styles.composer, { backgroundColor: theme.tabBg, borderTopColor: theme.border }]}>
          <View style={styles.inputRow}>
            <TextInput
              value={chatDraft}
              onChangeText={setChatDraft}
              placeholder="Nhắn tin tiếng Anh hoặc tiếng Việt..."
              placeholderTextColor={theme.subtle}
              onSubmitEditing={sendMsg}
              returnKeyType="send"
              style={[
                styles.chatInput,
                { backgroundColor: theme.card, borderColor: theme.border, color: theme.ink },
              ]}
            />
            <Pressable onPress={sendMsg} style={[styles.sendBtn, { backgroundColor: theme.accent }]}>
              <Feather name="send" size={17} color="#fff" />
            </Pressable>
          </View>
        </View>

        {/* Voice Call Modal */}
        <Modal
          visible={showCallModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowCallModal(false)}
        >
          <View style={styles.modalOverlay}>
            <PaperCard theme={theme} style={styles.callDialog}>
              <View style={[styles.callAvatar, { backgroundColor: theme.accentSoft }]}>
                <Feather name="phone-call" size={28} color={theme.accent} />
              </View>
              <Text style={[styles.callTitle, { color: theme.ink }]}>
                Gọi thoại với {activeFriend.name}
              </Text>
              <Badge label={activeFriend.id} bg={theme.aquaSoft} color={theme.aqua} />
              <Text style={[styles.cardDesc, { color: theme.muted, textAlign: 'center' }]}>
                Khung gọi điện đã sẵn sàng! Để kết nối âm thanh trực tiếp giữa 2 điện thoại online,
                cần gắn thêm Supabase Realtime + LiveKit/Agora (WebRTC miễn phí gói cơ bản).
              </Text>
              <PrimaryButton
                theme={theme}
                label="Đóng"
                variant="soft"
                onPress={() => setShowCallModal(false)}
                style={{ width: '100%' }}
              />
            </PaperCard>
          </View>
        </Modal>
      </View>
    );
  }

  // ===== MAIN SOCIAL HUB =====
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: 'transparent' }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <PageTitle
        theme={theme}
        kicker="Tài khoản & Kết nối"
        title="Bạn bè & Nhắn tin"
        subtitle="Chia sẻ mã ID của bạn để kết bạn, trò chuyện trực tiếp hoặc gọi điện luyện nói."
      />

      {/* My Account Card */}
      <PaperCard theme={theme} style={{ gap: 10, backgroundColor: theme.accentSoft }}>
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
            <View style={[styles.iconBox, { backgroundColor: theme.accent }]}>
              <Feather name="user" size={20} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>{state.displayName}</Text>
              <Text style={{ fontSize: 12, color: theme.muted }}>
                Mã ID: <Text style={{ fontWeight: '800', color: theme.accent }}>{state.userId}</Text> · {state.selectedLevel}
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => setEditingName((v) => !v)}
            style={[styles.smallPill, { backgroundColor: theme.cardHighlight }]}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: theme.ink }}>
              {editingName ? 'Xong' : 'Đổi tên'}
            </Text>
          </Pressable>
        </View>

        {editingName ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={nameDraft}
              onChangeText={setNameDraft}
              placeholder="Tên mới..."
              placeholderTextColor={theme.subtle}
              style={[
                styles.input,
                { flex: 1, backgroundColor: theme.card, borderColor: theme.border, color: theme.ink },
              ]}
            />
            <PrimaryButton
              theme={theme}
              label="Lưu"
              onPress={() => {
                if (nameDraft.trim()) setDisplayName(nameDraft.trim());
                setEditingName(false);
              }}
            />
          </View>
        ) : null}

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <PrimaryButton
            theme={theme}
            label="Sao chép mã ID"
            icon="copy"
            onPress={() => {
              void copyId();
            }}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            theme={theme}
            label="Vào Học chung"
            icon="users"
            variant="soft"
            onPress={() => setRoute('duo')}
            style={{ flex: 1 }}
          />
        </View>
        {copiedMsg ? (
          <Text style={{ fontSize: 12, color: theme.success, fontWeight: '600', textAlign: 'center' }}>
            {copiedMsg}
          </Text>
        ) : null}
      </PaperCard>

      {/* Add Friend by ID */}
      <PaperCard theme={theme} style={{ gap: 10, marginTop: 14 }}>
        <Text style={[styles.cardTitle, { color: theme.ink }]}>Kết bạn bằng mã ID</Text>
        <Text style={[styles.cardDesc, { color: theme.muted }]}>
          Nhập tên và mã `VOCA-XXXX` của bạn bè để thêm vào danh sách kết nối.
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            value={friendName}
            onChangeText={(t) => {
              setFriendName(t);
              setFriendErr(null);
            }}
            placeholder="Tên bạn học"
            placeholderTextColor={theme.subtle}
            style={[
              styles.input,
              { flex: 1, backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink },
            ]}
          />
          <TextInput
            value={friendIdInput}
            onChangeText={(t) => {
              setFriendIdInput(t);
              setFriendErr(null);
            }}
            placeholder="VOCA-XXXX"
            placeholderTextColor={theme.subtle}
            autoCapitalize="characters"
            style={[
              styles.input,
              { flex: 1, backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink },
            ]}
          />
        </View>

        <View style={styles.chipRow}>
          {LEVELS.map((lv) => (
            <Pressable
              key={lv}
              onPress={() => setFriendLevel(lv)}
              style={[
                styles.chip,
                {
                  backgroundColor: friendLevel === lv ? theme.aquaSoft : theme.surface,
                  borderColor: friendLevel === lv ? theme.aqua : theme.border,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  color: friendLevel === lv ? theme.aqua : theme.muted,
                }}
              >
                {lv}
              </Text>
            </Pressable>
          ))}
        </View>

        {friendErr ? <Text style={{ fontSize: 12, color: theme.danger }}>{friendErr}</Text> : null}
        {friendOk ? <Text style={{ fontSize: 12, color: theme.success }}>{friendOk}</Text> : null}

        <PrimaryButton
          theme={theme}
          label="Thêm bạn bè"
          icon="user-plus"
          variant="soft"
          onPress={() => {
            const res = addFriend(friendIdInput, friendName, friendLevel);
            if (!res.ok) {
              setFriendErr(res.error ?? 'Chưa thêm được.');
              setFriendOk(null);
            } else {
              setFriendOk(`Đã kết bạn với ${friendName.trim()} (${friendIdInput.trim().toUpperCase()})!`);
              setFriendName('');
              setFriendIdInput('');
            }
          }}
        />
      </PaperCard>

      {/* Friends List */}
      <Text style={[styles.sectionKicker, { color: theme.subtle }]}>
        DANH SÁCH BẠN BÈ ({state.friends.length})
      </Text>

      {state.friends.length === 0 ? (
        <PaperCard theme={theme}>
          <Text style={[styles.cardDesc, { color: theme.muted }]}>
            Chưa có bạn bè nào. Hãy gửi mã <Text style={{ fontWeight: '700', color: theme.accent }}>{state.userId}</Text> cho bạn bè hoặc nhập mã của họ ở trên để bắt đầu trò chuyện & gọi điện.
          </Text>
        </PaperCard>
      ) : (
        <View style={{ gap: 10 }}>
          {state.friends.map((f) => (
            <PaperCard key={f.id} theme={theme} style={styles.friendRow}>
              <View style={[styles.avatar, { backgroundColor: theme.aquaSoft }]}>
                <Text style={{ fontWeight: '800', color: theme.aqua }}>
                  {f.name.slice(0, 1).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardTitle, { color: theme.ink }]}>{f.name}</Text>
                <Text style={{ fontSize: 12, color: theme.subtle }}>
                  {f.id} · Cấp độ {f.level}
                </Text>
              </View>
              <Pressable
                onPress={() => setActiveFriend(f)}
                style={[styles.actionIcon, { backgroundColor: theme.accentSoft }]}
                hitSlop={6}
              >
                <Feather name="message-circle" size={16} color={theme.accent} />
              </Pressable>
              <Pressable
                onPress={() => {
                  setActiveFriend(f);
                  setShowCallModal(true);
                }}
                style={[styles.actionIcon, { backgroundColor: theme.aquaSoft }]}
                hitSlop={6}
              >
                <Feather name="phone" size={16} color={theme.aqua} />
              </Pressable>
              <Pressable onPress={() => removeFriend(f.id)} hitSlop={8}>
                <Feather name="x" size={16} color={theme.subtle} />
              </Pressable>
            </PaperCard>
          ))}
        </View>
      )}

      <Text style={[styles.note, { color: theme.subtle }]}>
        Hiện danh sách bạn bè & tin nhắn được lưu cục bộ trên máy. Gắn thêm Supabase Realtime là 2 máy tự tìm mã ID, nhắn tin & đồng bộ trực tuyến.
      </Text>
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
  lockIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardDesc: {
    fontSize: 13,
    lineHeight: 19,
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
    gap: 6,
  },
  chip: {
    borderWidth: 1.2,
    borderRadius: 99,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  sectionKicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginTop: 18,
    marginBottom: 8,
  },
  friendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatHeaderWrap: {
    paddingHorizontal: 16,
    paddingTop: 14,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  chatHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  callCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatList: {
    padding: 18,
    gap: 10,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  chatHint: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 6,
  },
  bubble: {
    maxWidth: '86%',
    borderWidth: 1.2,
    borderRadius: 18,
    padding: 12,
    gap: 4,
  },
  bubbleLeft: {
    alignSelf: 'flex-start',
    borderTopLeftRadius: 5,
  },
  bubbleRight: {
    alignSelf: 'flex-end',
    borderTopRightRadius: 5,
  },
  bubbleTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  composer: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  chatInput: {
    flex: 1,
    borderWidth: 1.2,
    borderRadius: 99,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 14,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 16, 32, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  callDialog: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    gap: 12,
    padding: 24,
  },
  callAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callTitle: {
    fontFamily: FONT_SERIF,
    fontSize: 21,
    fontWeight: '700',
    textAlign: 'center',
  },
  note: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 18,
  },
});
