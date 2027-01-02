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

export async function upsertSocialProfile(
  userId: string,
  displayName: string,
  level: CEFRLevel
): Promise<void> {
  const cleanId = userId.trim().toUpperCase();
  const cleanName = displayName.trim().slice(0, 40) || 'Bạn';
  await apiFetch('/social_profiles?on_conflict=user_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({
      user_id: cleanId,
      display_name: cleanName,
      level,
      updated_at: new Date().toISOString(),
    }),
  });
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
