import type { CEFRLevel } from '../types';

export interface PracticeSentence {
  id: string;
  level: CEFRLevel;
  en: string;
  vi: string;
  focusTip: string;
}

export interface WritingPrompt {
  id: string;
  level: CEFRLevel;
  titleVi: string;
  promptEn: string;
  hintVi: string;
  sampleEn: string;
  keywords: string[];
}

export const PRACTICE_SENTENCES: PracticeSentence[] = [
  {
    id: 'ps1',
    level: 'A1',
    en: 'Could I grab an iced coffee with less sugar?',
    vi: 'Cho mình một ly cà phê đá ít đường được không?',
    focusTip: 'Chú ý nối âm nhẹ "grab an" và ngữ điệu lên cuối câu hỏi.',
  },
  {
    id: 'ps2',
    level: 'A1',
    en: 'I usually read for ten minutes in the morning.',
    vi: 'Mình thường đọc sách mười phút vào buổi sáng.',
    focusTip: 'Nói "in the morning" (không dùng "on").',
  },
  {
    id: 'ps3',
    level: 'A2',
    en: 'Sorry for the delay, my bus got stuck in traffic.',
    vi: 'Xin lỗi vì đến trễ, xe buýt mình bị kẹt xe.',
    focusTip: 'Cụm tự nhiên "got stuck in traffic" (bị kẹt xe).',
  },
  {
    id: 'ps4',
    level: 'A2',
    en: 'It has been a while, let us catch up soon.',
    vi: 'Lâu rồi không gặp, sớm ngồi trò chuyện nhé.',
    focusTip: 'Nhấn vào "while" và "catch up".',
  },
  {
    id: 'ps5',
    level: 'A2',
    en: 'I suggest taking the earlier train to avoid traffic.',
    vi: 'Mình gợi ý đi chuyến tàu sớm hơn để tránh kẹt xe.',
    focusTip: 'Sau "suggest" dùng trực tiếp V-ing (taking).',
  },
  {
    id: 'ps6',
    level: 'B1',
    en: 'Staying consistent beats studying for five hours once a month.',
    vi: 'Học đều đặn hiệu quả hơn dồn năm tiếng mỗi tháng một lần.',
    focusTip: 'Cấu trúc so sánh gọn: "A beats B".',
  },
  {
    id: 'ps7',
    level: 'B1',
    en: 'It is normal to feel overwhelmed when starting something new.',
    vi: 'Cảm thấy choáng ngợp khi mới bắt đầu điều gì mới là bình thường.',
    focusTip: 'Cảm xúc của người luôn dùng "-ed" (overwhelmed).',
  },
  {
    id: 'ps8',
    level: 'B2',
    en: 'Every design choice comes with a subtle trade-off.',
    vi: 'Mỗi lựa chọn thiết kế đều đi kèm một sự đánh đổi tinh tế.',
    focusTip: 'Âm "b" trong "subtle" câm — đọc là /ˈsʌt.əl/.',
  },
  {
    id: 'ps9',
    level: 'B2',
    en: 'Finding a sustainable pace matters more than going fast.',
    vi: 'Tìm được nhịp đi bền vững quan trọng hơn chạy thật nhanh.',
    focusTip: 'Ngắt nhịp nhẹ sau "sustainable pace".',
  },
  {
    id: 'ps10',
    level: 'C1',
    en: 'Listening to natural talks helps you pick up on tone and nuance.',
    vi: 'Nghe hội thoại tự nhiên giúp bạn bắt được ngữ điệu và sắc thái.',
    focusTip: 'Cụm "pick up on" = tinh ý nhận ra.',
  },
];

export const WRITING_PROMPTS: WritingPrompt[] = [
  {
    id: 'wp1',
    level: 'A1',
    titleVi: 'Buổi sáng quen thuộc của bạn',
    promptEn: 'Describe your morning routine in 2–3 short sentences.',
    hintVi: 'Thử dùng: wake up, grab a coffee, in the morning, usually.',
    sampleEn: 'I usually wake up at 7 AM and grab a quick coffee. After that, I read English for ten minutes before starting my day.',
    keywords: ['morning', 'usually', 'coffee', 'read', 'wake'],
  },
  {
    id: 'wp2',
    level: 'A2',
    titleVi: 'Rủ một người bạn cũ gặp mặt',
    promptEn: 'Write a short message inviting an old friend to catch up this weekend.',
    hintVi: 'Thử dùng: catch up, weekend, quiet cafe, let me know.',
    sampleEn: 'Hey! It has been ages since we last met. Do you want to grab coffee and catch up at a quiet cafe this Saturday?',
    keywords: ['catch up', 'weekend', 'coffee', 'cafe', 'free'],
  },
  {
    id: 'wp3',
    level: 'B1',
    titleVi: 'Một thói quen nhỏ bạn đang xây dựng',
    promptEn: 'What small daily habit are you trying to keep consistent, and why?',
    hintVi: 'Thử dùng: consistent, habit, flexible, from my perspective.',
    sampleEn: 'I am trying to stay consistent with reading for ten minutes every night. From my perspective, small habits are much easier to keep than big goals.',
    keywords: ['consistent', 'habit', 'perspective', 'daily', 'easy'],
  },
  {
    id: 'wp4',
    level: 'B2',
    titleVi: 'Đánh đổi giữa nhanh và chất lượng',
    promptEn: 'Share a quick thought about a trade-off between speed and quality in work or study.',
    hintVi: 'Thử dùng: trade-off, sustainable, pragmatic, deliberate.',
    sampleEn: 'In my view, rushing often creates a subtle trade-off with clarity. Taking a pragmatic, steady pace tends to produce more sustainable results.',
    keywords: ['trade-off', 'sustainable', 'pragmatic', 'quality', 'pace'],
  },
];

export function normalizeForCompare(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export interface WordDiffItem {
  word: string;
  matched: boolean;
}

export function compareSentenceWords(
  targetEn: string,
  userInput: string
): { scorePct: number; items: WordDiffItem[] } {
  const targetTokens = normalizeForCompare(targetEn);
  const userTokens = normalizeForCompare(userInput);
  const userSet = new Map<string, number>();
  for (const u of userTokens) {
    userSet.set(u, (userSet.get(u) ?? 0) + 1);
  }

  let matchedCount = 0;
  const items: WordDiffItem[] = targetTokens.map((w) => {
    const avail = userSet.get(w) ?? 0;
    if (avail > 0) {
      userSet.set(w, avail - 1);
      matchedCount += 1;
      return { word: w, matched: true };
    }
    return { word: w, matched: false };
  });

  const scorePct =
    targetTokens.length > 0 ? Math.round((matchedCount / targetTokens.length) * 100) : 0;
  return { scorePct, items };
}
