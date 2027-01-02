import type { CEFRLevel } from '../types';

// Public Supabase project URL & publishable/anon key (safe for client-side use; NOT service_role).
const SUPABASE_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://bixezqnjertihytmafia.supabase.co';
const SUPABASE_ANON_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJpeGV6cW5qZXJ0aWh5dG1hZmlhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg4NTI2NTcsImV4cCI6MjExNDQyODY1N30.BhJK9s63Cr9AGus_y6Rrs6a0N56Ze3WlZ2QgLyMO3Wo';

export interface SocialProfile {
  user_id: string;
  display_name: string;
  level: CEFRLevel;
  updated_at?: string;
}

export interface FriendRequestRow {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
}

export interface SocialOverview {
  incoming: Array<{ request: FriendRequestRow; profile: SocialProfile }>;
  outgoing: Array<{ request: FriendRequestRow; profile: SocialProfile }>;
  friends: Array<{ requestId: string; profile: SocialProfile }>;
}

export interface DirectMessageRow {
  id: string;
  sender_id: string;
  receiver_id: string;
  text: string;
  created_at: string;
}

function headers(extra: Record<string, string> = {}): Record<string, string> {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    ...init,
    headers: {
      ...headers(),
      ...(init.headers as Record<string, string> | undefined),
    },
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${errText || res.statusText}`);
  }

  if (res.status === 204) return undefined as unknown as T;
  const text = await res.text();
  if (!text) return undefined as unknown as T;
  return JSON.parse(text) as T;
}

export async function isDisplayNameTaken(
  displayName: string,
  excludeUserId?: string
): Promise<boolean> {
  const clean = displayName.trim();
  if (!clean) return false;
  const rows = await apiFetch<SocialProfile[]>(
    `/social_profiles?display_name=ilike.${encodeURIComponent(clean)}&select=user_id,display_name&limit=5`
  );
  const excl = excludeUserId?.trim().toUpperCase();
  return rows.some(
    (r) =>
      r.display_name.trim().toLowerCase() === clean.toLowerCase() &&
      (!excl || r.user_id !== excl)
  );
}

export async function upsertSocialProfile(
  userId: string,
  displayName: string,
  level: CEFRLevel
): Promise<{ ok: boolean; error?: string }> {
  const cleanId = userId.trim().toUpperCase();
  const cleanName = displayName.trim().slice(0, 40) || 'Bạn';

  const res = await fetch(`${SUPABASE_URL}/rest/v1/social_profiles?on_conflict=user_id`, {
    method: 'POST',
    headers: {
      ...headers(),
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify({
      user_id: cleanId,
      display_name: cleanName,
      level,
      updated_at: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    if (res.status === 409 || errText.includes('23505') || errText.includes('unique_name')) {
      return {
        ok: false,
        error: `Tên "${cleanName}" đã có người dùng. Hãy chọn một tên khác nhé!`,
      };
    }
    throw new Error(`HTTP ${res.status}: ${errText || res.statusText}`);
  }
  return { ok: true };
}

export async function lookupSocialProfile(userId: string): Promise<SocialProfile | null> {
  const cleanId = userId.trim().toUpperCase();
  const rows = await apiFetch<SocialProfile[]>(
    `/social_profiles?user_id=eq.${encodeURIComponent(cleanId)}&select=user_id,display_name,level&limit=1`
  );
  return rows[0] ?? null;
}

export async function sendFriendRequest(
  senderId: string,
  rawReceiverId: string
): Promise<{ ok: boolean; error?: string; targetName?: string }> {
  const me = senderId.trim().toUpperCase();
  const target = rawReceiverId.trim().toUpperCase();

  if (!/^VOCA-[A-Z0-9]{4}$/.test(target)) {
    return { ok: false, error: 'Mã ID phải có dạng VOCA-XXXX (ví dụ: VOCA-8H2Q).' };
  }
  if (me === target) {
    return { ok: false, error: 'Bạn không thể gửi lời mời cho chính mình.' };
  }

  // Ensure target profile actually exists online
  const profile = await lookupSocialProfile(target);
  if (!profile) {
    return {
      ok: false,
      error: `Chưa tìm thấy mã ${target} trên hệ thống. Hãy chắc chắn bạn kia đã tạo tài khoản khi có mạng.`,
    };
  }

  // Check existing relationship in either direction
  const existing = await apiFetch<FriendRequestRow[]>(
    `/friend_requests?or=(and(sender_id.eq.${me},receiver_id.eq.${target}),and(sender_id.eq.${target},receiver_id.eq.${me}))&limit=1`
  );

  if (existing[0]) {
    const row = existing[0];
    if (row.status === 'accepted') {
      return { ok: false, error: `Bạn và ${profile.display_name} đã là bạn bè rồi!` };
    }
    if (row.status === 'pending') {
      if (row.sender_id === me) {
        return { ok: false, error: `Bạn đã gửi lời mời cho ${profile.display_name} rồi, hãy chờ bạn ấy đồng ý.` };
      }
      return {
        ok: false,
        error: `${profile.display_name} đã gửi lời mời cho bạn! Hãy xem mục "Lời mời đến" bên dưới và bấm Đồng ý.`,
      };
    }
    // Previously rejected -> allow resending
    await apiFetch(`/friend_requests?id=eq.${row.id}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        sender_id: me,
        receiver_id: target,
        status: 'pending',
        updated_at: new Date().toISOString(),
      }),
    });
    return { ok: true, targetName: profile.display_name };
  }

  await apiFetch('/friend_requests', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      sender_id: me,
      receiver_id: target,
      status: 'pending',
    }),
  });

  return { ok: true, targetName: profile.display_name };
}

