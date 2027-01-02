import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const SUPABASE_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://bixezqnjertihytmafia.supabase.co';
const SUPABASE_ANON_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJpeGV6cW5qZXJ0aWh5dG1hZmlhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg4NTI2NTcsImV4cCI6MjExNDQyODY1N30.BhJK9s63Cr9AGus_y6Rrs6a0N56Ze3WlZ2QgLyMO3Wo';

const DEVICE_ID_KEY = 'voca_device_id_v1';
let cachedDeviceId: string | null = null;

async function getDeviceId(): Promise<string> {
  if (cachedDeviceId) return cachedDeviceId;
  try {
    const saved = await AsyncStorage.getItem(DEVICE_ID_KEY);
    if (saved) {
      cachedDeviceId = saved;
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  const fresh = `${Platform.OS === 'web' ? 'web' : 'app'}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
  cachedDeviceId = fresh;
  void AsyncStorage.setItem(DEVICE_ID_KEY, fresh).catch(() => {});
  return fresh;
}

function getDeviceLabel(): string {
  if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
    const ua = navigator.userAgent || '';
    const os = /Windows/i.test(ua)
      ? 'Windows'
      : /Android/i.test(ua)
      ? 'Android'
      : /iPhone|iPad|iOS/i.test(ua)
      ? 'iOS'
      : /Mac OS/i.test(ua)
      ? 'macOS'
      : /Linux/i.test(ua)
      ? 'Linux'
      : 'Web';
    const browser = /Edg\//i.test(ua)
      ? 'Edge'
      : /Chrome/i.test(ua) && !/Edg/i.test(ua)
      ? 'Chrome'
      : /Firefox/i.test(ua)
      ? 'Firefox'
      : /Safari/i.test(ua) && !/Chrome/i.test(ua)
      ? 'Safari'
      : 'Browser';
    return `${browser} · ${os}`;
  }
  if (Platform.OS === 'android') {
    return `Android APK (API ${String(Platform.Version)})`;
  }
  if (Platform.OS === 'ios') {
    return 'iOS App';
  }
  return Platform.OS;
}

export async function sendDeviceHeartbeat(opts: {
  userId?: string;
  displayName?: string;
  currentScreen: string;
}): Promise<void> {
  try {
    const deviceId = await getDeviceId();
    const platform =
      Platform.OS === 'web' ? 'Web' : Platform.OS === 'android' ? 'Android' : 'iOS';

    await fetch(`${SUPABASE_URL}/rest/v1/active_devices?on_conflict=device_id`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        device_id: deviceId,
        user_id: opts.userId?.trim() || null,
        display_name: opts.displayName?.trim() || null,
        platform,
        device_label: getDeviceLabel(),
        current_screen: opts.currentScreen,
        last_seen_at: new Date().toISOString(),
      }),
    });
  } catch {
    // Silent fail — never interrupt user experience
  }
}
