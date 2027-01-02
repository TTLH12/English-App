import type { GrammarLesson } from '../types';

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  {
    id: 'in-on-at-time',
    title: 'in / on / at khi nói thời gian',
    level: 'A1',
    tag: 'Lỗi hay gặp',
    summaryVi: 'Người Việt hay dịch "vào buổi..." nên dễ dùng lẫn lộn in và on.',
    commonMistakeVi: 'Dùng "on the morning" hoặc "in 7 PM".',
    naturalExample: {
      wrong: 'Let’s meet on the morning at Monday.',
      right: 'Let’s meet on Monday morning.',
      why: 'Có ngày cụ thể (Monday) luôn dùng "on"; buổi chung chung dùng "in the morning".',
    },
    points: [
      'at → giờ cụ thể: at 7:30, at noon, at night.',
      'on → ngày / thứ: on Monday, on May 5th, on my birthday.',
      'in → tháng / mùa / năm / buổi: in June, in the morning.',
    ],
    quiz: [
      {
        prompt: 'I usually study English ___ the morning.',
        options: ['in', 'on', 'at'],
        correctIndex: 0,
        explanationVi: 'Buổi nói chung không kèm ngày cụ thể → dùng "in the morning".',
      },
      {
        prompt: 'Our team call starts ___ 9:00 AM.',
        options: ['in', 'on', 'at'],
        correctIndex: 2,
        explanationVi: 'Giờ cụ thể luôn đi với "at".',
      },
    ],
  },
  {
    id: 'suggest-recommend',
    title: 'Cách dùng suggest & recommend tự nhiên',
    level: 'A2',
    tag: 'Vietlish',
    summaryVi: 'Đây là cấu trúc người Việt bị ảnh hưởng từ tiếng mẹ đẻ nhiều nhất.',
    commonMistakeVi: 'Nói "He suggested me to buy this book".',
    naturalExample: {
      wrong: 'I suggest you to take a short break.',
      right: 'I suggest taking a short break.',
      why: '"suggest" không đi với "someone to do". Dùng V-ing hoặc "suggest that + S + V".',
    },
    points: [
      'suggest + V-ing: I suggest reading aloud.',
      'suggest + (that) + S + V nguyên mẫu: I suggest you try it.',
      'recommend + danh từ / V-ing: I recommend this cafe.',
    ],
    quiz: [
      {
        prompt: 'My friend suggested ___ a quiet cafe.',
        options: ['me to try', 'trying', 'to trying'],
        correctIndex: 1,
        explanationVi: 'Sau "suggest" dùng trực tiếp V-ing (trying).',
      },
      {
        prompt: 'Could you ___ a good podcast for beginners?',
        options: ['recommend', 'say', 'tell'],
        correctIndex: 0,
        explanationVi: 'Giới thiệu thứ gì đó hay dùng "recommend".',
      },
    ],
  },
  {
    id: 'ed-vs-ing',
    title: 'Cảm xúc: -ed khác -ing thế nào?',
    level: 'B1',
    tag: 'Giao tiếp',
    summaryVi: 'Phân biệt nhanh để không vô tình nói "I am boring" (tôi là người nhàm chán).',
    commonMistakeVi: 'Dùng "-ing" khi đang muốn nói cảm xúc của chính mình.',
    naturalExample: {
      wrong: 'I felt so overwhelming on the first day.',
      right: 'I felt so overwhelmed on the first day.',
      why: 'Cảm nhận của người → "-ed" (overwhelmed). Tính chất gây ra cảm xúc → "-ing" (overwhelming).',
    },
    points: [
      '-ed: mô tả cảm xúc người đang trải qua (tired, interested, overwhelmed).',
      '-ing: mô tả thứ gây ra cảm xúc đó (tiring, interesting, overwhelming).',
    ],
    quiz: [
      {
        prompt: 'The long meeting left everyone feeling ___.',
        options: ['exhausted', 'exhausting'],
        correctIndex: 0,
        explanationVi: 'Mọi người cảm thấy mệt → dùng "-ed" (exhausted).',
      },
      {
        prompt: 'That short story was surprisingly ___.',
        options: ['reassured', 'reassuring'],
        correctIndex: 1,
        explanationVi: 'Câu chuyện mang lại cảm giác yên tâm → dùng "-ing" (reassuring).',
      },
    ],
  },
  {
    id: 'polite-requests',
    title: 'Nói lịch sự nhưng vẫn tự nhiên',
    level: 'B2',
    tag: 'Sắc thái',
    summaryVi: 'Người bản xứ ít khi nói "Please give me..." hay "I want..." trực diện.',
    commonMistakeVi: 'Dùng mệnh lệnh ngắn nghe hơi cộc trong ngữ cảnh lịch sự.',
    naturalExample: {
      wrong: 'Give me the report before Friday.',
      right: 'Could you send over the report before Friday?',
      why: 'Dùng "Could you..." hoặc "Would you mind..." tạo cảm giác hợp tác và dễ chịu.',
    },
    points: [
      'Gọi đồ / nhờ nhẹ: "Could I grab..." / "Could you...?"',
      'Gợi ý mềm mại: "Maybe we could..." / "How about...?"',
      'Từ chối khéo: "I’d love to, though my schedule is tight."',
    ],
    quiz: [
      {
        prompt: 'Chọn câu tự nhiên nhất khi gọi cà phê:',
        options: [
          'Give me one iced coffee.',
          'Could I grab an iced coffee, please?',
          'I need you make iced coffee.',
        ],
        correctIndex: 1,
        explanationVi: '"Could I grab..., please?" nghe rất tự nhiên và lịch sự.',
      },
    ],
  },
  {
    id: 'make-vs-do',
    title: 'Phân biệt nhanh make và do',
    level: 'A2',
    tag: 'Lỗi hay gặp',
    summaryVi: 'Tiếng Việt đều dịch là "làm", nên rất dễ nói nhầm "do a mistake".',
    commonMistakeVi: 'Dùng "make homework" hoặc "do a decision".',
    naturalExample: {
      wrong: 'I need to make my homework before I make a decision.',
      right: 'I need to do my homework before I make a decision.',
      why: '"make" = tạo ra kết quả/quyết định; "do" = thực hiện nhiệm vụ/việc thường ngày.',
    },
    points: [
      'make → a mistake, a decision, progress, coffee, a plan.',
      'do → homework, housework, exercise, a favor, your best.',
    ],
    quiz: [
      {
        prompt: 'Everyone ___ mistakes when learning a new language.',
        options: ['makes', 'does'],
        correctIndex: 0,
        explanationVi: 'Cụm cố định luôn là "make mistakes".',
      },
      {
        prompt: 'Could you ___ me a quick favor?',
        options: ['make', 'do'],
        correctIndex: 1,
        explanationVi: 'Nhờ ai giúp dùng "do someone a favor".',
      },
    ],
  },
  {
    id: 'say-tell-speak-talk',
    title: 'say / tell / speak / talk khác nhau ra sao?',
    level: 'A2',
    tag: 'Vietlish',
    summaryVi: 'Dùng sai tân ngữ sau "say" và "tell" là lỗi cực phổ biến.',
    commonMistakeVi: 'Nói "He said me that..." thay vì "He told me that...".',
    naturalExample: {
      wrong: 'She said me she would arrive late.',
      right: 'She told me she would arrive late.',
      why: '"tell" đi trực tiếp với người nghe (tell me). "say" đi với lời nói (say that...).',
    },
    points: [
      'say + (to someone) + nội dung.',
      'tell + someone + nội dung.',
      'speak + ngôn ngữ / talk + about + chủ đề.',
    ],
    quiz: [
      {
        prompt: 'He ___ me about the new schedule.',
        options: ['said', 'told', 'spoke'],
        correctIndex: 1,
        explanationVi: 'Có tân ngữ "me" ngay sau động từ → dùng "told".',
      },
    ],
  },
  {
    id: 'used-to-forms',
    title: 'Phân biệt used to & be used to',
    level: 'B1',
    tag: 'Ngữ pháp',
    summaryVi: 'Chỉ khác nhau 1 từ "be/get" nhưng nghĩa đổi hoàn toàn.',
    commonMistakeVi: 'Nói "I am used to wake up early" (thiếu V-ing).',
    naturalExample: {
      wrong: 'I am used to drink black coffee now.',
      right: 'I am used to drinking black coffee now.',
      why: '"be/get used to" = quen với việc gì → luôn cộng V-ing hoặc danh từ.',
    },
    points: [
      'used to + V: đã từng (thói quen cũ, nay bỏ rồi).',
      'be used to + V-ing: đã quen với việc gì.',
      'get used to + V-ing: đang dần quen với việc gì.',
    ],
    quiz: [
      {
        prompt: 'I ___ live in Da Nang when I was a kid.',
        options: ['used to', 'am used to'],
        correctIndex: 0,
        explanationVi: 'Kể việc đã từng xảy ra trong quá khứ → "used to + V".',
      },
    ],
  },
  {
    id: 'articles-a-an-the',
    title: 'Mẹo dùng a / an / the tự nhiên',
    level: 'A2',
    tag: 'Giao tiếp',
    summaryVi: 'Không cần học thuộc 20 quy tắc — chỉ cần nhớ "mới nhắc hay đã rõ".',
    commonMistakeVi: 'Quên mạo từ trước danh từ đếm được số ít: "I bought new phone."',
    naturalExample: {
      wrong: 'I bought book yesterday. Book is really good.',
      right: 'I bought a book yesterday. The book is really good.',
      why: 'Lần đầu nhắc → a/an. Nhắc lại hoặc cả 2 đều biết → the.',
    },
    points: [
      'a/an: một cái bất kỳ, nhắc lần đầu.',
      'the: cái cụ thể cả 2 người đều biết (the door, the sun).',
      'Không dùng: nói chung số nhiều (I love cats).',
    ],
    quiz: [
      {
        prompt: 'Could you close ___ window? It is getting cold.',
        options: ['a', 'an', 'the'],
        correctIndex: 2,
        explanationVi: 'Cả 2 người đều biết cửa sổ nào → dùng "the".',
      },
    ],
  },
  {
    id: 'conditionals-quick',
    title: 'Câu điều kiện loại 1 & 2 đời thường',
    level: 'B1',
    tag: 'Ngữ pháp',
    summaryVi: 'Dùng đúng để nói về kế hoạch thật vs giả định vui.',
    commonMistakeVi: 'Dùng "If I will have time..." (thừa will ở vế if).',
    naturalExample: {
      wrong: 'If it will rain, we will stay home.',
      right: 'If it rains, we will stay home.',
      why: 'Trong mệnh đề "If" loại 1 luôn dùng hiện tại đơn.',
    },
    points: [
      'Loại 1 (có thể xảy ra): If + hiện tại đơn, will + V.',
      'Loại 2 (giả định): If + quá khứ đơn, would + V.',
    ],
    quiz: [
      {
        prompt: 'If I ___ more free time, I would learn Japanese.',
        options: ['have', 'had', 'will have'],
        correctIndex: 1,
        explanationVi: 'Giả định không có thật ở hiện tại → loại 2 (had... would).',
      },
    ],
  },
  {
    id: 'prepositions-depend-listen',
    title: 'Giới từ hay quên: depend on, listen to, good at',
    level: 'B1',
    tag: 'Lỗi hay gặp',
    summaryVi: 'Dịch sát tiếng Việt dễ bỏ mất giới từ hoặc dùng sai.',
    commonMistakeVi: 'Nói "listen music", "depend of", "married with".',
    naturalExample: {
      wrong: 'I listen music every night before bed.',
      right: 'I listen to music every night before bed.',
      why: 'Học luôn thành cụm cố định: listen to, depend on, good at, married to.',
    },
    points: [
      'listen TO music · wait FOR someone.',
      'depend ON · focus ON · spend time ON.',
      'good AT · interested IN · afraid OF.',
    ],
    quiz: [
      {
        prompt: 'Our weekend plan depends ___ the weather.',
        options: ['of', 'on', 'in'],
        correctIndex: 1,
        explanationVi: 'Cụm cố định luôn là "depend on".',
      },
    ],
  },
];
