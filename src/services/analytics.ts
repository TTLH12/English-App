import { Platform } from 'react-native';

type VaWindow = Window & {
  va?: ((...args: unknown[]) => void) & { q?: unknown[] };
  __vocaAnalyticsLoaded?: boolean;
};

/**
 * Loads Vercel Web Analytics script on Web builds without adding any native dependency.
 * No-op on Android / iOS so the APK stays lean.
 */
export function initWebAnalytics(): void {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  const win = window as VaWindow;
  if (win.__vocaAnalyticsLoaded) return;
  win.__vocaAnalyticsLoaded = true;

  try {
    win.va =
      win.va ||
      function (...args: unknown[]) {
        (win.va!.q = win.va!.q || []).push(args);
      };

    if (!document.querySelector('script[src="/_vercel/insights/script.js"]')) {
      const script = document.createElement('script');
      script.defer = true;
      script.src = '/_vercel/insights/script.js';
      script.setAttribute('data-sdkn', '@vercel/analytics');
      script.setAttribute('data-sdkv', '1.0.0');
      document.head.appendChild(script);
    }
  } catch {
    // Ignore analytics errors so app never breaks
  }
}

export function trackScreen(screen: string): void {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  try {
    const win = window as VaWindow;
    win.va?.('event', { name: 'open_screen', data: { screen } });
  } catch {
    // Ignore analytics errors
  }
}
