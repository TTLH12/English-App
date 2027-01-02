import type { CEFRLevel, GrammarQuestion } from '../types';

export type TenseGroup = 'Hiện tại' | 'Quá khứ' | 'Tương lai';

export interface TenseLesson {
  id: string;
  group: TenseGroup;
  nameEn: string;
  nameVi: string;
  level: CEFRLevel;
  usageVi: string;
  formula: {
    affirmative: string;
    negative: string;
    question: string;
  };
  signals: string[];
  examples: Array<{ en: string; vi: string }>;
  mistakeVi: string;
  quiz: GrammarQuestion;
}

export const ENGLISH_TENSES: TenseLesson[] = [
  // ===== HIỆN TẠI (4 thì) =====
  {
    id: 'present-simple',
    group: 'Hiện tại',
    nameEn: 'Present Simple',
    nameVi: 'Hiện tại đơn',
    level: 'A1',
    usageVi: 'Diễn tả thói quen lặp lại, sự thật hiển nhiên, lịch trình cố định.',
    formula: {
      affirmative: 'S + V(s/es)',
      negative: 'S + do/does not + V',
      question: 'Do/Does + S + V?',
    },
    signals: ['always', 'usually', 'often', 'every day', 'rarely'],
    examples: [
      { en: 'I usually grab a coffee in the morning.', vi: 'Mình thường mua cà phê vào buổi sáng.' },
      { en: 'She studies English for twenty minutes every night.', vi: 'Cô ấy học tiếng Anh 20 phút mỗi tối.' },
      { en: 'The train leaves at 7:30 AM.', vi: 'Chuyến tàu khởi hành lúc 7h30 sáng.' },
    ],
    mistakeVi: 'Quên thêm "-s/-es" khi chủ ngữ là he/she/it ("She study" → "She studies").',
    quiz: {
      prompt: 'Minh ___ to work by motorbike every day.',
      options: ['commute', 'commutes', 'commuting'],
      correctIndex: 1,
      explanationVi: 'Chủ ngữ số ít "Minh" + thói quen lặp lại → thêm "-s" (commutes).',
    },
  },
  {
    id: 'present-continuous',
    group: 'Hiện tại',
    nameEn: 'Present Continuous',
    nameVi: 'Hiện tại tiếp diễn',
    level: 'A1',
    usageVi: 'Hành động đang diễn ra ngay lúc nói, hoặc kế hoạch gần đã sắp xếp.',
    formula: {
      affirmative: 'S + am/is/are + V-ing',
      negative: 'S + am/is/are not + V-ing',
      question: 'Am/Is/Are + S + V-ing?',
    },
    signals: ['now', 'right now', 'at the moment', 'look!', 'listen!'],
    examples: [
      { en: 'I am reading a short story right now.', vi: 'Ngay lúc này mình đang đọc một truyện ngắn.' },
      { en: 'We are meeting the client tomorrow morning.', vi: 'Sáng mai tụi mình có lịch gặp khách hàng.' },
      { en: 'She is getting much more comfortable speaking aloud.', vi: 'Bạn ấy đang nói thành tiếng tự tin hơn nhiều.' },
    ],
    mistakeVi: 'Dùng thì tiếp diễn cho động từ chỉ trạng thái như "know, like, understand".',
    quiz: {
      prompt: 'Please be quiet — they ___ an important call right now.',
      options: ['have', 'are having', 'had'],
      correctIndex: 1,
      explanationVi: 'Có dấu hiệu "right now" → dùng hiện tại tiếp diễn (are having).',
    },
  },
  {
    id: 'present-perfect',
    group: 'Hiện tại',
    nameEn: 'Present Perfect',
    nameVi: 'Hiện tại hoàn thành',
    level: 'A2',
    usageVi: 'Việc đã xảy ra trong quá khứ nhưng còn kết quả/liên quan tới hiện tại, hoặc trải nghiệm.',
    formula: {
      affirmative: 'S + have/has + V3/ed',
      negative: 'S + have/has not + V3/ed',
      question: 'Have/Has + S + V3/ed?',
    },
    signals: ['already', 'yet', 'just', 'since', 'for', 'ever', 'never'],
    examples: [
      { en: 'I have already finished my daily review.', vi: 'Mình đã ôn xong bài hôm nay rồi.' },
      { en: 'She has lived in Hanoi for three years.', vi: 'Bạn ấy đã sống ở Hà Nội được ba năm.' },
      { en: 'Have you ever tried shadowing practice?', vi: 'Bạn đã từng thử luyện nhại giọng chưa?' },
    ],
    mistakeVi: 'Dùng kèm mốc quá khứ cụ thể ("I have seen him yesterday" → phải dùng "I saw him yesterday").',
    quiz: {
      prompt: 'I ___ a sore throat since yesterday morning.',
      options: ['have', 'had', 'have had'],
      correctIndex: 2,
      explanationVi: 'Kéo dài từ quá khứ đến hiện tại ("since") → dùng hiện tại hoàn thành.',
    },
  },
  {
    id: 'present-perfect-continuous',
    group: 'Hiện tại',
    nameEn: 'Present Perfect Continuous',
    nameVi: 'Hiện tại hoàn thành tiếp diễn',
    level: 'B1',
    usageVi: 'Nhấn mạnh quá trình kéo dài liên tục từ quá khứ tới ngay bây giờ.',
    formula: {
      affirmative: 'S + have/has + been + V-ing',
      negative: 'S + have/has not + been + V-ing',
      question: 'Have/Has + S + been + V-ing?',
    },
    signals: ['for all morning', 'since', 'lately', 'recently', 'how long'],
    examples: [
      { en: 'I have been practicing speaking for two weeks.', vi: 'Mình đã luyện nói liên tục được hai tuần rồi.' },
      { en: 'It has been raining since noon.', vi: 'Trời mưa suốt từ trưa đến giờ.' },
      { en: 'You look tired — have you been working late?', vi: 'Trông bạn mệt — dạo này bạn làm khuya hả?' },
    ],
    mistakeVi: 'Nhầm với hiện tại hoàn thành khi muốn nhấn mạnh sự liên tục/thời lượng.',
    quiz: {
      prompt: 'She ___ English non-stop for two hours.',
      options: ['has been studying', 'studied', 'is study'],
      correctIndex: 0,
      explanationVi: 'Nhấn mạnh khoảng thời gian liên tục "for two hours" tới hiện tại.',
    },
  },

  // ===== QUÁ KHỨ (4 thì) =====
  {
    id: 'past-simple',
    group: 'Quá khứ',
    nameEn: 'Past Simple',
    nameVi: 'Quá khứ đơn',
    level: 'A1',
    usageVi: 'Sự việc đã xảy ra và kết thúc hoàn toàn tại một mốc thời gian trong quá khứ.',
    formula: {
      affirmative: 'S + V2/ed',
      negative: 'S + did not + V',
      question: 'Did + S + V?',
    },
    signals: ['yesterday', 'last week', 'ago', 'in 2020'],
    examples: [
      { en: 'We went to a quiet bookstore yesterday.', vi: 'Hôm qua tụi mình ghé một hiệu sách yên tĩnh.' },
      { en: 'I missed the bus this morning.', vi: 'Sáng nay mình lỡ chuyến xe buýt.' },
      { en: 'Did you enjoy the weekend trip?', vi: 'Chuyến đi cuối tuần vừa rồi vui không?' },
    ],
    mistakeVi: 'Đã có "did/didn’t" nhưng vẫn chia động từ V2 ("Did you went?" → "Did you go?").',
    quiz: {
      prompt: 'I ___ a great podcast on the train last night.',
      options: ['find', 'found', 'have found'],
      correctIndex: 1,
      explanationVi: 'Có mốc quá khứ rõ ràng "last night" → dùng quá khứ đơn (found).',
    },
  },
  {
    id: 'past-continuous',
    group: 'Quá khứ',
    nameEn: 'Past Continuous',
    nameVi: 'Quá khứ tiếp diễn',
    level: 'A2',
    usageVi: 'Hành động đang diễn ra tại một thời điểm cụ thể trong quá khứ, hoặc bị việc khác cắt ngang.',
    formula: {
      affirmative: 'S + was/were + V-ing',
      negative: 'S + was/were not + V-ing',
      question: 'Was/Were + S + V-ing?',
    },
    signals: ['while', 'when', 'at 8 PM yesterday', 'at that time'],
    examples: [
      { en: 'I was walking home when it started to rain.', vi: 'Mình đang đi bộ về nhà thì trời đổ mưa.' },
      { en: 'At 9 PM last night, she was reviewing flashcards.', vi: '9 giờ tối qua, bạn ấy đang ôn flashcard.' },
      { en: 'They were talking quietly by the window.', vi: 'Họ đang trò chuyện nhỏ nhẹ bên cửa sổ.' },
    ],
    mistakeVi: 'Chia cả 2 vế cùng quá khứ đơn khi 1 hành động đang diễn ra làm nền.',
    quiz: {
      prompt: 'When you called, I ___ dinner.',
      options: ['cooked', 'was cooking', 'am cooking'],
      correctIndex: 1,
      explanationVi: 'Cuộc gọi xen vào hành động đang diễn ra → dùng quá khứ tiếp diễn.',
    },
  },
  {
    id: 'past-perfect',
    group: 'Quá khứ',
    nameEn: 'Past Perfect',
    nameVi: 'Quá khứ hoàn thành',
    level: 'B1',
    usageVi: 'Diễn tả hành động đã hoàn tất trước một hành động/mốc thời gian khác trong quá khứ.',
    formula: {
      affirmative: 'S + had + V3/ed',
      negative: 'S + had not + V3/ed',
      question: 'Had + S + V3/ed?',
    },
    signals: ['before', 'after', 'by the time', 'already'],
    examples: [
      { en: 'By the time we arrived, the train had already left.', vi: 'Lúc tụi mình tới thì tàu đã chạy rồi.' },
      { en: 'She realized she had left her notebook at the cafe.', vi: 'Cô ấy nhận ra mình đã để quên sổ ở quán.' },
      { en: 'After he had finished work, he went for a run.', vi: 'Sau khi xong việc, anh ấy đi chạy bộ.' },
    ],
    mistakeVi: 'Dùng quá khứ hoàn thành khi chỉ có 1 sự việc đơn lẻ (chỉ cần quá khứ đơn).',
    quiz: {
      prompt: 'The meeting ___ before I got to the office.',
      options: ['started', 'had started', 'has started'],
      correctIndex: 1,
      explanationVi: 'Hành động xảy ra trước một mốc quá khứ khác → dùng "had started".',
    },
  },
  {
    id: 'past-perfect-continuous',
    group: 'Quá khứ',
    nameEn: 'Past Perfect Continuous',
    nameVi: 'Quá khứ hoàn thành tiếp diễn',
    level: 'B2',
    usageVi: 'Nhấn mạnh quá trình kéo dài liên tục trước một thời điểm trong quá khứ.',
    formula: {
      affirmative: 'S + had + been + V-ing',
      negative: 'S + had not + been + V-ing',
      question: 'Had + S + been + V-ing?',
    },
    signals: ['for ... before', 'until', 'all day before'],
    examples: [
      { en: 'He had been waiting for an hour before the bus came.', vi: 'Anh ấy đã chờ suốt 1 tiếng trước khi xe buýt tới.' },
      { en: 'They were tired because they had been traveling all day.', vi: 'Họ mệt vì đã di chuyển suốt cả ngày.' },
      { en: 'I had been practicing for weeks before my breakthrough.', vi: 'Mình đã luyện nhiều tuần trước khi có bước đột phá.' },
    ],
    mistakeVi: 'Thì này ít dùng trong giao tiếp nhanh, ưu tiên dùng khi kể chuyện cần rõ thời lượng.',
    quiz: {
      prompt: 'She ___ for thirty minutes when the interview started.',
      options: ['had been waiting', 'is waiting', 'waits'],
      correctIndex: 0,
      explanationVi: 'Quá trình kéo dài trước một mốc quá khứ ("started") → had been waiting.',
    },
  },

  // ===== TƯƠNG LAI (4 thì) =====
  {
    id: 'future-simple',
    group: 'Tương lai',
    nameEn: 'Future Simple',
    nameVi: 'Tương lai đơn',
    level: 'A1',
    usageVi: 'Quyết định nảy ra ngay lúc nói, lời hứa, đề nghị hoặc dự đoán không có căn cứ rõ.',
    formula: {
      affirmative: 'S + will + V',
      negative: 'S + will not (won’t) + V',
      question: 'Will + S + V?',
    },
    signals: ['tomorrow', 'next week', 'soon', 'I think', 'probably'],
    examples: [
      { en: 'Don’t worry, we will figure it out together.', vi: 'Đừng lo, tụi mình sẽ cùng tìm ra cách thôi.' },
      { en: 'I will send you a summary email after the call.', vi: 'Mình sẽ gửi email tóm tắt cho bạn sau cuộc gọi.' },
      { en: 'Wait a second — I will grab my coat.', vi: 'Chờ xíu — mình lấy áo khoác đã.' },
    ],
    mistakeVi: 'Dùng "will" sau "when/if/before/after" trong mệnh đề thời gian ("when I will arrive" → "when I arrive").',
    quiz: {
      prompt: 'I think it ___ sunny tomorrow morning.',
      options: ['is', 'will be', 'was'],
      correctIndex: 1,
      explanationVi: 'Dự đoán với "I think" → dùng tương lai đơn (will be).',
    },
  },
  {
    id: 'future-continuous',
    group: 'Tương lai',
    nameEn: 'Future Continuous',
    nameVi: 'Tương lai tiếp diễn',
    level: 'B1',
    usageVi: 'Hành động sẽ đang diễn ra tại một thời điểm cụ thể trong tương lai.',
    formula: {
      affirmative: 'S + will + be + V-ing',
      negative: 'S + will not + be + V-ing',
      question: 'Will + S + be + V-ing?',
    },
    signals: ['at this time tomorrow', 'at 8 PM tonight', 'soon'],
    examples: [
      { en: 'This time tomorrow, I will be flying to Da Nang.', vi: 'Giờ này ngày mai mình sẽ đang bay đi Đà Nẵng.' },
      { en: 'We will be waiting for you near the main gate.', vi: 'Tụi mình sẽ đang chờ bạn gần cổng chính.' },
      { en: 'Will you be joining the meeting later?', vi: 'Lát nữa bạn có tham gia cuộc họp không?' },
    ],
    mistakeVi: 'Quên "be" sau "will" ("I will working" → "I will be working").',
    quiz: {
      prompt: 'At 8 PM tonight, I ___ with my study group.',
      options: ['will be practicing', 'will practice', 'practiced'],
      correctIndex: 0,
      explanationVi: 'Có mốc giờ cụ thể trong tương lai ("At 8 PM tonight") → tương lai tiếp diễn.',
    },
  },
  {
    id: 'future-perfect',
    group: 'Tương lai',
    nameEn: 'Future Perfect',
    nameVi: 'Tương lai hoàn thành',
    level: 'B2',
    usageVi: 'Hành động sẽ hoàn tất TRƯỚC một mốc thời gian trong tương lai.',
    formula: {
      affirmative: 'S + will + have + V3/ed',
      negative: 'S + will not + have + V3/ed',
      question: 'Will + S + have + V3/ed?',
    },
    signals: ['by tomorrow', 'by next month', 'by the end of', 'by the time'],
    examples: [
      { en: 'By Friday, we will have finished the whole deck.', vi: 'Trước thứ Sáu, tụi mình sẽ hoàn thành cả bộ từ này.' },
      { en: 'I will have saved enough money by next year.', vi: 'Tới năm sau mình sẽ tiết kiệm đủ tiền.' },
      { en: 'Will you have read the chapter before class?', vi: 'Bạn sẽ đọc xong chương đó trước giờ học chứ?' },
    ],
    mistakeVi: 'Nhớ luôn có "have + V3" sau "will" kể cả chủ ngữ he/she/it.',
    quiz: {
      prompt: 'By 6 PM, I ___ all the emails.',
      options: ['will send', 'will have sent', 'have sent'],
      correctIndex: 1,
      explanationVi: 'Hoàn tất trước mốc tương lai "By 6 PM" → tương lai hoàn thành.',
    },
  },
  {
    id: 'future-perfect-continuous',
    group: 'Tương lai',
    nameEn: 'Future Perfect Continuous',
    nameVi: 'Tương lai hoàn thành tiếp diễn',
    level: 'C1',
    usageVi: 'Nhấn mạnh hành động sẽ diễn ra liên tục được bao lâu tính tới một mốc tương lai.',
    formula: {
      affirmative: 'S + will + have been + V-ing',
      negative: 'S + will not + have been + V-ing',
      question: 'Will + S + have been + V-ing?',
    },
    signals: ['for ... by', 'by next year ... for'],
    examples: [
      { en: 'By June, I will have been learning English for two years.', vi: 'Tới tháng Sáu, mình sẽ đã học tiếng Anh liên tục được hai năm.' },
      { en: 'At noon, she will have been coding for four straight hours.', vi: 'Tới trưa, cô ấy sẽ đã code liên tục 4 tiếng.' },
      { en: 'By the time we land, we will have been flying for ten hours.', vi: 'Lúc hạ cánh, tụi mình sẽ đã bay được mười tiếng rồi.' },
    ],
    mistakeVi: 'Thì nâng cao — chỉ cần nhớ công thức "will have been + V-ing" cho bài viết học thuật hoặc IELTS.',
    quiz: {
      prompt: 'By next month, he ___ here for five years.',
      options: ['will have been working', 'is working', 'worked'],
      correctIndex: 0,
      explanationVi: 'Kết hợp mốc "By next month" + thời lượng "for five years".',
    },
  },
];
