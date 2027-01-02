import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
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
import {
  createCallSignal,
  fetchCallById,
  fetchDirectMessages,
  fetchIncomingCall,
  fetchSocialOverview,
  isDisplayNameTaken,
  removeFriendship,
  respondFriendRequest,
  sendDirectMessage,
  sendFriendRequest,
  updateCallStatus,
  upsertSocialProfile,
  type CallSignalRow,
  type DirectMessageRow,
  type SocialOverview,
  type SocialProfile,
} from '../services/socialApi';
import { FONT_SERIF } from '../theme/theme';
import { Badge, PageTitle, PaperCard, PrimaryButton } from '../components/UI';

const EMPTY_OVERVIEW: SocialOverview = { incoming: [], outgoing: [], friends: [] };

export const SocialScreen: React.FC = () => {
  const { state, theme, createAccount, setDisplayName, openWord, setRoute } = useApp();

  // Account creation form
  const [nameDraft, setNameDraft] = useState(
    state.displayName === 'Bạn' ? '' : state.displayName
  );
  const [nameErr, setNameErr] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);

  // Online social state
  const [overview, setOverview] = useState<SocialOverview>(EMPTY_OVERVIEW);
  const [syncing, setSyncing] = useState(false);
  const [netErr, setNetErr] = useState<string | null>(null);

  // Add friend request by ID
  const [friendIdInput, setFriendIdInput] = useState('');
  const [sendingReq, setSendingReq] = useState(false);
  const [friendErr, setFriendErr] = useState<string | null>(null);
  const [friendOk, setFriendOk] = useState<string | null>(null);

  // Live 1-1 chat state
  const [activeFriend, setActiveFriend] = useState<SocialProfile | null>(null);
  const [messages, setMessages] = useState<DirectMessageRow[]>([]);
  const [chatDraft, setChatDraft] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [outgoingCall, setOutgoingCall] = useState<CallSignalRow | null>(null);
  const [incomingCall, setIncomingCall] = useState<CallSignalRow | null>(null);
  const [callStatusNote, setCallStatusNote] = useState<string | null>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const openCallRoom = useCallback((roomName: string, provider: 'vdo' | 'ffmuc' = 'vdo') => {
    const safeRoom = roomName.replace(/[^a-zA-Z0-9_-]/g, '');
    const url =
      provider === 'vdo'
        ? `https://vdo.ninja/?room=${safeRoom}&audioonly&cleanoutput`
        : `https://meet.ffmuc.net/${safeRoom}`;
    void Linking.openURL(url);
  }, []);

  const startLiveCall = useCallback(
    async (friend: SocialProfile) => {
      setCallStatusNote('Đang đổ chuông trên máy bạn kia...');
      try {
        const signal = await createCallSignal(
          state.userId,
          friend.user_id,
          state.displayName
        );
        setOutgoingCall(signal);
      } catch {
        setCallStatusNote('Chưa tạo được cuộc gọi. Kiểm tra mạng nhé.');
      }
    },
    [state.userId, state.displayName]
  );

  // Poll incoming calls & outgoing call status
  useEffect(() => {
    if (!state.hasAccount || !state.userId) return;
    const t = setInterval(() => {
      if (outgoingCall && outgoingCall.status === 'ringing') {
        void fetchCallById(outgoingCall.id).then((row) => {
          if (!row) return;
          setOutgoingCall(row);
          if (row.status === 'accepted') {
            setCallStatusNote('Bạn đã nghe máy! Đang mở phòng thoại...');
            openCallRoom(row.room_name);
          } else if (row.status === 'declined') {
            setCallStatusNote('Bạn ấy đã từ chối cuộc gọi.');
          }
        });
      } else {
        void fetchIncomingCall(state.userId).then((row) => {
          setIncomingCall(row);
        });
      }
    }, 2500);
    return () => clearInterval(t);
  }, [state.hasAccount, state.userId, outgoingCall, openCallRoom]);

  const refreshOverview = useCallback(async () => {
    if (!state.hasAccount || !state.userId) return;
    try {
      setNetErr(null);
      const data = await fetchSocialOverview(state.userId);
      setOverview(data);
    } catch {
      setNetErr('Đang ngoại tuyến hoặc chưa kết nối được máy chủ Supabase.');
    }
  }, [state.hasAccount, state.userId]);

  const refreshThread = useCallback(async () => {
    if (!state.hasAccount || !state.userId || !activeFriend) return;
    try {
      const rows = await fetchDirectMessages(state.userId, activeFriend.user_id);
      setMessages(rows);
    } catch {
      // Keep current thread silently on temporary network drop
    }
  }, [state.hasAccount, state.userId, activeFriend]);

  // Ensure local account profile is registered online on Supabase
  useEffect(() => {
    if (!state.hasAccount || !state.userId) return;
    setSyncing(true);
    upsertSocialProfile(state.userId, state.displayName, state.selectedLevel)
      .then(() => refreshOverview())
      .catch(() => setNetErr('Không đồng bộ được hồ sơ lên máy chủ.'))
      .finally(() => setSyncing(false));
  }, [state.hasAccount, state.userId, state.displayName, state.selectedLevel, refreshOverview]);

  // Live polling every 3.5s for incoming friend requests & messages
  useEffect(() => {
    if (!state.hasAccount || !state.userId) return;
    const timer = setInterval(() => {
      if (activeFriend) {
        void refreshThread();
      } else {
        void refreshOverview();
      }
    }, 3500);
    return () => clearInterval(timer);
  }, [state.hasAccount, state.userId, activeFriend, refreshOverview, refreshThread]);

  // Load messages immediately when opening a chat
  useEffect(() => {
    if (activeFriend) {
      setMessages([]);
      void refreshThread();
    }
  }, [activeFriend, refreshThread]);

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
          kicker="Kết nối bạn bè Online"
          title="Tạo tài khoản nhận ID"
          subtitle="Chỉ cần nhập tên — hệ thống tự cấp 1 mã VOCA-XXXX duy nhất trên máy chủ để 2 máy gửi lời mời kết bạn và nhắn tin trực tiếp."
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
                Không cần email, không cần mật khẩu, lưu trực tuyến qua Supabase.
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
            label={creating ? 'Đang kiểm tra tên...' : 'Tạo tài khoản & Cấp mã ID'}
            icon="check-circle"
            onPress={() => {
              const clean = nameDraft.trim();
              if (!clean) {
                setNameErr('Hãy nhập tên của bạn để người khác dễ nhận diện nhé.');
                return;
              }
              setNameErr(null);
              setCreating(true);
              void (async () => {
                try {
                  const taken = await isDisplayNameTaken(clean);
                  if (taken) {
                    setNameErr(`Tên "${clean}" đã có người dùng. Hãy chọn một tên khác nhé!`);
                    return;
                  }
                  const newId = createAccount(clean);
                  const res = await upsertSocialProfile(newId, clean, state.selectedLevel);
                  if (!res.ok) {
                    setNameErr(res.error ?? 'Tên này đã được sử dụng.');
                  }
                } catch {
                  // Allow offline account creation if no network
                  createAccount(clean);
                } finally {
                  setCreating(false);
                }
              })();
            }}
          />
        </PaperCard>
      </ScrollView>
    );
  }

  // ===== ACTIVE LIVE 1-1 CHAT =====
  if (activeFriend) {
    const handleSendMsg = async () => {
      const text = chatDraft.trim();
      if (!text || sendingMsg) return;
      setSendingMsg(true);
      setChatDraft('');
      try {
        await sendDirectMessage(state.userId, activeFriend.user_id, text);
        await refreshThread();
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
      } catch {
        setChatDraft(text);
        setNetErr('Chưa gửi được tin nhắn — kiểm tra kết nối mạng.');
      } finally {
        setSendingMsg(false);
      }
    };

    const handleWordTap = (tok: string) => {
      const found = lookupWordFromText(tok);
      if (found) openWord(found);
    };

    return (
      <View style={{ flex: 1, backgroundColor: 'transparent' }}>
        <View style={styles.chatHeaderWrap}>
          <PaperCard theme={theme} style={styles.chatHeaderCard}>
            <Pressable
              onPress={() => {
                setActiveFriend(null);
                void refreshOverview();
              }}
              hitSlop={8}
            >
              <Feather name="arrow-left" size={20} color={theme.ink} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>
                {activeFriend.display_name}
              </Text>
              <Text style={{ fontSize: 11, color: theme.subtle }}>
                {activeFriend.user_id} · Cấp độ {activeFriend.level} · Đang đồng bộ trực tiếp
              </Text>
            </View>
            <Pressable
              onPress={() => {
                void startLiveCall(activeFriend);
              }}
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
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
          <Text style={[styles.chatHint, { color: theme.subtle }]}>
            Chạm vào từ tiếng Anh trong tin nhắn bạn gửi để tra nghĩa nhanh hoặc bấm loa để nghe.
          </Text>

          {messages.length === 0 ? (
            <PaperCard theme={theme} style={{ alignItems: 'center', marginTop: 12 }}>
              <Text style={{ fontSize: 13, color: theme.muted, textAlign: 'center' }}>
                Chưa có tin nhắn nào. Hãy gửi lời chào đầu tiên bằng tiếng Anh nhé!
              </Text>
            </PaperCard>
          ) : null}

          {messages.map((m) => {
            const isMe = m.sender_id === state.userId;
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
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: isMe ? '#fff' : theme.muted,
                    }}
                  >
                    {isMe ? state.displayName : activeFriend.display_name}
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

        <View
          style={[
            styles.composer,
            { backgroundColor: theme.tabBg, borderTopColor: theme.border },
          ]}
        >
          <View style={styles.inputRow}>
            <TextInput
              value={chatDraft}
              onChangeText={setChatDraft}
              placeholder="Nhắn tin tiếng Anh hoặc tiếng Việt..."
              placeholderTextColor={theme.subtle}
              onSubmitEditing={() => {
                void handleSendMsg();
              }}
              returnKeyType="send"
              style={[
                styles.chatInput,
                { backgroundColor: theme.card, borderColor: theme.border, color: theme.ink },
              ]}
            />
            <Pressable
              onPress={() => {
                void handleSendMsg();
              }}
              style={[styles.sendBtn, { backgroundColor: theme.accent }]}
            >
              {sendingMsg ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Feather name="send" size={17} color="#fff" />
              )}
            </Pressable>
          </View>
        </View>

        {/* Outgoing / Active Call Modal */}
        <Modal
          visible={!!outgoingCall}
          transparent
          animationType="fade"
          onRequestClose={() => {
            if (outgoingCall) void updateCallStatus(outgoingCall.id, 'ended');
            setOutgoingCall(null);
          }}
        >
          <View style={styles.modalOverlay}>
            <PaperCard theme={theme} style={styles.callDialog}>
              <View style={[styles.callAvatar, { backgroundColor: theme.accentSoft }]}>
                <Feather name="phone-call" size={28} color={theme.accent} />
              </View>
              <Text style={[styles.callTitle, { color: theme.ink }]}>
                Gọi thoại với {activeFriend.display_name}
              </Text>
              <Badge label={activeFriend.user_id} bg={theme.aquaSoft} color={theme.aqua} />
              <Text style={[styles.cardDesc, { color: theme.muted, textAlign: 'center' }]}>
                {callStatusNote ?? 'Đang kết nối...'}
              </Text>
              {outgoingCall ? (
                <>
                  <PrimaryButton
                    theme={theme}
                    label="Mở phòng thoại ngay"
                    icon="mic"
                    variant="soft"
                    onPress={() => openCallRoom(outgoingCall.room_name, 'vdo')}
                    style={{ width: '100%' }}
                  />
                  <PrimaryButton
                    theme={theme}
                    label="Phòng dự phòng (Video/Audio)"
                    icon="video"
                    variant="outline"
                    onPress={() => openCallRoom(outgoingCall.room_name, 'ffmuc')}
                    style={{ width: '100%' }}
                  />
                </>
              ) : null}
              <PrimaryButton
                theme={theme}
                label="Kết thúc cuộc gọi"
                variant="outline"
                onPress={() => {
                  if (outgoingCall) void updateCallStatus(outgoingCall.id, 'ended');
                  setOutgoingCall(null);
                  setCallStatusNote(null);
                }}
                style={{ width: '100%' }}
              />
            </PaperCard>
          </View>
        </Modal>
      </View>
    );
  }

  // ===== MAIN ONLINE SOCIAL HUB =====
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: 'transparent' }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <PageTitle
        theme={theme}
        kicker="Đồng bộ trực tuyến · Supabase"
        title="Bạn bè & Nhắn tin"
        subtitle="Nhập ID của bạn kia để gửi lời mời kết bạn. Khi người kia bấm Đồng ý, hai bạn nhắn tin trực tiếp ngay!"
        right={
          <Pressable
            onPress={() => {
              void refreshOverview();
            }}
            style={[styles.refreshBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            {syncing ? (
              <ActivityIndicator size="small" color={theme.accent} />
            ) : (
              <Feather name="refresh-cw" size={15} color={theme.accent} />
            )}
          </Pressable>
        }
      />

      {netErr ? (
        <PaperCard theme={theme} style={{ backgroundColor: theme.warnSoft, marginBottom: 12 }}>
          <Text style={{ fontSize: 12, color: theme.warn }}>{netErr}</Text>
        </PaperCard>
      ) : null}

      {/* Incoming Call Modal */}
      <Modal
        visible={!!incomingCall}
        transparent
        animationType="fade"
        onRequestClose={() => setIncomingCall(null)}
      >
        <View style={styles.modalOverlay}>
          <PaperCard theme={theme} style={styles.callDialog}>
            <View style={[styles.callAvatar, { backgroundColor: theme.aquaSoft }]}>
              <Feather name="phone-incoming" size={28} color={theme.aqua} />
            </View>
            <Text style={[styles.callTitle, { color: theme.ink }]}>
              {incomingCall?.caller_name} đang gọi cho bạn!
            </Text>
            <Badge
              label={incomingCall?.caller_id ?? ''}
              bg={theme.accentSoft}
              color={theme.accent}
            />
            <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
              <PrimaryButton
                theme={theme}
                label="Nghe máy"
                icon="phone"
                onPress={() => {
                  if (!incomingCall) return;
                  const room = incomingCall.room_name;
                  void updateCallStatus(incomingCall.id, 'accepted');
                  setIncomingCall(null);
                  openCallRoom(room);
                }}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                theme={theme}
                label="Từ chối"
                variant="outline"
                onPress={() => {
                  if (!incomingCall) return;
                  void updateCallStatus(incomingCall.id, 'declined');
                  setIncomingCall(null);
                }}
                style={{ flex: 0.85 }}
              />
            </View>
          </PaperCard>
        </View>
      </Modal>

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
                Mã ID:{' '}
                <Text style={{ fontWeight: '800', color: theme.accent }}>{state.userId}</Text> ·{' '}
                {state.selectedLevel}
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
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={nameDraft}
                onChangeText={(t) => {
                  setNameDraft(t);
                  setNameErr(null);
                }}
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
                  const clean = nameDraft.trim();
                  if (!clean) {
                    setNameErr('Tên không được để trống.');
                    return;
                  }
                  setNameErr(null);
                  void (async () => {
                    try {
                      const taken = await isDisplayNameTaken(clean, state.userId);
                      if (taken) {
                        setNameErr(`Tên "${clean}" đã có người dùng. Hãy chọn tên khác!`);
                        return;
                      }
                      const res = await upsertSocialProfile(state.userId, clean, state.selectedLevel);
                      if (!res.ok) {
                        setNameErr(res.error ?? 'Tên này đã được dùng.');
                        return;
                      }
                      setDisplayName(clean);
                      setEditingName(false);
                    } catch {
                      setNameErr('Không kiểm tra được tên. Hãy thử lại khi có mạng.');
                    }
                  })();
                }}
              />
            </View>
            {nameErr ? <Text style={{ fontSize: 12, color: theme.danger }}>{nameErr}</Text> : null}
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
          <Text
            style={{ fontSize: 12, color: theme.success, fontWeight: '600', textAlign: 'center' }}
          >
            {copiedMsg}
          </Text>
        ) : null}
      </PaperCard>

      {/* Send Friend Request by ID */}
      <PaperCard theme={theme} style={{ gap: 10, marginTop: 14 }}>
        <Text style={[styles.cardTitle, { color: theme.ink }]}>Gửi lời mời kết bạn</Text>
        <Text style={[styles.cardDesc, { color: theme.muted }]}>
          Chỉ cần nhập đúng mã <Text style={{ fontWeight: '700' }}>VOCA-XXXX</Text> của bạn kia.
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            value={friendIdInput}
            onChangeText={(t) => {
              setFriendIdInput(t);
              setFriendErr(null);
              setFriendOk(null);
            }}
            placeholder="Ví dụ: VOCA-8H2Q"
            placeholderTextColor={theme.subtle}
            autoCapitalize="characters"
            style={[
              styles.input,
              { flex: 1, backgroundColor: theme.surface, borderColor: theme.border, color: theme.ink },
            ]}
          />
          <PrimaryButton
            theme={theme}
            label={sendingReq ? 'Đang gửi...' : 'Gửi lời mời'}
            icon="send"
            variant="soft"
            onPress={() => {
              if (sendingReq) return;
              setSendingReq(true);
              setFriendErr(null);
              setFriendOk(null);
              sendFriendRequest(state.userId, friendIdInput)
                .then((res) => {
                  if (!res.ok) {
                    setFriendErr(res.error ?? 'Chưa gửi được lời mời.');
                  } else {
                    setFriendOk(
                      `Đã gửi lời mời kết bạn tới ${res.targetName ?? friendIdInput}! Đang chờ bạn ấy đồng ý.`
                    );
                    setFriendIdInput('');
                    void refreshOverview();
                  }
                })
                .catch(() => setFriendErr('Lỗi kết nối mạng. Hãy thử lại.'))
                .finally(() => setSendingReq(false));
            }}
          />
        </View>
        {friendErr ? <Text style={{ fontSize: 12, color: theme.danger }}>{friendErr}</Text> : null}
        {friendOk ? <Text style={{ fontSize: 12, color: theme.success }}>{friendOk}</Text> : null}
      </PaperCard>

      {/* Incoming Friend Requests */}
      {overview.incoming.length > 0 ? (
        <>
          <Text style={[styles.sectionKicker, { color: theme.accent }]}>
            LỜI MỜI ĐẾN ({overview.incoming.length})
          </Text>
          <View style={{ gap: 10 }}>
            {overview.incoming.map(({ request, profile }) => (
              <PaperCard
                key={request.id}
                theme={theme}
                style={[styles.friendRow, { backgroundColor: theme.aquaSoft }]}
              >
                <View style={[styles.avatar, { backgroundColor: theme.aqua }]}>
                  <Text style={{ fontWeight: '800', color: '#fff' }}>
                    {profile.display_name.slice(0, 1).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: theme.ink }]}>
                    {profile.display_name}
                  </Text>
                  <Text style={{ fontSize: 12, color: theme.muted }}>
                    {profile.user_id} · Cấp độ {profile.level}
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    void respondFriendRequest(request.id, 'accepted').then(refreshOverview);
                  }}
                  style={[styles.reqActionBtn, { backgroundColor: theme.success }]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#fff' }}>Đồng ý</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    void respondFriendRequest(request.id, 'rejected').then(refreshOverview);
                  }}
                  style={[styles.reqActionBtn, { backgroundColor: theme.dangerSoft }]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: theme.danger }}>
                    Từ chối
                  </Text>
                </Pressable>
              </PaperCard>
            ))}
          </View>
        </>
      ) : null}

      {/* Outgoing Pending Requests */}
      {overview.outgoing.length > 0 ? (
        <>
          <Text style={[styles.sectionKicker, { color: theme.subtle }]}>
            ĐANG CHỜ PHẢN HỒI ({overview.outgoing.length})
          </Text>
          <View style={{ gap: 8 }}>
            {overview.outgoing.map(({ request, profile }) => (
              <PaperCard key={request.id} theme={theme} style={styles.friendRow}>
                <View style={[styles.avatar, { backgroundColor: theme.surfaceStrong }]}>
                  <Text style={{ fontWeight: '800', color: theme.muted }}>
                    {profile.display_name.slice(0, 1).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: theme.ink }]}>
                    {profile.display_name}
                  </Text>
                  <Text style={{ fontSize: 12, color: theme.subtle }}>
                    {profile.user_id} · Chờ đồng ý
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    void removeFriendship(request.id).then(refreshOverview);
                  }}
                  hitSlop={8}
                >
                  <Text style={{ fontSize: 12, fontWeight: '600', color: theme.muted }}>Hủy</Text>
                </Pressable>
              </PaperCard>
            ))}
          </View>
        </>
      ) : null}

      {/* Accepted Friends List */}
      <Text style={[styles.sectionKicker, { color: theme.subtle }]}>
        BẠN BÈ ĐÃ KẾT NỐI ({overview.friends.length})
      </Text>

      {overview.friends.length === 0 ? (
        <PaperCard theme={theme}>
          <Text style={[styles.cardDesc, { color: theme.muted }]}>
            Chưa có bạn bè nào. Hãy gửi mã{' '}
            <Text style={{ fontWeight: '700', color: theme.accent }}>{state.userId}</Text> cho bạn
            của bạn, hoặc nhập mã của họ ở trên để gửi lời mời!
          </Text>
        </PaperCard>
      ) : (
        <View style={{ gap: 10 }}>
          {overview.friends.map(({ requestId, profile }) => (
            <PaperCard key={requestId} theme={theme} style={styles.friendRow}>
              <View style={[styles.avatar, { backgroundColor: theme.aquaSoft }]}>
                <Text style={{ fontWeight: '800', color: theme.aqua }}>
                  {profile.display_name.slice(0, 1).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardTitle, { color: theme.ink }]}>
                  {profile.display_name}
                </Text>
                <Text style={{ fontSize: 12, color: theme.subtle }}>
                  {profile.user_id} · Cấp độ {profile.level}
                </Text>
              </View>
              <Pressable
                onPress={() => setActiveFriend(profile)}
                style={[styles.actionIcon, { backgroundColor: theme.accentSoft }]}
                hitSlop={6}
              >
                <Feather name="message-circle" size={16} color={theme.accent} />
              </Pressable>
              <Pressable
                onPress={() => {
                  setActiveFriend(profile);
                  void startLiveCall(profile);
                }}
                style={[styles.actionIcon, { backgroundColor: theme.aquaSoft }]}
                hitSlop={6}
              >
                <Feather name="phone" size={16} color={theme.aqua} />
              </Pressable>
              <Pressable
                onPress={() => {
                  void removeFriendship(requestId).then(refreshOverview);
                }}
                hitSlop={8}
              >
                <Feather name="x" size={16} color={theme.subtle} />
              </Pressable>
            </PaperCard>
          ))}
        </View>
      )}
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
  refreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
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
  reqActionBtn: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 99,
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
});
