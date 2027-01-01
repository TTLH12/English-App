import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const CEFR_PATH = 'scripts/data/cefr-wordlist.json';
const DB_PATH = 'scripts/data/dictionary_en_vi.db';
const OUT_PATH = 'src/data/cefrPack.json';

const POS_MAP = {
  N: 'danh từ',
  V: 'động từ',
  A: 'tính từ',
  E: 'giới từ',
  D: 'trạng từ',
  adv: 'trạng từ',
  adj: 'tính từ',
  noun: 'danh từ',
  verb: 'động từ',
  prep: 'giới từ',
  pron: 'đại từ',
  conj: 'liên từ',
  interj: 'thán từ',
  phrase: 'cụm từ',
  idiom: 'thành ngữ',
  x: 'từ chức năng',
  det: 'từ hạn định',
};

function cleanText(str) {
  if (!str) return '';
  return String(str)
    .replace(/\s+/g, ' ')
    .replace(/^[-•*·\s]+/, '')
    .trim();
}

function normalizePos(pos) {
  if (!pos) return 'từ vựng';
  const raw = String(pos).trim();
  return POS_MAP[raw] || POS_MAP[raw.toLowerCase()] || raw.toLowerCase();
}

function main() {
  const cefrRaw = JSON.parse(fs.readFileSync(CEFR_PATH, 'utf8'));
  const db = new DatabaseSync(DB_PATH, { readOnly: true });

  const stmtWord = db.prepare(`
    SELECT id, word FROM words WHERE word = ? AND lang_code = 'en' LIMIT 1
  `);
  const stmtDefs = db.prepare(`
    SELECT d.definition, d.pos, wd.example
    FROM word_definitions wd
    JOIN definitions d ON d.id = wd.definition_id
    WHERE wd.word_id = ?
    LIMIT 6
  `);
  const stmtIpa = db.prepare(`
    SELECT ipa, region FROM pronunciations WHERE word_id = ? LIMIT 6
  `);

  const seen = new Set();
  const rows = [];
  const counts = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };

  for (const item of cefrRaw) {
    const word = cleanText(item.word);
    const level = String(item.cefr_level || '').toUpperCase();
    if (!word || !['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(level)) continue;
    const key = word.toLowerCase();
    if (seen.has(key)) continue;

    const wRow = stmtWord.get(key);
    if (!wRow) continue;

    const defs = stmtDefs.all(wRow.id);
    if (!defs.length) continue;

    // Pick top 2 concise unique Vietnamese meanings
    const meaningParts = [];
    let pos = '';
    let example = '';
    for (const d of defs) {
      const m = cleanText(d.definition);
      if (!m || m.length > 90) continue;
      if (!meaningParts.includes(m)) meaningParts.push(m);
      if (!pos && d.pos) pos = normalizePos(d.pos);
      if (!example && d.example) example = cleanText(d.example);
      if (meaningParts.length >= 2) break;
    }

    if (meaningParts.length === 0) {
      const fallback = cleanText(defs[0].definition);
      if (!fallback) continue;
      meaningParts.push(fallback.slice(0, 90));
      pos = normalizePos(defs[0].pos);
      example = cleanText(defs[0].example);
    }

    const ipas = stmtIpa.all(wRow.id);
    let ipaUk = '';
    let ipaUs = '';
    for (const p of ipas) {
      const val = cleanText(p.ipa);
      if (!val) continue;
      const reg = String(p.region || '').toLowerCase();
      if (!ipaUk && (reg.includes('br') || reg.includes('uk'))) ipaUk = val;
      if (!ipaUs && (reg.includes('na') || reg.includes('us') || reg.includes('am'))) ipaUs = val;
      if (!ipaUk && !ipaUs) {
        ipaUk = val;
        ipaUs = val;
      }
    }

    // Compact tuple: [word, level, pos, ipaUk, ipaUs, meaningVi, exampleEn]
    rows.push([
      word,
      level,
      pos || 'từ vựng',
      ipaUk || ipaUs || '',
      ipaUs || ipaUk || '',
      meaningParts.join('; '),
      example || '',
    ]);
    counts[level] += 1;
    seen.add(key);
  }

  db.close();
  fs.writeFileSync(OUT_PATH, JSON.stringify(rows), 'utf8');
  const sizeKb = Math.round(fs.statSync(OUT_PATH).size / 1024);
  console.log(`Exported ${rows.length} CEFR words (${sizeKb} KB) to ${OUT_PATH}`);
  console.log('Counts by level:', counts);
}

main();