export async function fetchSocialOverview(userId: string): Promise<SocialOverview> {
  const me = userId.trim().toUpperCase();
  const rows = await apiFetch<FriendRequestRow[]>(
    `/friend_requests?or=(sender_id.eq.${me},receiver_id.eq.${me})&order=created_at.desc`
  );

  const otherIds = Array.from(
    new Set(rows.map((r) => (r.sender_id === me ? r.receiver_id : r.sender_id)))
  );

  const profileMap = new Map<string, SocialProfile>();
  if (otherIds.length > 0) {
    const idList = otherIds.map((id) => `"${id}"`).join(',');
    const profiles = await apiFetch<SocialProfile[]>(
      `/social_profiles?user_id=in.(${encodeURIComponent(idList)})&select=user_id,display_name,level`
    );
    for (const p of profiles) profileMap.set(p.user_id, p);
  }

  const incoming: SocialOverview['incoming'] = [];
  const outgoing: SocialOverview['outgoing'] = [];
  const friends: SocialOverview['friends'] = [];

  for (const r of rows) {
    const otherId = r.sender_id === me ? r.receiver_id : r.sender_id;
    const profile: SocialProfile = profileMap.get(otherId) ?? {
      user_id: otherId,
      display_name: otherId,
      level: 'B1',
    };

    if (r.status === 'accepted') {
      friends.push({ requestId: r.id, profile });
    } else if (r.status === 'pending') {
      if (r.receiver_id === me) incoming.push({ request: r, profile });
      else outgoing.push({ request: r, profile });
    }
  }

  return { incoming, outgoing, friends };
}

