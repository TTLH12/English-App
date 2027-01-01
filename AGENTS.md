# Project Rules: Lexi. (All-in-One Cross-Platform English Learning App)

## Philosophy & Aesthetic
- **Natural, calm, warm stationery feel ("không quá AI")**: Avoid neon gradients, sparkles, chatbot tropes, or cluttered gamification popups.
- **Palettes**:
  - `Giấy ấm` (Light): `#F7F3EC` paper ground, `#FFFDF9` cards, `#23201C` ink, `#B85A3A` terracotta accent.
  - `Ban đêm` (Dark): `#181614` ground, `#221F1C` cards, `#F2EDE6` ink, `#D98262` warm clay accent.
- **Typography**: Platform serif (`Georgia` / `serif`) for English headwords & editorial titles; clean sans-serif for Vietnamese UI.

## Stack & Optimization Rules
- **OS**: Windows-friendly commands (`npm.cmd`, `npx.cmd`).
- **Framework**: Expo (React Native + TypeScript strict mode) + `react-native-web` for **Android, iOS, and Web** from one codebase.
- **Performance & Bundle Size**:
  - Keep dependencies minimal. Do NOT add heavy UI libraries or large image assets.
  - Use `FlatList` / memoization for scrollable lists.
  - Keep curated core sample data compact (~65 rich CEFR A1–C2 words); scale to 50k–100k+ words via `scripts/import-dictionary.ts` and open datasets (Kaikki/Wiktionary, WordNet, CMU).
- **Offline-First & Platform Safety**:
  - Storage abstracted in `src/services/storage.ts` (`@react-native-async-storage/async-storage` works natively on Android, iOS, and Web).
  - For future SQLite scaling on mobile, keep `dictionary.db` (read-only replaceable) separate from `user_data.db` (read-write user progress).
  - Audio playback abstracted in `src/services/speech.ts` (uses `expo-speech` as zero-cost offline fallback; designed to prefer cached neural/human audio URLs when available).
- **Security**:
  - Never commit or expose API keys (`GEMINI_API_KEY`) in client code or `EXPO_PUBLIC_*` env vars.
  - Keep `USE_MOCK_AI=true` by default; call Gemini strictly through `supabase/functions/ai-roleplay`.

## Directory Structure
- `src/theme/`: Color tokens & typography (`Giấy ấm` / `Ban đêm`).
- `src/types/`: Shared TypeScript domain interfaces.
- `src/data/`: Curated CEFR words (with inflections/lemmas, register, word family, Vietlish notes), reading/listening stories, natural speaking dialogues, grammar lessons, placement test.
- `src/services/`: Storage, SM-2 SRS algorithm, dictionary + lemma search, speech adapter.
- `src/context/`: Lightweight app state (guest-first, persisted offline).
- `src/components/`: Reusable stationery UI components, `WordSheet`, `PlacementModal`.
- `src/screens/`: Onboarding, Home, Dictionary, Vocabulary, Speak, Read, Grammar, Profile.
- `scripts/`: Standalone Node.js importer for open-source dictionary datasets.
- `supabase/`: Database migrations (RLS + append-only `review_logs`) and `ai-roleplay` Edge Function stub.
