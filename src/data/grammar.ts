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
];