export async function respondFriendRequest(
  requestId: string,
  status: 'accepted' | 'rejected'
): Promise<void> {
  await apiFetch(`/friend_requests?id=eq.${requestId}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ status, updated_at: new Date().toISOString() }),
  });
}

export async function removeFriendship(requestId: string): Promise<void> {
  await apiFetch(`/friend_requests?id=eq.${requestId}`, {
    method: 'DELETE',
  });
}

export async function fetchDirectMessages(
  userA: string,
  userB: string
): Promise<DirectMessageRow[]> {
  const a = userA.trim().toUpperCase();
  const b = userB.trim().toUpperCase();
  return apiFetch<DirectMessageRow[]>(
    `/direct_messages?or=(and(sender_id.eq.${a},receiver_id.eq.${b}),and(sender_id.eq.${b},receiver_id.eq.${a}))&order=created_at.asc&limit=100`
  );
}

export async function sendDirectMessage(
  senderId: string,
  receiverId: string,
  text: string
): Promise<DirectMessageRow[]> {
  return apiFetch<DirectMessageRow[]>('/direct_messages', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      sender_id: senderId.trim().toUpperCase(),
      receiver_id: receiverId.trim().toUpperCase(),
      text: text.trim().slice(0, 1000),
    }),
  });
}

// ===== LIVE VOICE CALL SIGNALING =====
export interface CallSignalRow {
  id: string;
  caller_id: string;
  callee_id: string;
  caller_name: string;
  room_name: string;
  status: 'ringing' | 'accepted' | 'declined' | 'ended';
  created_at: string;
}

export async function createCallSignal(
  callerId: string,
  calleeId: string,
  callerName: string
): Promise<CallSignalRow> {
  const roomName = `voca-call-${callerId.replace(/[^A-Z0-9]/g, '')}-${calleeId.replace(
    /[^A-Z0-9]/g,
    ''
  )}-${Math.floor(1000 + Math.random() * 8999)}`.toLowerCase();

  const rows = await apiFetch<CallSignalRow[]>('/call_signals', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      caller_id: callerId.trim().toUpperCase(),
      callee_id: calleeId.trim().toUpperCase(),
      caller_name: callerName.trim() || callerId,
      room_name: roomName,
      status: 'ringing',
    }),
  });
  return rows[0];
}

export async function fetchIncomingCall(myId: string): Promise<CallSignalRow | null> {
  const me = myId.trim().toUpperCase();
  const cutoff = new Date(Date.now() - 2 * 60 * 1000).toISOString();
  const rows = await apiFetch<CallSignalRow[]>(
    `/call_signals?callee_id=eq.${encodeURIComponent(
      me
    )}&status=eq.ringing&created_at=gte.${encodeURIComponent(
      cutoff
    )}&order=created_at.desc&limit=1`
  );
  return rows[0] ?? null;
}

export async function fetchCallById(callId: string): Promise<CallSignalRow | null> {
  const rows = await apiFetch<CallSignalRow[]>(
    `/call_signals?id=eq.${encodeURIComponent(callId)}&limit=1`
  );
  return rows[0] ?? null;
}

export async function updateCallStatus(
  callId: string,
  status: CallSignalRow['status']
): Promise<void> {
  await apiFetch(`/call_signals?id=eq.${encodeURIComponent(callId)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ status, updated_at: new Date().toISOString() }),
  });
}

// ===== REMOTE APP CONTROL CONFIG (managed by VOCA Admin app) =====
export interface AppConfigRow {
  id: number;
  maintenance_mode: boolean;
  maintenance_message: string;
  allow_new_accounts: boolean;
  allow_calls: boolean;
  allow_rooms: boolean;
  announcement_banner: string;
  banned_user_ids: string[];
  updated_at?: string;
}

export async function fetchAppConfig(): Promise<AppConfigRow | null> {
  try {
    const rows = await apiFetch<AppConfigRow[]>('/app_config?id=eq.1&limit=1');
    return rows[0] ?? null;
  } catch {
    return null;
  }
}

// ===== CLOUD PROGRESS SYNC =====
export async function saveCloudProgress(
  userId: string,
  progressJson: Record<string, unknown>
): Promise<void> {
  const cleanId = userId.trim().toUpperCase();
  if (!cleanId) return;
  await apiFetch('/user_progress?on_conflict=user_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({
      user_id: cleanId,
      progress_json: progressJson,
      updated_at: new Date().toISOString(),
    }),
  });
}

export async function loadCloudProgress(
  userId: string
): Promise<{ progress_json: Record<string, unknown>; updated_at: string } | null> {
  const cleanId = userId.trim().toUpperCase();
  if (!cleanId) return null;
  const rows = await apiFetch<Array<{ progress_json: Record<string, unknown>; updated_at: string }>>(
    `/user_progress?user_id=eq.${encodeURIComponent(cleanId)}&select=progress_json,updated_at&limit=1`
  );
  return rows[0] ?? null;
}

