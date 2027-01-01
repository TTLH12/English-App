import type { CEFRLevel, GrammarLesson, WordEntry } from '../types';

export interface ImportResult {
  words: WordEntry[];
  grammar: GrammarLesson[];
  sourceLabel: string;
}

const VALID_LEVELS = new Set<CEFRLevel>(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);

function normalizeLevel(raw: unknown, fallback: CEFRLevel): CEFRLevel {
  const s = String(raw ?? '').trim().toUpperCase() as CEFRLevel;
  return VALID_LEVELS.has(s) ? s : fallback;
}

function makeWordEntry(
  word: string,
  meaningVi: string,
  level: CEFRLevel,
  exampleEn?: string,
  pos?: string,
  ipa?: string
): WordEntry | null {
  const cleanWord = word.trim();
  const cleanMeaning = meaningVi.trim();
  if (!cleanWord || !cleanMeaning) return null;

  return {
    id: `imp_${cleanWord.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${Math.random()
      .toString(36)
      .slice(2, 6)}`,
    word: cleanWord,
    pos: pos?.trim() || 'từ nhập',
    level,
    ipaUk: ipa?.trim() || '',
    ipaUs: ipa?.trim() || '',
    meaningVi: cleanMeaning,
    nuanceVi: 'Từ vựng bạn tự nhập từ ứng dụng/file khác.',
    register: 'trung tính',
    collocations: [],
    examples: exampleEn?.trim() ? [{ en: exampleEn.trim(), vi: '' }] : [],
  };
}

function splitCsvLine(line: string, delimiter: string): string[] {
  if (delimiter === '\t') {
    return line.split('\t').map((c) => c.trim().replace(/^"|"$/g, ''));
  }
  const cols: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === delimiter && !inQuotes) {
      cols.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cols.push(current.trim());
  return cols;
}

/**
 * Smart parser supporting:
 * - JSON arrays/objects (vocab lists OR grammar lessons)
 * - Anki / Quizlet TSV (word <TAB> meaning [<TAB> example])
 * - CSV / Google Sheets export (word,meaning,level,example)
 * - Plain text lines (word - meaning | word : meaning | word = meaning)
 */
