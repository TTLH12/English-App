# VOCA — Học tiếng Anh tự nhiên, gọn nhẹ

Ứng dụng học tiếng Anh đa nền tảng (**Android · Web · Windows · macOS · iOS**) giao diện kính mờ nhẹ nhàng, tập trung vào giao tiếp đời thường và học nhóm.

## Tải & Dùng ngay

| Nền tảng | Cách dùng nhanh |
| --- | --- |
| **Web (mọi máy)** | Mở trực tiếp: **[english-app-for-student.vercel.app](https://english-app-for-student.vercel.app)** |
| **Android (.apk)** | Tải bản `VOCA-arm64.apk` (~25 MB) từ mục **[Releases](https://github.com/TTLH12/English-App/releases)** hoặc cài trực tiếp |
| **Windows / macOS / Linux** | Mở link Web bằng **Chrome / Edge** → bấm biểu tượng **Cài đặt ứng dụng (Install app)** trên thanh địa chỉ để ghim thành app riêng |
| **iPhone / iPad (iOS)** | Mở link Web bằng **Safari** → **Chia sẻ** → **Thêm vào MH chính** |

---

## Tính năng nổi bật

- **8.461+ từ vựng CEFR (A1–C2):** Flashcard lặp lại ngắt quãng (SM-2) và Trắc nghiệm nhanh (đã khóa ổn định câu hỏi khi chọn đáp án).
- **36 bài đọc & nghe song ngữ (A1–C2):** Chạm từng từ để tra nghĩa và nghe phát âm ngay.
- **12 thì tiếng Anh, 58+ cụm từ/thành ngữ & 10 bài sửa lỗi Vietlish.**
- **25 chủ đề giao tiếp & 11 kịch bản đóng vai:** Hỗ trợ luyện nói qua micro trên Android.
- **Học nhóm (tối đa 5 người):**
  - **Pomodoro đồng bộ (`POMO-XXXX`)** + **Rạp xem phim & nghe nhạc chung** (nhúng YouTube, Spotify, SoundCloud, Vimeo, `.mp4`/`.mp3` ngay trong phòng).
  - **Đấu từ vựng trực tiếp (`DUEL-XXXX`)** với bảng xếp hạng 5 người.
- **Bạn bè & ID (`VOCA-XXXX`):** Chống trùng tên, gửi lời mời kết bạn, nhắn tin và gọi thoại WebRTC.
- **Đồng bộ đám mây (Supabase):** Tự động sao lưu & khôi phục tiến độ học theo mã ID.
- **Widget học nhanh:**
  - **Trong app:** Thẻ gợi ý từ / cụm từ / thì tự đổi **mỗi 1 phút** + nút đọc & đổi ngay.
  - **Android Home Screen:** Widget kính mờ ngoài màn hình chính (tự đổi 30 phút/lần theo giới hạn Android + nút `↻` đổi ngay).

---

## Chạy mã nguồn (dành cho dev)

```bash
npm install
npm run web      # chạy bản web
npm run android  # chạy bản Android
```

## Bản quyền dữ liệu từ vựng

Bộ từ vựng `src/data/cefrPack.json` được tổng hợp từ nguồn mở **CC BY-SA 4.0**. Mã nguồn dự án theo giấy phép [LICENSE](./LICENSE).