// ===== SHARED ONLINE POMODORO & CINEMA SESSIONS (MAX 5 MEMBERS) =====
export const MAX_GROUP_MEMBERS = 5;

export interface GroupMember {
  id: string;
  name: string;
  joined_at?: number;
  score?: number;
  progress?: number;
}

export interface StudySessionRow {
  room_code: string;
  host_id: string;
  guest_id: string | null;
  phase: 'study' | 'break';
  is_running: boolean;
  remaining_sec: number;
  ends_at: number | null;
  media_url: string;
  members?: GroupMember[];
  updated_at?: string;
}

export function generateRoomCode(prefix: 'POMO' | 'DUEL'): string {
  const num = Math.floor(1000 + Math.random() * 8999);
  return `${prefix}-${num}`;
}

export async function createStudySession(
  hostId: string,
  hostName?: string
): Promise<StudySessionRow> {
  const cleanId = hostId.trim().toUpperCase();
  const room_code = generateRoomCode('POMO');
  const members: GroupMember[] = [
    { id: cleanId, name: hostName?.trim() || cleanId, joined_at: Date.now() },
  ];
  const rows = await apiFetch<StudySessionRow[]>('/study_sessions', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      room_code,
      host_id: cleanId,
      guest_id: null,
      phase: 'study',
      is_running: false,
      remaining_sec: 25 * 60,
      ends_at: null,
      media_url: '',
      members,
    }),
  });
  return rows[0];
}

export async function fetchStudySession(roomCode: string): Promise<StudySessionRow | null> {
  const rows = await apiFetch<StudySessionRow[]>(
    `/study_sessions?room_code=eq.${encodeURIComponent(roomCode.trim().toUpperCase())}&limit=1`
  );
  return rows[0] ?? null;
}

export async function joinStudySession(
  roomCode: string,
  memberId: string,
  memberName?: string
): Promise<{ room: StudySessionRow | null; error?: string }> {
  const code = roomCode.trim().toUpperCase();
  const cleanId = memberId.trim().toUpperCase();
  const existing = await fetchStudySession(code);
  if (!existing) return { room: null, error: 'Không tìm thấy mã phòng này (vd: POMO-4821).' };

  const currentMembers: GroupMember[] = Array.isArray(existing.members)
    ? [...existing.members]
    : [{ id: existing.host_id, name: existing.host_id, joined_at: Date.now() }];

  const alreadyIn = currentMembers.some((m) => m.id === cleanId);
  if (!alreadyIn) {
    if (currentMembers.length >= MAX_GROUP_MEMBERS) {
      return { room: null, error: `Phòng đã đủ tối đa ${MAX_GROUP_MEMBERS} người.` };
    }
    currentMembers.push({
      id: cleanId,
      name: memberName?.trim() || cleanId,
      joined_at: Date.now(),
    });
    await apiFetch(`/study_sessions?room_code=eq.${encodeURIComponent(code)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        guest_id: existing.guest_id || (existing.host_id !== cleanId ? cleanId : null),
        members: currentMembers,
        updated_at: new Date().toISOString(),
      }),
    });
  }
  return { room: await fetchStudySession(code) };
}

export async function updateStudySession(
  roomCode: string,
  patch: Partial<Pick<StudySessionRow, 'phase' | 'is_running' | 'remaining_sec' | 'ends_at' | 'media_url'>>
): Promise<void> {
  await apiFetch(`/study_sessions?room_code=eq.${encodeURIComponent(roomCode.trim().toUpperCase())}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ ...patch, updated_at: new Date().toISOString() }),
  });
}

// ===== ONLINE REAL-TIME GROUP VOCABULARY DUELS (MAX 5 MEMBERS) =====
export interface DuoMatchRow {
  room_code: string;
  level: CEFRLevel;
  seed: number;
  host_id: string;
  guest_id: string | null;
  host_name: string;
  guest_name: string | null;
  host_score: number;
  guest_score: number;
  host_progress: number;
  guest_progress: number;
  members?: GroupMember[];
  status: 'waiting' | 'playing' | 'finished';
}