export function parseImportedContent(
  rawText: string,
  defaultLevel: CEFRLevel,
  sourceLabel = 'Dữ liệu nhập'
): ImportResult {
  const text = rawText.replace(/^\uFEFF/, '').trim();
  if (!text) return { words: [], grammar: [], sourceLabel };

  // 1. Try JSON first
  if (text.startsWith('[') || text.startsWith('{')) {
    try {
      const parsed = JSON.parse(text) as unknown;
      const words: WordEntry[] = [];
      const grammar: GrammarLesson[] = [];

      const items: unknown[] = Array.isArray(parsed)
        ? parsed
        : typeof parsed === 'object' && parsed !== null
        ? (() => {
            const obj = parsed as Record<string, unknown>;
            if (Array.isArray(obj.words)) return obj.words;
            if (Array.isArray(obj.grammar)) return obj.grammar;
            if (Array.isArray(obj.items)) return obj.items;
            return [obj];
          })()
        : [];

      // Check explicit combined shape { words: [...], grammar: [...] }
      if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
        const obj = parsed as Record<string, unknown>;
        if (Array.isArray(obj.grammar)) {
          for (const g of obj.grammar) {
            const gr = parseGrammarObj(g, defaultLevel);
            if (gr) grammar.push(gr);
          }
        }
      }

      for (const item of items) {
        if (typeof item !== 'object' || item === null) continue;
        const rec = item as Record<string, unknown>;
        const gr = parseGrammarObj(rec, defaultLevel);
        if (gr && !rec.word && !rec.term) {
          grammar.push(gr);
          continue;
        }
        const word = String(rec.word ?? rec.term ?? rec.english ?? rec.front ?? '').trim();
        const meaning = String(
          rec.meaningVi ?? rec.meaning ?? rec.vietnamese ?? rec.definition ?? rec.back ?? ''
        ).trim();
        const level = normalizeLevel(rec.level ?? rec.cefr, defaultLevel);
        const example = String(rec.example ?? rec.sentence ?? '').trim();
        const pos = String(rec.pos ?? '').trim();
        const ipa = String(rec.ipa ?? rec.ipaUs ?? rec.ipaUk ?? '').trim();
        const entry = makeWordEntry(word, meaning, level, example, pos, ipa);
        if (entry) words.push(entry);
      }

      if (words.length > 0 || grammar.length > 0) {
        return { words, grammar, sourceLabel };
      }
    } catch {
      // Fall through to line-based parsing
    }
  }

  // 2. Line-based parsing (TSV / CSV / TXT)
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  const words: WordEntry[] = [];
  const grammar: GrammarLesson[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Skip common CSV header row
    if (i === 0 && /^(word|term|english|front)[\t,;]/i.test(line)) {
      continue;
    }

    if (line.includes('\t')) {
      const cols = splitCsvLine(line, '\t');
      if (cols.length >= 2) {
        const isLevel = VALID_LEVELS.has(cols[2]?.toUpperCase() as CEFRLevel);
        const entry = makeWordEntry(
          cols[0],
          cols[1],
          isLevel ? normalizeLevel(cols[2], defaultLevel) : defaultLevel,
          isLevel ? cols[3] : cols[2]
        );
        if (entry) words.push(entry);
      }
      continue;
    }

    if (line.includes(',')) {
      const cols = splitCsvLine(line, ',');
      if (cols.length >= 2) {
        const isLevel = VALID_LEVELS.has(cols[2]?.toUpperCase() as CEFRLevel);
        const entry = makeWordEntry(
          cols[0],
          cols[1],
          isLevel ? normalizeLevel(cols[2], defaultLevel) : defaultLevel,
          isLevel ? cols[3] : cols[2]
        );
        if (entry) words.push(entry);
      }
      continue;
    }

    // Plain text formats: "word - nghĩa", "word: nghĩa", "word = nghĩa"
    const match = line.match(/^(.+?)\s*(?:[-–—:=])\s*(.+)$/);
    if (match) {
      const entry = makeWordEntry(match[1], match[2], defaultLevel);
      if (entry) words.push(entry);
    }
  }

  return { words, grammar, sourceLabel };
}

function parseGrammarObj(raw: unknown, fallbackLevel: CEFRLevel): GrammarLesson | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const title = String(r.title ?? '').trim();
  const summaryVi = String(r.summaryVi ?? r.summary ?? r.rule ?? '').trim();
  if (!title || !summaryVi) return null;

  return {
    id: `g_imp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title,
    level: normalizeLevel(r.level, fallbackLevel),
    tag: String(r.tag ?? 'Đã nhập').trim(),
    summaryVi,
    commonMistakeVi: String(r.commonMistakeVi ?? r.mistake ?? '').trim(),
    naturalExample: {
      wrong: String(r.wrong ?? (r.naturalExample as { wrong?: string } | undefined)?.wrong ?? ''),
      right: String(r.right ?? (r.naturalExample as { right?: string } | undefined)?.right ?? ''),
      why: String(r.why ?? (r.naturalExample as { why?: string } | undefined)?.why ?? summaryVi),
    },
    points: Array.isArray(r.points) ? r.points.map(String) : [summaryVi],
    quiz: Array.isArray(r.quiz) ? (r.quiz as GrammarLesson['quiz']) : [],
  };
}

export async function fetchFromUrl(url: string): Promise<string> {
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new Error('Link phải bắt đầu bằng https:// hoặc http://');
  }

  // Convert standard Google Sheets share links to direct CSV export when possible
  let fetchUrl = trimmed;
  const sheetMatch = trimmed.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (sheetMatch && !trimmed.includes('export?format=csv') && !trimmed.includes('output=csv')) {
    fetchUrl = `https://docs.google.com/spreadsheets/d/${sheetMatch[1]}/export?format=csv`;
  }

  const res = await fetch(fetchUrl);
  if (!res.ok) {
    throw new Error(`Không tải được link (mã lỗi ${res.status}). Hãy kiểm tra quyền chia sẻ công khai.`);
  }
  return res.text();
}
