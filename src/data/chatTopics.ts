import type { CEFRLevel } from '../types';

export type TopicCategory = 'Đời sống' | 'Du lịch' | 'Công việc' | 'Học tập' | 'Xã hội';

export interface ChatTopic {
  id: string;
  title: string;
  category: TopicCategory;
  level: CEFRLevel;
  partnerName: string;
  partnerRole: string;
  greeting: string;
  greetingVi: string;
  suggestions: string[];
  replies: Array<{
    keywords: string[];
    reply: string;
    vi: string;
    better?: string;
    tip?: string;
  }>;
  fallback: { reply: string; vi: string; better: string; tip: string };
}

export const TOPIC_CATEGORIES: Array<'Tất cả' | TopicCategory> = [
  'Tất cả',
  'Đời sống',
  'Du lịch',
  'Công việc',
  'Học tập',
  'Xã hội',
];

export const CHAT_TOPICS: ChatTopic[] = [
  // ===== ĐỜI SỐNG =====
  {
    id: 'everyday',
    title: 'Làm quen & Hỏi thăm',
    category: 'Đời sống',
    level: 'A1',
    partnerName: 'Hannah',
    partnerRole: 'Bạn cùng lớp',
    greeting: 'Hey! How is your day going so far?',
    greetingVi: 'Chào bạn! Hôm nay của bạn thế nào rồi?',
    suggestions: [
      'Pretty good! Just busy with work.',
      'Not bad, I grabbed a coffee this morning.',
      'A bit tired, honestly.',
    ],
    replies: [
      {
        keywords: ['good', 'fine', 'great', 'nice', 'well'],
        reply: 'Glad to hear that! Do you have any plans for the evening?',
        vi: 'Nghe vui quá! Tối nay bạn có kế hoạch gì chưa?',
      },
      {
        keywords: ['busy', 'work', 'study', 'exam'],
        reply: 'Sounds like a full day. Remember to take a short break!',
        vi: 'Nghe bận rộn thật đấy. Nhớ nghỉ ngắn một chút nhé!',
      },
      {
        keywords: ['tired', 'sleep', 'bad', 'stress'],
        reply: 'Hope you get some quiet time to rest tonight.',
        vi: 'Mong tối nay bạn có chút thời gian yên tĩnh để nghỉ ngơi.',
      },
      {
        keywords: ['coffee', 'tea', 'eat', 'lunch'],
        reply: 'Nice! There is a quiet cafe by the window on my street.',
        vi: 'Thích quá! Gần nhà mình có quán yên tĩnh cạnh cửa sổ.',
      },
    ],
    fallback: {
      reply: 'That makes sense! Tell me a little more about it.',
      vi: 'Nghe hợp lý đó! Kể thêm cho mình nghe nhé.',
      better: 'I am doing pretty well today, just catching up on a few things.',
      tip: 'Người bản xứ thường trả lời ngắn 1–2 câu rồi hỏi lại.',
    },
  },
  {
    id: 'coffee',
    title: 'Gọi đồ ở quán cà phê',
    category: 'Đời sống',
    level: 'A1',
    partnerName: 'Ben',
    partnerRole: 'Pha chế',
    greeting: 'Morning! What can I get started for you today?',
    greetingVi: 'Chào buổi sáng! Hôm nay mình làm món gì cho bạn nhé?',
    suggestions: [
      'Could I grab an iced coffee, please?',
      'One latte with less sugar, for here.',
      'What do you recommend?',
    ],
    replies: [
      {
        keywords: ['coffee', 'latte', 'tea', 'iced', 'sugar'],
        reply: 'Sure thing! Would you like that for here or to go?',
        vi: 'Được ngay! Bạn dùng tại quán hay mang đi?',
      },
      {
        keywords: ['here', 'stay', 'table'],
        reply: 'Great, there is a nice seat by the window. Anything else?',
        vi: 'Tuyệt, có chỗ đẹp gần cửa sổ đó. Bạn cần gì thêm không?',
      },
      {
        keywords: ['go', 'take away', 'takeaway'],
        reply: 'Got it! It will be ready in about two minutes.',
        vi: 'Rõ rồi! Đồ uống sẽ xong sau khoảng hai phút nhé.',
      },
      {
        keywords: ['recommend', 'best', 'popular'],
        reply: 'Our salted iced coffee is really popular in the morning. Want to try it?',
        vi: 'Cà phê muối đá bên mình rất được ưa chuộng buổi sáng. Bạn thử không?',
      },
    ],
    fallback: {
      reply: 'No problem! Just let me know if you want less sugar or ice.',
      vi: 'Không vấn đề gì! Cứ báo mình nếu muốn ít đường hoặc ít đá nhé.',
      better: 'Could I have an iced coffee with less sugar, please?',
      tip: 'Dùng "Could I have/grab..." nghe lịch sự hơn "Give me...".',
    },
  },
  {
    id: 'restaurant',
    title: 'Đặt bàn & Gọi món nhà hàng',
    category: 'Đời sống',
    level: 'A2',
    partnerName: 'Maya',
    partnerRole: 'Phục vụ bàn',
    greeting: 'Welcome in! Do you have a reservation, or a table for how many?',
    greetingVi: 'Chào mừng bạn! Bạn đặt bàn trước chưa hay cần bàn cho mấy người?',
    suggestions: [
      'A table for two, please.',
      'Could we see the menu first?',
      'Do you have any vegetarian dishes?',
    ],
    replies: [
      {
        keywords: ['two', 'three', 'four', 'table', 'one'],
        reply: 'Right this way! Here are your menus. Can I start you off with water?',
        vi: 'Mời đi lối này! Thực đơn của bạn đây. Bạn có muốn nước lọc trước không?',
      },
      {
        keywords: ['vegetarian', 'spicy', 'allergy', 'meat'],
        reply: 'Yes, our mushroom noodles and fresh spring rolls are marked on the menu.',
        vi: 'Có ạ, mì nấm và gỏi cuốn chay đều có đánh dấu trên thực đơn.',
      },
      {
        keywords: ['bill', 'check', 'pay', 'card'],
        reply: 'Of course! I will bring the check right over. Cash or card?',
        vi: 'Dạ ngay ạ! Mình mang hóa đơn ra liền. Bạn trả tiền mặt hay thẻ?',
      },
    ],
    fallback: {
      reply: 'Take your time! Wave me over whenever you are ready to order.',
      vi: 'Cứ xem thong thả nhé! Khi nào sẵn sàng gọi món thì gọi mình.',
      better: 'Could we have the check when you have a moment, please?',
      tip: 'Trong nhà hàng Mỹ dùng "check", ở Anh thường dùng "bill".',
    },
  },
  {
    id: 'shopping',
    title: 'Mua sắm quần áo & Hỏi size',
    category: 'Đời sống',
    level: 'A2',
    partnerName: 'Emma',
    partnerRole: 'Nhân viên cửa hàng',
    greeting: 'Hi there! Looking for anything special today, or just browsing?',
    greetingVi: 'Chào bạn! Bạn đang tìm món gì cụ thể hay chỉ dạo xem thôi?',
    suggestions: [
      'I am just browsing, thanks.',
      'Do you have this shirt in medium?',
      'Where is the fitting room?',
    ],
    replies: [
      {
        keywords: ['browsing', 'looking', 'just'],
        reply: 'Sounds good! Let me know if you need another size.',
        vi: 'Được nhé! Cần đổi size thì cứ báo mình.',
      },
      {
        keywords: ['size', 'medium', 'large', 'small'],
        reply: 'Let me check in the back for you — one second!',
        vi: 'Để mình kiểm tra trong kho giúp bạn — chờ một giây nhé!',
      },
      {
        keywords: ['fitting', 'try', 'room'],
        reply: 'The fitting rooms are right behind that mirror on your left.',
        vi: 'Phòng thử đồ ở ngay sau chiếc gương bên trái bạn đó.',
      },
    ],
    fallback: {
      reply: 'That color looks great on you! It is also on sale this weekend.',
      vi: 'Màu đó hợp với bạn lắm! Cuối tuần này đang giảm giá nữa.',
      better: 'Could I try this on in a larger size, please?',
      tip: 'Dùng "just browsing" khi muốn từ chối nhẹ nhàng và tự xem đồ.',
    },
  },
  {
    id: 'doctor',
    title: 'Khám bệnh & Kể triệu chứng',
    category: 'Đời sống',
    level: 'B1',
    partnerName: 'Dr. Lee',
    partnerRole: 'Bác sĩ',
    greeting: 'Hello, come on in. What brings you here today?',
    greetingVi: 'Chào bạn, mời vào. Hôm nay bạn thấy trong người thế nào?',
    suggestions: [
      'I have had a sore throat since yesterday.',
      'I feel tired and have a mild fever.',
      'How often should I take this medicine?',
    ],
    replies: [
      {
        keywords: ['throat', 'cough', 'cold', 'fever', 'headache'],
        reply: 'I see. Have you taken any medicine or checked your temperature yet?',
        vi: 'Mình hiểu rồi. Bạn đã uống thuốc hay đo nhiệt độ chưa?',
      },
      {
        keywords: ['medicine', 'often', 'dose', 'times'],
        reply: 'Take one tablet twice a day after meals, and drink plenty of warm water.',
        vi: 'Uống 1 viên, ngày 2 lần sau bữa ăn và nhớ uống nhiều nước ấm nhé.',
      },
    ],
    fallback: {
      reply: 'Try to get enough rest for the next couple of days and come back if it gets worse.',
      vi: 'Cố gắng nghỉ ngơi đủ trong vài ngày tới, nặng hơn thì quay lại khám nhé.',
      better: 'I have had a mild headache and sore throat since yesterday morning.',
      tip: 'Diễn tả triệu chứng kéo dài từ quá khứ đến giờ dùng hiện tại hoàn thành ("have had").',
    },
  },
  {
    id: 'renting',
    title: 'Thuê phòng trọ & Hỏi tiện ích',
    category: 'Đời sống',
    level: 'B1',
    partnerName: 'Tom',
    partnerRole: 'Chủ nhà',
    greeting: 'Thanks for coming to see the apartment. What do you think so far?',
    greetingVi: 'Cảm ơn bạn ghé xem căn hộ. Bạn thấy thế nào?',
    suggestions: [
      'Is Wi-Fi included in the rent?',
      'How quiet is the neighborhood at night?',
      'How much is the security deposit?',
    ],
    replies: [
      {
        keywords: ['wifi', 'internet', 'bill', 'utilities', 'included'],
        reply: 'Water and Wi-Fi are included, you only pay electricity.',
        vi: 'Nước và Wi-Fi đã bao gồm, bạn chỉ trả tiền điện thôi.',
      },
      {
        keywords: ['deposit', 'month', 'contract', 'lease'],
        reply: 'It is a one-month deposit with a flexible six-month lease.',
        vi: 'Đặt cọc 1 tháng và hợp đồng linh hoạt 6 tháng.',
      },
      {
        keywords: ['quiet', 'noise', 'street'],
        reply: 'Very quiet after 9 PM, and it gets great morning light.',
        vi: 'Sau 9 giờ tối rất yên tĩnh, buổi sáng còn đón nắng đẹp nữa.',
      },
    ],
    fallback: {
      reply: 'Feel free to look around the kitchen and balcony too.',
      vi: 'Cứ thoải mái xem thêm khu bếp và ban công nhé.',
      better: 'Are utilities like water and internet included in the monthly rent?',
      tip: 'Từ "utilities" chỉ chung điện, nước, internet, phí rác hàng tháng.',
    },
  },

  // ===== DU LỊCH =====
  {
    id: 'airport',
    title: 'Làm thủ tục sân bay',
    category: 'Du lịch',
    level: 'A2',
    partnerName: 'Daniel',
    partnerRole: 'Nhân viên sân bay',
    greeting: 'Good morning! May I see your passport and booking confirmation?',
    greetingVi: 'Chào buổi sáng! Cho mình xem hộ chiếu và mã đặt vé nhé?',
    suggestions: [
      'Here is my passport. Can I have a window seat?',
      'How many bags can I check in?',
      'Which gate does the flight leave from?',
    ],
    replies: [
      {
        keywords: ['window', 'aisle', 'seat'],
        reply: 'Sure, I have put you in 14A by the window!',
        vi: 'Được nhé, mình xếp cho bạn ghế 14A cạnh cửa sổ rồi!',
      },
      {
        keywords: ['bag', 'luggage', 'suitcase', 'check'],
        reply: 'One checked bag up to 23 kg, plus a carry-on.',
        vi: 'Bạn được gửi 1 kiện tối đa 23 kg và 1 hành lý xách tay.',
      },
      {
        keywords: ['gate', 'boarding', 'time', 'delay'],
        reply: 'Boarding starts at Gate 12 around 9:30 AM. Right on schedule!',
        vi: 'Lên máy bay tại cửa 12 lúc khoảng 9h30 sáng. Đúng giờ nhé!',
      },
    ],
    fallback: {
      reply: 'Here is your boarding pass. Have a safe and pleasant flight!',
      vi: 'Thẻ lên máy bay của bạn đây. Chúc chuyến bay an toàn và dễ chịu nhé!',
      better: 'Excuse me, is there a window seat available on this flight?',
      tip: '"check-in bag" là hành lý ký gửi, "carry-on" là hành lý xách tay.',
    },
  },
  {
    id: 'hotel',
    title: 'Nhận phòng khách sạn',
    category: 'Du lịch',
    level: 'A2',
    partnerName: 'Sofia',
    partnerRole: 'Lễ tân',
    greeting: 'Welcome to the hotel! Are you checking in today?',
    greetingVi: 'Chào mừng tới khách sạn! Hôm nay bạn nhận phòng phải không?',
    suggestions: [
      'Yes, I booked a room under my name.',
      'What time is breakfast served?',
      'Could I request a late check-out?',
    ],
    replies: [
      {
        keywords: ['book', 'reservation', 'check in', 'name'],
        reply: 'Found it! You are on the fifth floor with a city view.',
        vi: 'Tìm thấy rồi! Phòng bạn ở tầng 5, hướng nhìn ra thành phố.',
      },
      {
        keywords: ['breakfast', 'morning', 'wifi'],
        reply: 'Breakfast is from 6:30 to 10:00 AM on the second floor.',
        vi: 'Bữa sáng phục vụ từ 6h30 đến 10h sáng ở tầng 2 ạ.',
      },
      {
        keywords: ['late', 'check-out', 'checkout'],
        reply: 'We can extend check-out until 1 PM at no extra charge.',
        vi: 'Tụi mình có thể hỗ trợ trả phòng muộn tới 1h chiều miễn phí nhé.',
      },
    ],
    fallback: {
      reply: 'Enjoy your stay! Dial 0 anytime if you need extra towels.',
      vi: 'Chúc bạn nghỉ dưỡng vui vẻ! Cần thêm khăn cứ bấm số 0 nhé.',
      better: 'Hi, I have a reservation under the name Minh for two nights.',
      tip: 'Cấu trúc cực chuẩn khi nhận phòng: "I have a reservation under [tên]." ',
    },
  },
  {
    id: 'travel',
    title: 'Hỏi đường & Khám phá địa phương',
    category: 'Du lịch',
    level: 'A1',
    partnerName: 'Alex',
    partnerRole: 'Người địa phương',
    greeting: 'Hi there! Need help finding somewhere around here?',
    greetingVi: 'Chào bạn! Có cần mình chỉ đường đi đâu quanh đây không?',
    suggestions: [
      'Yes, how do I get to the train station?',
      'Could you recommend a good local restaurant?',
      'How long does it take to walk there?',
    ],
    replies: [
      {
        keywords: ['station', 'bus', 'airport', 'way', 'where'],
        reply: 'Walk straight for two blocks and turn left at the bookstore. Five minutes!',
        vi: 'Đi thẳng hai dãy nhà rồi rẽ trái ở hiệu sách. Mất 5 phút thôi!',
      },
      {
        keywords: ['food', 'restaurant', 'eat', 'recommend'],
        reply: 'There is an affordable noodle shop right around the corner.',
        vi: 'Ngay góc đường có quán bún giá rất hợp lý!',
      },
    ],
    fallback: {
      reply: 'Sure! It is very straightforward to get there from here.',
      vi: 'Được chứ! Từ đây đi tới đó rất dễ tìm.',
      better: 'Excuse me, could you tell me the easiest way to get to the station?',
      tip: 'Mở đầu bằng "Excuse me, could you tell me..." giúp câu hỏi đường rất dễ mến.',
    },
  },
  {
    id: 'immigration',
    title: 'Nhập cảnh & Hải quan',
    category: 'Du lịch',
    level: 'B1',
    partnerName: 'Officer Grant',
    partnerRole: 'Nhân viên nhập cảnh',
    greeting: 'What is the purpose of your visit, and how long are you staying?',
    greetingVi: 'Mục đích chuyến đi của bạn là gì và bạn ở lại bao lâu?',
    suggestions: [
      'I am here on vacation for seven days.',
      'I am attending a short conference.',
      'Here is my return ticket and hotel address.',
    ],
    replies: [
      {
        keywords: ['vacation', 'holiday', 'travel', 'conference', 'business'],
        reply: 'Great. Where will you be staying during your trip?',
        vi: 'Tốt. Bạn sẽ lưu trú ở đâu trong chuyến đi?',
      },
      {
        keywords: ['hotel', 'friend', 'ticket', 'return'],
        reply: 'Everything looks good. Enjoy your stay!',
        vi: 'Mọi thứ ổn cả rồi. Chúc bạn có chuyến đi vui vẻ!',
      },
    ],
    fallback: {
      reply: 'Please place your right thumb on the scanner.',
      vi: 'Vui lòng đặt ngón cái tay phải lên máy quét.',
      better: 'I am visiting for a five-day holiday and staying at a hotel downtown.',
      tip: 'Trả lời ngắn, rõ ràng, bình tĩnh khi qua quầy nhập cảnh.',
    },
  },

  // ===== CÔNG VIỆC =====
  {
    id: 'interview',
    title: 'Phỏng vấn xin việc',
    category: 'Công việc',
    level: 'B1',
    partnerName: 'Claire',
    partnerRole: 'Người phỏng vấn',
    greeting: 'Thanks for joining today. Could you tell me a little about yourself?',
    greetingVi: 'Cảm ơn bạn đã tham gia hôm nay. Bạn chia sẻ đôi chút về bản thân nhé?',
    suggestions: [
      'I am focused, flexible, and enjoy learning.',
      'I like solving simple problems clearly.',
      'I usually prioritize tasks before deadlines.',
    ],
    replies: [
      {
        keywords: ['flexible', 'team', 'learn', 'focus', 'reliable'],
        reply: 'That is a great mindset. How do you usually handle a tight deadline?',
        vi: 'Tư duy rất tốt. Bạn thường xử lý thế nào khi gặp hạn chót gấp?',
      },
      {
        keywords: ['deadline', 'priority', 'plan', 'calm'],
        reply: 'Very pragmatic! What kind of project makes you feel most excited?',
        vi: 'Rất thực tế! Loại dự án nào khiến bạn thấy hứng thú nhất?',
      },
    ],
    fallback: {
      reply: 'Interesting perspective. Can you share a quick example?',
      vi: 'Góc nhìn thú vị đấy. Bạn chia sẻ nhanh một ví dụ được không?',
      better: 'I try to stay consistent and break big tasks into clear daily priorities.',
      tip: 'Gắn tính từ với một hành động cụ thể sẽ nghe đáng tin hơn.',
    },
  },
  {
    id: 'standup',
    title: 'Họp nhanh đầu ngày (Standup)',
    category: 'Công việc',
    level: 'B1',
    partnerName: 'David',
    partnerRole: 'Trưởng nhóm',
    greeting: 'Morning everyone! What did you finish yesterday and what is your focus today?',
    greetingVi: 'Chào sáng cả nhóm! Hôm qua bạn xong việc gì và hôm nay tập trung gì?',
    suggestions: [
      'I finished the main screen yesterday.',
      'Today I will test offline mode.',
      'No blockers right now, everything is on track.',
    ],
    replies: [
      {
        keywords: ['finish', 'done', 'completed', 'track'],
        reply: 'Nice work! Anything blocking you before Friday?',
        vi: 'Làm tốt lắm! Có gì cản trở bạn trước thứ Sáu không?',
      },
      {
        keywords: ['bug', 'block', 'stuck', 'issue', 'delay'],
        reply: 'Thanks for flagging it early. Let’s pair up for ten minutes after the call.',
        vi: 'Cảm ơn đã báo sớm. Xong họp mình ngồi xem cùng 10 phút nhé.',
      },
    ],
    fallback: {
      reply: 'Sounds clear! Keep us posted in the team channel.',
      vi: 'Rõ ràng rồi! Có cập nhật gì nhắn lên kênh nhóm nhé.',
      better: 'Yesterday I wrapped up the search UI, and today I am fixing a minor bug.',
      tip: '"wrap up" = hoàn tất; "flag something early" = báo sớm khi thấy vướng.',
    },
  },
  {
    id: 'client_call',
    title: 'Gọi điện trao đổi khách hàng',
    category: 'Công việc',
    level: 'B2',
    partnerName: 'Rachel',
    partnerRole: 'Khách hàng',
    greeting: 'Hi, thanks for making time. Could you walk me through the updated timeline?',
    greetingVi: 'Chào bạn, cảm ơn đã sắp xếp thời gian. Bạn điểm qua tiến độ mới giúp mình nhé?',
    suggestions: [
      'Sure, we are releasing the core version first.',
      'There is a slight trade-off between speed and scope.',
      'I will follow up with a short summary email.',
    ],
    replies: [
      {
        keywords: ['core', 'first', 'scope', 'trade-off', 'release'],
        reply: 'That sounds pragmatic. When can we expect the first preview link?',
        vi: 'Nghe rất thực tế. Khi nào tụi mình xem được bản xem trước đầu tiên?',
      },
      {
        keywords: ['email', 'summary', 'follow'],
        reply: 'Perfect, appreciate the clear communication!',
        vi: 'Tuyệt vời, cảm ơn bạn đã trao đổi rõ ràng!',
      },
    ],
    fallback: {
      reply: 'Makes sense. Let’s keep the deadline realistic so quality stays high.',
      vi: 'Hợp lý đấy. Mình cứ giữ tiến độ thực tế để chất lượng ổn định.',
      better: 'I will send over a brief recap with next steps right after this call.',
      tip: 'Dùng "recap" hoặc "follow up" trong cuộc gọi công việc nghe rất chuyên nghiệp.',
    },
  },
  {
    id: 'salary',
    title: 'Thương lượng lương & Quyền lợi',
    category: 'Công việc',
    level: 'B2',
    partnerName: 'Kevin',
    partnerRole: 'Nhân sự (HR)',
    greeting: 'We really enjoyed talking with you. What are your salary expectations for this role?',
    greetingVi: 'Tụi mình rất thích buổi trao đổi với bạn. Mức lương bạn kỳ vọng là bao nhiêu?',
    suggestions: [
      'Is the budget range flexible for this role?',
      'I am hoping for a package that reflects my experience.',
      'Could we discuss remote work options too?',
    ],
    replies: [
      {
        keywords: ['range', 'flexible', 'experience', 'budget'],
        reply: 'There is some flexibility depending on experience and overall fit.',
        vi: 'Có thể linh hoạt một chút tùy kinh nghiệm và mức độ phù hợp.',
      },
      {
        keywords: ['remote', 'hybrid', 'hours', 'benefit'],
        reply: 'We offer a hybrid schedule with two remote days per week.',
        vi: 'Bên mình có lịch làm việc linh hoạt với 2 ngày làm từ xa mỗi tuần.',
      },
    ],
    fallback: {
      reply: 'That sounds fair. Let me share the exact numbers with the hiring team.',
      vi: 'Nghe hợp lý đó. Để mình trao đổi con số cụ thể với đội tuyển dụng.',
      better: 'Based on my background, I was hoping to stay within a competitive range.',
      tip: 'Không nên chốt số quá vội — có thể hỏi ngược lại về khoảng ngân sách của công ty.',
    },
  },

  // ===== HỌC TẬP =====
  {
    id: 'university',
    title: 'Thảo luận bài tập nhóm',
    category: 'Học tập',
    level: 'A2',
    partnerName: 'Lucas',
    partnerRole: 'Bạn học',
    greeting: 'Hey, should we split the presentation slides today?',
    greetingVi: 'Này, hôm nay tụi mình chia phần làm slide thuyết trình nhé?',
    suggestions: [
      'Sure, I can handle the introduction.',
      'When should we practice together?',
      'Let’s keep the slides simple and clear.',
    ],
    replies: [
      {
        keywords: ['intro', 'part', 'slide', 'conclusion'],
        reply: 'Awesome! I will work on the examples and we can review tonight.',
        vi: 'Tuyệt! Mình làm phần ví dụ rồi tối nay cùng xem lại nhé.',
      },
      {
        keywords: ['practice', 'tomorrow', 'tonight', 'time'],
        reply: 'How about 7 PM tomorrow at the library?',
        vi: '7 giờ tối mai ở thư viện được không?',
      },
    ],
    fallback: {
      reply: 'Good idea! That will make the presentation much smoother.',
      vi: 'Ý hay đó! Như vậy bài thuyết trình sẽ mượt hơn nhiều.',
      better: 'Why don’t I take the first two slides and you cover the examples?',
      tip: 'Dùng "Why don’t I..." nghe chủ động và thân thiện khi chia việc nhóm.',
    },
  },
  {
    id: 'ielts_speaking',
    title: 'Luyện nói kiểu IELTS Part 1–2',
    category: 'Học tập',
    level: 'B2',
    partnerName: 'Examiner Sara',
    partnerRole: 'Giám khảo luyện tập',
    greeting: 'Let’s talk about daily habits. Do you prefer mornings or evenings for studying?',
    greetingVi: 'Mình nói về thói quen hằng ngày nhé. Bạn thích học buổi sáng hay buổi tối hơn?',
    suggestions: [
      'I prefer quiet mornings before work starts.',
      'Evenings work better because my schedule is flexible.',
      'It really depends on how tired I feel.',
    ],
    replies: [
      {
        keywords: ['morning', 'evening', 'night', 'quiet', 'flexible'],
        reply: 'Interesting! What is one habit you are trying to stay consistent with?',
        vi: 'Thú vị đấy! Có thói quen nào bạn đang cố duy trì đều đặn không?',
      },
      {
        keywords: ['read', 'english', 'exercise', 'habit', 'consistent'],
        reply: 'That sounds sustainable. Try adding one quick example to extend your answer!',
        vi: 'Nghe rất bền vững. Thử thêm 1 ví dụ ngắn để kéo dài ý trả lời nhé!',
      },
    ],
    fallback: {
      reply: 'Nice start! Try giving a reason plus one short personal example.',
      vi: 'Khởi đầu tốt đấy! Thử thêm 1 lý do + 1 ví dụ cá nhân ngắn.',
      better: 'I tend to be more focused in the morning, mainly because everything is quiet.',
      tip: 'Cấu trúc vàng khi luyện nói: Ý chính → Lý do → Ví dụ ngắn.',
    },
  },
  {
    id: 'teacher',
    title: 'Hỏi thầy cô khi chưa hiểu bài',
    category: 'Học tập',
    level: 'B1',
    partnerName: 'Ms. Nguyen',
    partnerRole: 'Giáo viên',
    greeting: 'Do you have any questions about today’s grammar lesson?',
    greetingVi: 'Bạn có câu hỏi nào về bài ngữ pháp hôm nay không?',
    suggestions: [
      'Could you explain the difference between bored and boring?',
      'Could you give me one more example?',
      'I still get confused with in, on, and at.',
    ],
    replies: [
      {
        keywords: ['bored', 'boring', 'ed', 'ing'],
        reply: 'Easy trick: "-ed" is your feeling, "-ing" describes the thing causing it.',
        vi: 'Mẹo dễ nhớ: "-ed" là cảm xúc của bạn, "-ing" là thứ gây ra cảm xúc đó.',
      },
      {
        keywords: ['in', 'on', 'at', 'time'],
        reply: 'at = exact time, on = days/dates, in = months, years, and general parts of the day.',
        vi: 'at = giờ cụ thể, on = thứ/ngày, in = tháng/năm/buổi chung chung.',
      },
    ],
    fallback: {
      reply: 'Great question! Try making one short sentence of your own and say it aloud.',
      vi: 'Câu hỏi hay lắm! Thử tự đặt 1 câu ngắn rồi đọc to lên nhé.',
      better: 'Sorry, could you go over that last example one more time?',
      tip: '"go over" = xem lại / giải thích lại (tự nhiên hơn "repeat again").',
    },
  },

  // ===== XÃ HỘI =====
  {
    id: 'catchup',
    title: 'Gặp lại bạn cũ lâu ngày',
    category: 'Xã hội',
    level: 'A2',
    partnerName: 'Minh',
    partnerRole: 'Bạn cũ',
    greeting: 'Oh wow, it has been ages! What have you been up to lately?',
    greetingVi: 'Ồ lâu quá rồi mới gặp! Dạo này bạn sao rồi?',
    suggestions: [
      'Same old, mostly busy with work.',
      'I started learning English every day.',
      'We should grab coffee and catch up soon!',
    ],
    replies: [
      {
        keywords: ['english', 'learn', 'gym', 'new', 'job'],
        reply: 'That sounds awesome! How is it going so far?',
        vi: 'Nghe tuyệt quá! Tiến triển thế nào rồi?',
      },
      {
        keywords: ['coffee', 'weekend', 'catch up', 'meet'],
        reply: 'Definitely! Let’s find a quiet spot this Saturday morning.',
        vi: 'Chắc chắn rồi! Sáng thứ Bảy này tìm quán yên tĩnh ngồi nhé.',
      },
    ],
    fallback: {
      reply: 'So good seeing you again! Text me whenever you are free.',
      vi: 'Vui quá khi gặp lại bạn! Rảnh lúc nào nhắn mình nhé.',
      better: 'Not much has changed — just staying busy. How about you?',
      tip: '"What have you been up to?" là cách hỏi thăm tự nhiên hơn "What are you doing?".',
    },
  },
  {
    id: 'movies',
    title: 'Bàn về phim, nhạc & sở thích',
    category: 'Xã hội',
    level: 'B1',
    partnerName: 'Chloe',
    partnerRole: 'Bạn mới quen',
    greeting: 'Have you watched any good movies or shows recently?',
    greetingVi: 'Dạo này bạn có xem bộ phim hay series nào hay không?',
    suggestions: [
      'I enjoy calm documentaries and short series.',
      'I am really into acoustic music lately.',
      'Could you recommend something light and funny?',
    ],
    replies: [
      {
        keywords: ['movie', 'show', 'series', 'comedy', 'funny'],
        reply: 'I love shows with natural everyday dialogue — great for picking up phrases!',
        vi: 'Mình thích mấy phim thoại đời thường tự nhiên — học cụm từ cực hay!',
      },
      {
        keywords: ['music', 'song', 'podcast'],
        reply: 'Podcasts are a really relaxing way to practice listening during a commute.',
        vi: 'Nghe podcast lúc đi đường là cách luyện nghe cực thoải mái.',
      },
    ],
    fallback: {
      reply: 'I will add that to my list! Thanks for the recommendation.',
      vi: 'Mình sẽ thêm vào danh sách xem thử! Cảm ơn gợi ý của bạn.',
      better: 'I have been really into short podcasts lately because they are easy to finish.',
      tip: '"be really into [sth]" = rất thích / đang mê cái gì đó.',
    },
  },
  {
    id: 'debate',
    title: 'Bàn luận quan điểm (B2–C1)',
    category: 'Xã hội',
    level: 'C1',
    partnerName: 'Oliver',
    partnerRole: 'Bạn thảo luận',
    greeting: 'Do you think remote work improves productivity, or does it make teamwork harder?',
    greetingVi: 'Bạn nghĩ làm việc từ xa tăng hiệu suất hay khiến làm nhóm khó hơn?',
    suggestions: [
      'From my perspective, hybrid offers the best balance.',
      'It is a subtle trade-off between focus and connection.',
      'Consistent communication mitigates most remote challenges.',
    ],
    replies: [
      {
        keywords: ['balance', 'hybrid', 'trade-off', 'perspective'],
        reply: 'Well put! Having quiet solo days plus occasional in-person chats makes sense.',
        vi: 'Nói rất hay! Kết hợp ngày làm yên tĩnh với vài buổi gặp mặt thực sự hợp lý.',
      },
      {
        keywords: ['communication', 'mitigate', 'trust', 'team'],
        reply: 'True — clear expectations matter far more than just sitting in the same room.',
        vi: 'Đúng vậy — hiểu rõ mục tiêu quan trọng hơn là chỉ ngồi chung một phòng.',
      },
    ],
    fallback: {
      reply: 'That is a nuanced point. How do you keep team spirit strong when everyone is busy?',
      vi: 'Góc nhìn tinh tế đấy. Bạn giữ tinh thần nhóm thế nào khi ai cũng bận?',
      better: 'I see both sides, though a pragmatic hybrid model seems most sustainable.',
      tip: 'Khi đưa quan điểm nâng cao, hãy thừa nhận 2 chiều ("I see both sides, though...").',
    },
  },
  {
    id: 'study-group-chat',
    title: 'Rủ bạn học nhóm & chọn nhạc',
    category: 'Xã hội',
    level: 'A2',
    partnerName: 'Linh',
    partnerRole: 'Bạn học nhóm',
    greeting: 'Hey! Ready to start our 25-minute study session together?',
    greetingVi: 'Chào! Sẵn sàng bắt đầu phiên học 25 phút chung chưa?',
    suggestions: [
      'Yes! Let’s put on some calm lo-fi music.',
      'I’ll review twenty B1 words during this round.',
      'After the timer ends, let’s practice speaking for five minutes.',
    ],
    replies: [
      {
        keywords: ['music', 'lofi', 'song', 'youtube'],
        reply: 'Good call! Share the link in our room and I’ll hit play.',
        vi: 'Ý hay đó! Gửi link vào phòng mình bấm phát chung nhé.',
      },
      {
        keywords: ['word', 'vocab', 'speak', 'quiz'],
        reply: 'Deal! Let’s do a quick quiz together right after the break.',
        vi: 'Chốt nhé! Nghỉ xong tụi mình đấu quiz nhanh luôn.',
      },
    ],
    fallback: {
      reply: 'Awesome, starting the timer now — see you in 25 minutes!',
      vi: 'Tuyệt, bật đồng hồ ngay nhé — 25 phút nữa gặp lại!',
      better: 'Sounds like a plan! Let’s focus now and chat during the break.',
      tip: '"Sounds like a plan!" = Nghe hợp lý đấy, chốt luôn!',
    },
  },
  {
    id: 'airport-checkin',
    title: 'Làm thủ tục sân bay',
    category: 'Du lịch',
    level: 'A2',
    partnerName: 'Staff',
    partnerRole: 'Nhân viên sân bay',
    greeting: 'Good afternoon! May I see your passport and booking confirmation?',
    greetingVi: 'Chào buổi chiều! Cho tôi xem hộ chiếu và xác nhận đặt vé nhé?',
    suggestions: [
      'Here you go. Could I get a window seat if available?',
      'I have one carry-on bag and one checked suitcase.',
      'Which gate does boarding start at?',
    ],
    replies: [
      {
        keywords: ['window', 'seat', 'aisle'],
        reply: 'Sure, I found a window seat near the front for you.',
        vi: 'Được nhé, mình chọn ghế cửa sổ gần phía trước cho bạn.',
      },
      {
        keywords: ['gate', 'time', 'board'],
        reply: 'Boarding begins at gate 14 at 5:20 PM.',
        vi: 'Lên máy bay tại cổng 14 lúc 17:20 nhé.',
      },
    ],
    fallback: {
      reply: 'All set! Here is your boarding pass. Have a pleasant flight.',
      vi: 'Xong rồi! Thẻ lên máy bay của bạn đây. Chúc bay vui vẻ.',
      better: 'Could I possibly grab a window seat?',
      tip: '"Could I possibly...?" lịch sự hơn nhiều khi xin hỗ trợ.',
    },
  },
  {
    id: 'gym-fitness',
    title: 'Nói chuyện tập thể dục & sức khỏe',
    category: 'Đời sống',
    level: 'B1',
    partnerName: 'Ben',
    partnerRole: 'Bạn tập gym',
    greeting: 'How do you stay consistent with working out on busy weeks?',
    greetingVi: 'Bạn giữ nhịp tập đều kiểu gì vào những tuần bận rộn?',
    suggestions: [
      'Even a twenty-minute walk counts as a win for me.',
      'I try to stretch every morning before checking my phone.',
      'Working out with a friend keeps me motivated.',
    ],
    replies: [
      {
        keywords: ['walk', 'stretch', 'run', 'morning'],
        reply: 'That is so smart — small routines beat intense plans you drop later.',
        vi: 'Thông minh đấy — thói quen nhỏ bền hơn kế hoạch quá sức.',
      },
      {
        keywords: ['friend', 'motivated', 'together'],
        reply: 'Totally! Accountability makes a huge difference.',
        vi: 'Chuẩn luôn! Có người đồng hành tạo khác biệt lớn.',
      },
    ],
    fallback: {
      reply: 'I might try that routine this week too!',
      vi: 'Tuần này mình cũng thử cách đó xem sao!',
      better: 'I try to squeeze in a short workout before dinner.',
      tip: '"squeeze in" = tranh thủ chen vào lịch bận rộn.',
    },
  },
  {
    id: 'freelance-client',
    title: 'Trao đổi deadline với khách hàng',
    category: 'Công việc',
    level: 'B2',
    partnerName: 'David',
    partnerRole: 'Khách hàng',
    greeting: 'Hey, could we move the launch date forward by two days?',
    greetingVi: 'Chào bạn, tụi mình có thể đẩy ngày ra mắt sớm hơn 2 ngày không?',
    suggestions: [
      'I can deliver the core version on time, then polish the extras.',
      'Moving it up is tight — could we confirm the priority list first?',
      'Let me check my schedule and get back to you this afternoon.',
    ],
    replies: [
      {
        keywords: ['core', 'priority', 'polish', 'extras'],
        reply: 'That sounds pragmatic. Let’s lock in the core features first.',
        vi: 'Nghe thực tế đó. Mình chốt phần lõi trước nhé.',
      },
      {
        keywords: ['schedule', 'confirm', 'check'],
        reply: 'Sure thing, keep me posted by 4 PM.',
        vi: 'Được nhé, cập nhật giúp mình trước 4 giờ chiều.',
      },
    ],
    fallback: {
      reply: 'Thanks for being transparent about the timeline!',
      vi: 'Cảm ơn bạn đã trao đổi thẳng thắn về tiến độ!',
      better: 'We managed to negotiate a slightly longer timeline.',
      tip: '"negotiate a timeline" = thương lượng thời hạn (tự nhiên trong công việc).',
    },
  },
  {
    id: 'tech-troubleshooting',
    title: 'Báo lỗi & nhờ hỗ trợ kỹ thuật',
    category: 'Công việc',
    level: 'B1',
    partnerName: 'Alex',
    partnerRole: 'Hỗ trợ kỹ thuật',
    greeting: 'Hey! What seems to be acting up on your device today?',
    greetingVi: 'Chào! Hôm nay thiết bị của bạn đang gặp lỗi gì thế?',
    suggestions: [
      'The app keeps freezing when I open the quiz.',
      'I cleared the cache, but the issue still happens.',
      'Could you walk me through the next step?',
    ],
    replies: [
      {
        keywords: ['freeze', 'crash', 'quiz', 'bug'],
        reply: 'Got it — let’s check if updating to the latest version fixes it.',
        vi: 'Hiểu rồi — thử cập nhật lên bản mới nhất xem hết lỗi không nhé.',
      },
      {
        keywords: ['cache', 'restart', 'step'],
        reply: 'Sure! First sign out, then reopen the page in a fresh tab.',
        vi: 'Được nhé! Trước tiên đăng xuất rồi mở lại trong tab mới.',
      },
    ],
    fallback: {
      reply: 'Thanks for the clear details — that helps us narrow it down fast.',
      vi: 'Cảm ơn bạn mô tả rõ — giúp tìm lỗi nhanh hơn nhiều.',
      better: 'The button doesn’t seem to respond when I tap it.',
      tip: '"act up" / "walk me through" là 2 cụm cực tự nhiên khi nhờ IT hỗ trợ.',
    },
  },
];