export async function createDuoMatch(
  hostId: string,
  hostName: string,
  level: CEFRLevel
): Promise<DuoMatchRow> {
  const cleanId = hostId.trim().toUpperCase();
  const cleanName = hostName.trim() || cleanId;
  const room_code = generateRoomCode('DUEL');
  const seed = Math.floor(1000 + Math.random() * 8999);
  const members: GroupMember[] = [{ id: cleanId, name: cleanName, score: 0, progress: 0 }];
  const rows = await apiFetch<DuoMatchRow[]>('/duo_matches', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      room_code,
      level,
      seed,
      host_id: cleanId,
      host_name: cleanName,
      members,
      status: 'waiting',
    }),
  });
  return rows[0];
}

export async function fetchDuoMatch(roomCode: string): Promise<DuoMatchRow | null> {
  const rows = await apiFetch<DuoMatchRow[]>(
    `/duo_matches?room_code=eq.${encodeURIComponent(roomCode.trim().toUpperCase())}&limit=1`
  );
  return rows[0] ?? null;
}

export async function joinDuoMatch(
  roomCode: string,
  memberId: string,
  memberName: string
): Promise<{ match: DuoMatchRow | null; error?: string }> {
  const code = roomCode.trim().toUpperCase();
  const cleanId = memberId.trim().toUpperCase();
  const cleanName = memberName.trim() || cleanId;
  const existing = await fetchDuoMatch(code);
  if (!existing) return { match: null, error: 'Không tìm thấy mã phòng đấu này (vd: DUEL-4821).' };

  const currentMembers: GroupMember[] = Array.isArray(existing.members)
    ? [...existing.members]
    : [{ id: existing.host_id, name: existing.host_name, score: existing.host_score, progress: existing.host_progress }];

  const alreadyIn = currentMembers.some((m) => m.id === cleanId);
  if (!alreadyIn) {
    if (currentMembers.length >= MAX_GROUP_MEMBERS) {
      return { match: null, error: `Phòng đấu đã đủ tối đa ${MAX_GROUP_MEMBERS} người.` };
    }
    currentMembers.push({ id: cleanId, name: cleanName, score: 0, progress: 0 });
    await apiFetch(`/duo_matches?room_code=eq.${encodeURIComponent(code)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        guest_id: existing.guest_id || (existing.host_id !== cleanId ? cleanId : null),
        guest_name: existing.guest_name || (existing.host_id !== cleanId ? cleanName : null),
        members: currentMembers,
        status: 'playing',
        updated_at: new Date().toISOString(),
      }),
    });
  }
  return { match: await fetchDuoMatch(code) };
}

export async function updateDuoMatchProgress(
  roomCode: string,
  memberId: string,
  memberName: string,
  isHost: boolean,
  score: number,
  progress: number,
  finished: boolean
): Promise<void> {
  const code = roomCode.trim().toUpperCase();
  const cleanId = memberId.trim().toUpperCase();
  const latest = await fetchDuoMatch(code);
  const currentMembers: GroupMember[] = Array.isArray(latest?.members) ? [...latest.members] : [];
  const idx = currentMembers.findIndex((m) => m.id === cleanId);
  if (idx >= 0) {
    currentMembers[idx] = { ...currentMembers[idx], name: memberName.trim() || cleanId, score, progress };
  } else if (currentMembers.length < MAX_GROUP_MEMBERS) {
    currentMembers.push({ id: cleanId, name: memberName.trim() || cleanId, score, progress });
  }

  const body = {
    ...(isHost
      ? { host_score: score, host_progress: progress }
      : { guest_score: score, guest_progress: progress }),
    members: currentMembers,
    ...(finished ? { status: 'finished' } : {}),
    updated_at: new Date().toISOString(),
  };
  await apiFetch(`/duo_matches?room_code=eq.${encodeURIComponent(code)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify(body),
  });
}
