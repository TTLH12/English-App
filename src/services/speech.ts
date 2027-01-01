import * as Speech from 'expo-speech';
import type { Accent } from '../types';

export interface SpeakOptions {
  accent?: Accent;
  rate?: number; // 0.75, 1.0, 1.25, 1.5
  onDone?: () => void;
  onError?: () => void;
}

/**
 * Platform-safe speech adapter.
 * Uses `expo-speech` as zero-cost offline fallback across Android, iOS, and Web.
 * When a cached human/neural audio URL is added to a word/lesson later, prefer it here.
 */
export function stopSpeaking(): void {
  try {
    Speech.stop();
  } catch {
    // Gracefully ignore on environments without speech support
  }
}

export function speakEnglish(text: string, options: SpeakOptions = {}): void {
  const clean = text.trim();
  if (!clean) {
    options.onDone?.();
    return;
  }

  try {
    Speech.stop();
    const language = options.accent === 'UK' ? 'en-GB' : 'en-US';
    const rate = options.rate ?? 0.95;

    Speech.speak(clean, {
      language,
      rate,
      pitch: 1.0,
      onDone: () => options.onDone?.(),
      onStopped: () => options.onDone?.(),
      onError: () => options.onError?.(),
    });
  } catch {
    options.onError?.();
  }
}
