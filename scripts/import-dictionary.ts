/**
 * Standalone Dictionary Importer for Lexi.
 * Converts open-source Kaikki/Wiktionary JSONL dumps into a compact JSON/index
 * ready for bundling (top N words) or importing into SQLite (`dictionary.db`).
 *
 * Usage:
 *   node --experimental-strip-types scripts/import-dictionary.ts <input.jsonl> <output.json> [limit=5000]
 *
 * Legal note: Use only open datasets (Kaikki/Wiktionary, WordNet, CMU Pronouncing Dictionary).
 * Do NOT scrape commercial dictionaries (Cambridge, Oxford, etc.).
 */

import fs from 'node:fs';
import readline from 'node:readline';

interface KaikkiEntry {
  word?: string;
  pos?: string;
  sounds?: Array<{ ipa?: string; tags?: string[] }>;
  senses?: Array<{
    glosses?: string[];
    examples?: Array<{ text?: string }>;
  }>;
  forms?: Array<{ form?: string; tags?: string[] }>;
}

interface CompactWord {
  word: string;
  pos: string;
  ipaUk: string;
  ipaUs: string;
  meaningEn: string;
  example?: string;
  inflections: string[];
}

async function run() {
  const [, , inputPath, outputPath, limitArg] = process.argv;
  if (!inputPath || !outputPath) {
    console.error(
      'Usage: node --experimental-strip-types scripts/import-dictionary.ts <input.jsonl> <output.json> [limit]'
    );
    process.exit(1);
  }

  const limit = Number(limitArg) || 5000;
  const results: CompactWord[] = [];
  const lemmaMap: Record<string, string> = {};
  const seen = new Set<string>();

  const stream = fs.createReadStream(inputPath, { encoding: 'utf8' });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

  let linesRead = 0;
  for await (const line of rl) {
    linesRead++;
    if (!line.trim()) continue;
    if (results.length >= limit) break;

    let entry: KaikkiEntry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }

    const word = entry.word?.trim();
    if (!word || !/^[a-zA-Z][a-zA-Z'-]{0,30}$/.test(word)) continue;

    const key = word.toLowerCase();
    if (seen.has(key)) continue;

    const firstSense = entry.senses?.[0];
    const meaningEn = firstSense?.glosses?.[0];
    if (!meaningEn) continue;

    let ipaUk = '';
    let ipaUs = '';
    for (const s of entry.sounds ?? []) {
      if (!s.ipa) continue;
      const tags = s.tags ?? [];
      if (!ipaUk && (tags.includes('UK') || tags.includes('Received-Pronunciation'))) {
        ipaUk = s.ipa;
      }
      if (!ipaUs && (tags.includes('US') || tags.includes('General-American'))) {
        ipaUs = s.ipa;
      }
      if (!ipaUk && !ipaUs) {
        ipaUk = s.ipa;
        ipaUs = s.ipa;
      }
    }

    const inflections: string[] = [];
    for (const f of entry.forms ?? []) {
      const form = f.form?.trim().toLowerCase();
      if (!form || form === key || !/^[a-z'-]+$/.test(form)) continue;
      if (!inflections.includes(form)) {
        inflections.push(form);
        if (!lemmaMap[form]) lemmaMap[form] = key;
      }
    }

    results.push({
      word,
      pos: entry.pos ?? 'word',
      ipaUk: ipaUk || ipaUs || '',
      ipaUs: ipaUs || ipaUk || '',
      meaningEn,
      example: firstSense?.examples?.[0]?.text,
      inflections: inflections.slice(0, 8),
    });
    seen.add(key);
  }

  const payload = {
    meta: {
      source: inputPath,
      generatedAt: new Date().toISOString(),
      wordCount: results.length,
      lemmaCount: Object.keys(lemmaMap).length,
      linesScanned: linesRead,
    },
    lemmaMap,
    words: results,
  };

  fs.writeFileSync(outputPath, JSON.stringify(payload), 'utf8');
  console.log(
    `Done! Scanned ${linesRead} lines -> saved ${results.length} words and ${Object.keys(lemmaMap).length} inflection mappings to ${outputPath}`
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
