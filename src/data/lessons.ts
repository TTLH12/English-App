import type { ReadingLesson } from '../types';

export const READING_LESSONS: ReadingLesson[] = [
  // ===== A1 =====
  {
    id: 'quiet-morning-coffee',
    title: 'Buổi sáng yên tĩnh ở quán quen',
    subtitle: 'Nhịp sống chậm, từ vựng gọi đồ và thói quen buổi sáng tự nhiên.',
    level: 'A1',
    category: 'Đời sống',
    durationLabel: '2 phút đọc',
    sentences: [
      { en: 'I usually wake up early and grab a coffee in the morning.', vi: 'Mình thường dậy sớm và ghé mua một ly cà phê vào buổi sáng.' },
      { en: 'There is a quiet table by the window where I can read for ten minutes.', vi: 'Có một bàn yên tĩnh ngay cạnh cửa sổ nơi mình có thể đọc khoảng mười phút.' },
      { en: 'Reading every day is a simple habit that keeps my mind calm.', vi: 'Đọc sách mỗi ngày là một thói quen đơn giản giúp đầu óc mình nhẹ nhàng hơn.' },
      { en: 'My schedule is busy later, so this short break really matters.', vi: 'Lịch lát nữa khá bận, nên khoảng nghỉ ngắn này thực sự rất quý.' },
    ],
  },
  {
    id: 'weekend-market',
    title: 'Đi chợ cuối tuần',
    subtitle: 'Từ vựng mua trái cây, hỏi giá và trò chuyện thân thiện.',
    level: 'A1',
    category: 'Đời sống',
    durationLabel: '2 phút đọc',
    sentences: [
      { en: 'Every Sunday morning, I walk to the local market near my house.', vi: 'Mỗi sáng Chủ nhật, mình đi bộ ra khu chợ gần nhà.' },
      { en: 'The fresh fruit looks bright, and the prices are very affordable.', vi: 'Trái cây tươi trông rất bắt mắt và giá lại rất hợp lý.' },
      { en: 'I buy some oranges, green vegetables, and warm bread for lunch.', vi: 'Mình mua ít cam, rau xanh và bánh mì nóng cho bữa trưa.' },
      { en: 'The seller always smiles and tells me to have a great day.', vi: 'Cô bán hàng lúc nào cũng cười và chúc mình một ngày vui vẻ.' },
    ],
  },
  {
    id: 'my-study-desk',
    title: 'Góc học tập gọn gàng',
    subtitle: 'Miêu tả đồ dùng quen thuộc và cách tạo cảm hứng học mỗi tối.',
    level: 'A1',
    category: 'Đời sống',
    durationLabel: '2 phút đọc',
    sentences: [
      { en: 'I keep my study desk simple with only a lamp, a notebook, and a pen.', vi: 'Mình giữ bàn học đơn giản với chỉ một chiếc đèn, cuốn sổ và cây bút.' },
      { en: 'When my desk is clean, it is much easier to focus on my homework.', vi: 'Khi bàn gọn gàng, việc tập trung làm bài dễ hơn nhiều.' },
      { en: 'Every night, I write down five new English words before I sleep.', vi: 'Mỗi tối, mình viết lại năm từ tiếng Anh mới trước khi ngủ.' },
      { en: 'Small steps help me feel proud and ready for tomorrow.', vi: 'Những bước nhỏ giúp mình thấy tự hào và sẵn sàng cho ngày mai.' },
    ],
  },

  // ===== A2 =====
  {
    id: 'catching-up-after-work',
    title: 'Hàn huyên cùng bạn cũ sau giờ làm',
    subtitle: 'Cách dùng cụm động từ tự nhiên như "catch up" và "figure out".',
    level: 'A2',
    category: 'Hội thoại',
    durationLabel: '3 phút đọc',
    sentences: [
      { en: 'My morning commute had a slight delay because of the rain.', vi: 'Sáng nay mình đi làm hơi trễ một chút vì trời mưa.' },
      { en: 'At noon, I met an old friend to catch up and recommend a new noodle shop.', vi: 'Buổi trưa mình gặp lại một người bạn cũ để hỏi thăm và rủ ghé quán bún mới.' },
      { en: 'I did not notice how fast time went until we glanced at our phones.', vi: 'Mình không để ý thời gian trôi nhanh thế nào cho tới khi tụi mình nhìn điện thoại.' },
      { en: 'We still had a tight deadline, but we managed to figure it out together.', vi: 'Dù hạn chót vẫn khá gấp, tụi mình vẫn xoay sở tìm ra cách cùng nhau.' },
    ],
  },
  {
    id: 'first-train-trip',
    title: 'Chuyến đi tàu đầu tiên',
    subtitle: 'Ngữ cảnh hỏi đường, ngắm cảnh và ghi lại kỷ niệm du lịch.',
    level: 'A2',
    category: 'Câu chuyện',
    durationLabel: '3 phút đọc',
    sentences: [
      { en: 'Last month, I took an early train to the coast for a weekend trip.', vi: 'Tháng trước, mình đi chuyến tàu sớm ra biển cho kỳ nghỉ cuối tuần.' },
      { en: 'I asked for a window seat so I could watch the green hills pass by.', vi: 'Mình xin ghế cạnh cửa sổ để ngắm những ngọn đồi xanh lướt qua.' },
      { en: 'A friendly traveler sitting across from me shared some local snacks.', vi: 'Một bạn khách dễ mến ngồi đối diện đã mời mình ít đồ ăn vặt địa phương.' },
      { en: 'By the time we arrived, I felt relaxed and ready to explore the town.', vi: 'Khi tàu tới nơi, mình thấy rất thư giãn và háo hức khám phá thị trấn.' },
    ],
  },
  {
    id: 'rainy-day-plan',
    title: 'Thay đổi kế hoạch vì trời mưa',
    subtitle: 'Dùng các cụm câu linh hoạt khi lịch hẹn bị ảnh hưởng.',
    level: 'A2',
    category: 'Hội thoại',
    durationLabel: '3 phút đọc',
    sentences: [
      { en: 'We planned to ride bicycles around the lake this afternoon.', vi: 'Chiều nay tụi mình định đạp xe quanh hồ.' },
      { en: 'However, dark clouds rolled in quickly and it started pouring.', vi: 'Tuy nhiên, mây đen kéo tới rất nhanh và trời bắt đầu mưa to.' },
      { en: 'Instead of canceling, I suggested visiting a cozy bookstore downtown.', vi: 'Thay vì hủy hẹn, mình gợi ý ghé một hiệu sách ấm cúng ở trung tâm.' },
      { en: 'It turned out to be an even better way to spend a rainy Saturday.', vi: 'Hóa ra đó lại là cách tuyệt hơn nữa để tận hưởng một thứ Bảy mưa.' },
    ],
  },

  // ===== B1 =====
  {
    id: 'sustainable-learning-pace',
    title: 'Học ít nhưng đều đặn',
    subtitle: 'Góc nhìn thực tế về cách vượt qua cảm giác ngợp khi học ngoại ngữ.',
    level: 'B1',
    category: 'Câu chuyện',
    durationLabel: '4 phút đọc',
    sentences: [
      { en: 'It is normal to feel overwhelmed when you try to memorize too many words at once.', vi: 'Cảm thấy choáng ngợp khi cố học thuộc quá nhiều từ cùng lúc là điều hoàn toàn bình thường.' },
      { en: 'A more straightforward approach is to pick a flexible daily goal you can actually keep.', vi: 'Một cách tiếp cận rõ ràng hơn là chọn mục tiêu ngày linh hoạt mà bạn thực sự duy trì được.' },
      { en: 'From my perspective, staying consistent matters far more than studying for hours once a week.', vi: 'Theo góc nhìn của mình, học đều đặn quan trọng hơn hẳn việc dồn nhiều tiếng một lần mỗi tuần.' },
      { en: 'It turned out that ten calm minutes before bed brought my biggest breakthrough.', vi: 'Hóa ra mười phút nhẹ nhàng trước khi ngủ lại mang tới bước đột phá lớn nhất cho mình.' },
    ],
  },
  {
    id: 'learning-from-mistakes',
    title: 'Đừng sợ nói sai trước người khác',
    subtitle: 'Tâm lý học giao tiếp và cụm từ diễn tả sự tự tin.',
    level: 'B1',
    category: 'Câu chuyện',
    durationLabel: '4 phút đọc',
    sentences: [
      { en: 'Many learners wait until their grammar is perfect before speaking out loud.', vi: 'Nhiều người học cứ chờ ngữ pháp thật hoàn hảo rồi mới dám nói thành tiếng.' },
      { en: 'In reality, making small mistakes is the fastest way to notice your weak spots.', vi: 'Thực tế, nói sai một chút lại là cách nhanh nhất để nhận ra điểm yếu của bản thân.' },
      { en: 'Once you stop feeling awkward about errors, conversations become far more enjoyable.', vi: 'Khi bạn hết thấy ngượng vì lỗi sai, các cuộc trò chuyện sẽ thú vị hơn rất nhiều.' },
      { en: 'Most listeners care about your message and warmth, not textbook perfection.', vi: 'Đa số người nghe quan tâm tới ý bạn muốn nói và sự thiện chí hơn là độ chuẩn sách giáo khoa.' },
    ],
  },
  {
    id: 'teamwork-standup',
    title: 'Một buổi họp ngắn hiệu quả',
    subtitle: 'Cách trao đổi công việc mạch lạc và giữ tinh thần tích cực trong nhóm.',
    level: 'B1',
    category: 'Công việc',
    durationLabel: '4 phút đọc',
    sentences: [
      { en: 'Every morning at nine, our small team holds a ten-minute standup meeting.', vi: 'Mỗi sáng lúc 9 giờ, nhóm nhỏ của tụi mình có một buổi họp nhanh mười phút.' },
      { en: 'Each person shares yesterday’s progress, today’s top priority, and any blockers.', vi: 'Mỗi người chia sẻ tiến độ hôm qua, ưu tiên hàng đầu hôm nay và những vướng mắc.' },
      { en: 'When someone flags a delay early, the whole team can adjust smoothly.', vi: 'Khi có ai báo trễ sớm, cả nhóm có thể điều chỉnh kế hoạch rất êm.' },
      { en: 'Keeping updates concise saves everyone’s time and reduces unnecessary stress.', vi: 'Cập nhật ngắn gọn giúp tiết kiệm thời gian cho mọi người và giảm căng thẳng không cần thiết.' },
    ],
  },

  // ===== B2 =====
  {
    id: 'art-of-subtle-design',
    title: 'Vẻ đẹp của sự tinh giản',
    subtitle: 'Từ vựng B2–C1 về thiết kế, sự đánh đổi và thói quen bền vững.',
    level: 'B2',
    category: 'Công việc',
    durationLabel: '4 phút đọc',
    sentences: [
      { en: 'Every thoughtful product involves a subtle trade-off between features and clarity.', vi: 'Mỗi sản phẩm được đầu tư kỹ đều có sự đánh đổi tinh tế giữa tính năng và sự rõ ràng.' },
      { en: 'When you implement an understated design, learners focus on nuance instead of noise.', vi: 'Khi áp dụng thiết kế tinh giản, người học tập trung vào sắc thái thay vì sự rối mắt.' },
      { en: 'A resilient and pragmatic habit is built through small, deliberate choices every day.', vi: 'Một thói quen bền bỉ và thực tế được tạo nên từ những lựa chọn nhỏ nhưng có chủ đích mỗi ngày.' },
      { en: 'Finding a sustainable rhythm is reassuring because motivation itself can be ephemeral.', vi: 'Tìm được nhịp đi bền vững thật yên tâm, bởi bản thân cảm hứng vốn rất chóng qua.' },
    ],
  },
  {
    id: 'deep-work-digital-age',
    title: 'Giữ sự tập trung giữa quá nhiều thông báo',
    subtitle: 'Từ vựng và cụm danh từ học thuật về năng suất làm việc sâu.',
    level: 'B2',
    category: 'Đời sống',
    durationLabel: '5 phút đọc',
    sentences: [
      { en: 'Constant notifications fragment our attention span and drain mental energy.', vi: 'Thông báo liên tục làm vụn sự tập trung và rút cạn năng lượng tinh thần của chúng ta.' },
      { en: 'Even a brief interruption can break your train of thought for several minutes.', vi: 'Chỉ một lần bị ngắt quãng ngắn cũng có thể làm đứt mạch suy nghĩ trong vài phút.' },
      { en: 'Scheduling a distraction-free block each morning builds long-term productivity.', vi: 'Dành ra một khoảng thời gian không bị làm phiền mỗi sáng tạo nên năng suất lâu dài.' },
      { en: 'Over time, protecting your focus feels less like discipline and more like peace of mind.', vi: 'Dần dần, bảo vệ sự tập trung không còn giống ép buộc mà mang lại cảm giác bình yên.' },
    ],
  },
  {
    id: 'cross-cultural-politeness',
    title: 'Sự lịch sự khác nhau giữa các nền văn hóa',
    subtitle: 'Cách diễn đạt tinh tế, tránh vô tình gây hiểu nhầm khi giao tiếp quốc tế.',
    level: 'B2',
    category: 'Hội thoại',
    durationLabel: '5 phút đọc',
    sentences: [
      { en: 'Direct translations often sound sharper in English than we originally intended.', vi: 'Dịch sát nghĩa từ tiếng Việt sang tiếng Anh thường nghe gắt hơn ý định ban đầu của chúng ta.' },
      { en: 'Softening a request with phrases like "Could you possibly" shows genuine respect.', vi: 'Làm mềm lời nhờ bằng những cụm như "Could you possibly" thể hiện sự tôn trọng chân thành.' },
      { en: 'Tone of voice and facial expression carry just as much nuance as vocabulary.', vi: 'Giọng điệu và nét mặt mang nhiều sắc thái chẳng kém gì vốn từ vựng.' },
      { en: 'Developing cultural awareness makes international teamwork noticeably smoother.', vi: 'Rèn sự tinh tế về văn hóa khiến làm việc nhóm quốc tế trôi chảy hơn rõ rệt.' },
    ],
  },

  // ===== C1 =====
  {
    id: 'power-of-active-recall',
    title: 'Tại sao chủ động gợi nhớ lại hiệu quả?',
    subtitle: 'Bài đọc học thuật ngắn về khoa học ghi nhớ và lặp lại ngắt quãng.',
    level: 'C1',
    category: 'Câu chuyện',
    durationLabel: '5 phút đọc',
    sentences: [
      { en: 'Passive re-reading creates a deceptive sense of mastery while fading quickly from memory.', vi: 'Đọc lại thụ động tạo cảm giác thành thạo giả tạo nhưng rất nhanh phai trong trí nhớ.' },
      { en: 'By contrast, active recall forces the brain to reconstruct knowledge from scratch.', vi: 'Ngược lại, chủ động gợi nhớ buộc não bộ tái tạo kiến thức từ đầu.' },
      { en: 'Pairing spaced repetition with meaningful context dramatically boosts retention.', vi: 'Kết hợp lặp lại ngắt quãng với ngữ cảnh giàu ý nghĩa giúp tăng khả năng ghi nhớ vượt trội.' },
      { en: 'Consistent retrieval practice ultimately bridges the gap between recognition and fluency.', vi: 'Luyện nhớ lại đều đặn cuối cùng sẽ thu hẹp khoảng cách giữa nhận biết mặt chữ và nói trôi chảy.' },
    ],
  },

  // ===== C2 =====
  {
    id: 'ephemeral-motivation',
    title: 'Nghệ thuật đi đường dài với ngôn ngữ',
    subtitle: 'Văn phong sâu lắng trình độ C2 về kỷ luật mềm và sự kiên nhẫn.',
    level: 'C2',
    category: 'Câu chuyện',
    durationLabel: '5 phút đọc',
    sentences: [
      { en: 'Initial enthusiasm is undeniably intoxicating, yet it remains inherently ephemeral.', vi: 'Sự hào hứng ban đầu quả thực rất cuốn hút, nhưng bản chất của nó lại sớm qua đi.' },
      { en: 'Those who attain eloquent command of a language rarely rely on sporadic bursts of willpower.', vi: 'Những người đạt tới khả năng diễn đạt sâu sắc hiếm khi dựa vào những đợt ý chí bùng phát nhất thời.' },
      { en: 'Instead, they weave ubiquitous, low-friction exposure into the quiet fabric of everyday life.', vi: 'Thay vào đó, họ đan cài việc tiếp xúc tự nhiên, nhẹ nhàng vào nhịp sống bình dị mỗi ngày.' },
      { en: 'Fluency arrives understatedly — not with fireworks, but as a calm shift in how you think.', vi: 'Sự trôi chảy đến một cách lặng lẽ — không phô trương, mà như một chuyển biến êm ái trong tư duy.' },
    ],
  },
];
