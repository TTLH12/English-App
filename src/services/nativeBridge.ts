import { NativeModules, Platform } from 'react-native';

interface LexiNativeInterface {
  startVoiceInput(languageTag: string): Promise<string>;
  pickTextFile(): Promise<{ name: string; content: string }>;
}

const nativeModule = NativeModules.LexiNative as LexiNativeInterface | undefined;

export interface PickedFile {
  name: string;
  content: string;
}

/**
 * Cross-platform speech-to-text helper:
 * - Android: uses built-in RecognizerIntent via LexiNativeModule (zero extra APK bloat)
 * - Web: uses browser SpeechRecognition / webkitSpeechRecognition
 */
export async function recognizeSpeechOnce(accent: 'UK' | 'US' = 'US'): Promise<string> {
  const languageTag = accent === 'UK' ? 'en-GB' : 'en-US';

  if (Platform.OS === 'android' && nativeModule?.startVoiceInput) {
    return nativeModule.startVoiceInput(languageTag);
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: ((e: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: ((e: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };

    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      throw new Error('Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói.');
    }

    return new Promise<string>((resolve, reject) => {
      const rec = new SR();
      rec.lang = languageTag;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      let settled = false;

      rec.onresult = (event) => {
        settled = true;
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        resolve(transcript.trim());
      };
      rec.onerror = (event) => {
        if (!settled) {
          settled = true;
          reject(new Error(event.error || 'Không nghe rõ giọng nói.'));
        }
      };
      rec.onend = () => {
        if (!settled) {
          settled = true;
          reject(new Error('Chưa ghi nhận được câu nói nào.'));
        }
      };
      rec.start();
    });
  }

  throw new Error('Thiết bị này chưa hỗ trợ thu âm giọng nói trực tiếp.');
}

/**
 * Cross-platform text/CSV/TSV/JSON file picker:
 * - Android: uses built-in ACTION_OPEN_DOCUMENT via LexiNativeModule
 * - Web: uses hidden <input type="file">
 */
export async function pickTextDocument(): Promise<PickedFile> {
  if (Platform.OS === 'android' && nativeModule?.pickTextFile) {
    return nativeModule.pickTextFile();
  }

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    return new Promise<PickedFile>((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.csv,.tsv,.txt,.json';
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) {
          reject(new Error('Chưa chọn tệp nào.'));
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          resolve({
            name: file.name,
            content: typeof reader.result === 'string' ? reader.result : '',
          });
        };
        reader.onerror = () => reject(new Error('Không đọc được tệp.'));
        reader.readAsText(file, 'utf-8');
      };
      input.click();
    });
  }

  throw new Error('Hãy dán trực tiếp nội dung hoặc nhập qua link URL trên thiết bị này.');
}
