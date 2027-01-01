import { CORE_WORDS } from '../data/dictionary';
import cefrPack from '../data/cefrPack.json';
import type { CEFRLevel, WordEntry } from '../types';

type RawTuple = [string, CEFRLevel, string, string, string, string, string];

// Merge curated rich entries FIRST, then append 8,400+ real CEFR English-Vietnamese entries
const ALL_WORDS: WordEntry[] = [...CORE_WORDS];
const wordById = new Map<string, WordEntry>();
const lemmaToId = new Map<string, string>();
const wordsByLevel: Record<CEFRLevel, WordEntry[]> = {
  A1: [],
  A2: [],
  B1: [],
  B2: [],
  C1: [],
  C2: [],
};

function registerWord(entry: WordEntry) {
  wordById.set(entry.id, entry);
  wordsByLevel[entry.level].push(entry);
  const key = entry.word.toLowerCase();
  if (!lemmaToId.has(key)) lemmaToId.set(key, entry.id);
  for (const infl of entry.inflections ?? []) {
    const ik = infl.toLowerCase();
    if (!lemmaToId.has(ik)) lemmaToId.set(ik, entry.id);
  }
}

for (const entry of CORE_WORDS) {
  registerWord(entry);
}

for (const row of cefrPack as RawTuple[]) {
  const [word, level, pos, ipaUk, ipaUs, meaningVi, exampleEn] = row;
  const key = word.toLowerCase();
  if (lemmaToId.has(key)) continue;

  const entry: WordEntry = {
    id: `cefr_${key.replace(/[^a-z0-9]+/g, '_')}`,
    word,
    pos: pos || 'từ vựng',
    level,
    ipaUk: ipaUk || ipaUs || '',
    ipaUs: ipaUs || ipaUk || '',
    meaningVi,
    nuanceVi: `Từ vựng chuẩn cấp độ ${level} (nguồn mở CC BY-SA 4.0).`,
    register: 'trung tính',
    collocations: [],
    examples: exampleEn ? [{ en: exampleEn, vi: '' }] : [],
  };

  ALL_WORDS.push(entry);
  registerWord(entry);
}

const registeredCustomIds = new Set<string>();

/**
 * Registers user-imported vocabulary into the live in-memory search & level index.
 */
export function syncCustomWords(customWords: WordEntry[]): void {
  for (const entry of customWords) {
    if (registeredCustomIds.has(entry.id)) continue;
    registeredCustomIds.add(entry.id);
    ALL_WORDS.unshift(entry);
    wordById.set(entry.id, entry);
    wordsByLevel[entry.level].unshift(entry);
    const key = entry.word.toLowerCase();
    if (!lemmaToId.has(key)) lemmaToId.set(key, entry.id);
  }
}

export function getWordById(id: string): WordEntry | undefined {
  return wordById.get(id);
}

export function getTotalWordCount(): number {
  return ALL_WORDS.length;
}

/**
 * Resolves exact words, inflected forms (went -> go, studies -> study),
 * and simple suffixes (-s, -ed, -ing) so tapping ANY word in Reading feels natural.
 */
export function lookupWordFromText(rawToken: string): WordEntry | undefined {
  const cleaned = rawToken
    .toLowerCase()
    .replace(/^[^a-z]+|[^a-z'-]+$/g, '');
  if (!cleaned) return undefined;

  const directId = lemmaToId.get(cleaned);
  if (directId) return wordById.get(directId);

  // Lightweight suffix stripping fallback
  const candidates: string[] = [];
  if (cleaned.endsWith('ies') && cleaned.length > 4) {
    candidates.push(cleaned.slice(0, -3) + 'y');
  }
  if (cleaned.endsWith('ing') && cleaned.length > 4) {
    const base = cleaned.slice(0, -3);
    candidates.push(base, base + 'e');
  }
  if (cleaned.endsWith('ed') && cleaned.length > 3) {
    const base = cleaned.slice(0, -2);
    candidates.push(base, base + 'e');
  }
  if (cleaned.endsWith('s') && cleaned.length > 2) {
    candidates.push(cleaned.slice(0, -1));
  }

  for (const c of candidates) {
    const id = lemmaToId.get(c);
    if (id) return wordById.get(id);
  }
  return undefined;
}

export function searchWords(query: string, levelFilter: CEFRLevel | 'ALL' = 'ALL'): WordEntry[] {
  const q = query.trim().toLowerCase();
  const pool = levelFilter === 'ALL' ? ALL_WORDS : wordsByLevel[levelFilter];
  if (!q) return pool;

  const exact: WordEntry[] = [];
  const prefix: WordEntry[] = [];
  const partial: WordEntry[] = [];

  for (const entry of pool) {
    const w = entry.word.toLowerCase();
    if (w === q) {
      exact.push(entry);
    } else if (w.startsWith(q)) {
      prefix.push(entry);
    } else if (
      w.includes(q) ||
      entry.meaningVi.toLowerCase().includes(q) ||
      entry.collocations.some((c) => c.toLowerCase().includes(q)) ||
      (entry.inflections ?? []).some((i) => i.toLowerCase().includes(q))
    ) {
      partial.push(entry);
    }
  }

  return [...exact, ...prefix, ...partial];
}

export function getWordsByLevel(level: CEFRLevel): WordEntry[] {
  return wordsByLevel[level];
}

export function getAllLevelCounts(): Record<CEFRLevel, number> {
  return {
    A1: wordsByLevel.A1.length,
    A2: wordsByLevel.A2.length,
    B1: wordsByLevel.B1.length,
    B2: wordsByLevel.B2.length,
    C1: wordsByLevel.C1.length,
    C2: wordsByLevel.C2.length,
  };
}
