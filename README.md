# ROSE – Learn, Grow, Bloom

> **Học hỏi, trưởng thành, nở hoa.** — Dự án nền tảng học tiếng Anh và tiếng Trung giản thể dành cho trẻ tiểu học (6–11 tuổi), kết hợp bộ thẻ vật lý **ROSE Cards** (có mã QR) và nền tảng tương tác **ROSE App** (*Nhóm Hoa Hồng*).

---

## 1. Tính năng nổi bật

- **Hai bảng màu Pastel tự chọn** (`Pastel Pink` `#F4B8CC` & `Pastel Sky Blue` `#A9D5F2`): đồng bộ bố cục & chức năng, không gắn giới tính, lưu tự động và đồng bộ theo tài khoản phụ huynh khi cấu hình Firebase.
- **30 thẻ học hoàn chỉnh thuộc 10 chủ đề đời sống:** Gia đình, Trường học, Đồ ăn, Trái cây, Động vật, Màu sắc, Số đếm, Ở siêu thị, Ở nhà hàng, Phương tiện giao thông — kèm hình minh họa SVG tự tạo (không URL ảnh giả).
- **Âm thanh phát âm thực tế (Web Speech API):** nút loa riêng cho từng từ (`en-US`/`zh-CN`), câu ví dụ (có đọc chậm & tách cụm), và hội thoại (nghe cả bài hoặc từng lượt, chống phát chồng).
- **DÀNH CHO BA MẸ – PARENT GUIDE trực tiếp trong từng bài học:** 100% tiếng Việt đơn giản giúp phụ huynh không biết tiếng Anh/Trung vẫn đồng hành được cùng con.
- **8 dạng bài tập Active Recall:** Nhìn hình – nhớ từ, Chọn đáp án đúng, Ghép từ với hình ảnh, Nghe và chọn từ, Điền từ còn thiếu, Sắp xếp từ thành câu, Chọn câu theo tình huống, Luyện hội thoại — có gợi ý và giải thích tiếng Việt.
- **Spaced Repetition (tham số thử nghiệm MVP):** 4 mức `Again / Hard / Good / Easy` tính lịch ôn từ 1 phút đến 30 ngày, chỉ chuyển sang `Mastered` sau nhiều lần truy hồi thành công qua nhiều ngày.
- **ROSE Cards & Mã QR riêng cho từng thẻ:** trang `/cards` hiển thị mặt trước/mặt sau, mã QR quét được trỏ tới `/lesson/:cardId` và hỗ trợ in thử.
- **Tích hợp Firebase Auth (Google & Số điện thoại OTP + reCAPTCHA) & Cloud Firestore:** quản lý nhiều hồ sơ trẻ dưới một tài khoản phụ huynh, hàng đợi đồng bộ khi mất mạng và `firestore.rules` bảo vệ dữ liệu theo `uid`.

---

## 2. Cấu trúc thư mục

```text
rose-learning-platform/
├── public/
│   ├── images/hero-learning.jpg
│   ├── favicon.svg
│   └── manifest.json
├── src/
│   ├── components/
│   │   ├── audio/        (AudioButton, WordAudio, SentenceAudio, DialogueAudio)
│   │   ├── common/       (Logo, ThemeSwitcher, SyncStatusBadge, HelpTip, CardIllustration)
│   │   ├── flashcards/   (QrCodeBox, ParentGuidePanel)
│   │   ├── parent/       (ChildProfileModal)
│   │   └── practice/     (PracticeEngine)
│   ├── contexts/         (ThemeContext, AppContext)
│   ├── data/             (topics, flashcardsPart1, flashcardsPart2, flashcards)
│   ├── layouts/          (MainLayout)
│   ├── pages/            (HomePage, LoginPage, DashboardPage, LanguagesPage, TopicsPage,
│   │                      FlashcardPage, PracticePage, ReviewPage, ParentPage,
│   │                      CardsGalleryPage, SettingsPage)
│   ├── services/         (firebase, authService, firestoreService, syncQueue, speechService)
│   ├── styles/           (tokens.css, global.css, components.css)
│   ├── types/            (index.ts)
│   └── utils/            (spacedRepetition, qrUrl, analytics)
├── firestore.rules
├── netlify.toml
├── .env.example
└── package.json
```

---

## 3. Cài đặt và chạy local

```bash
cd rose-learning-platform
npm install
npm run dev
```

Chạy kiểm thử đơn vị (Vitest) và kiểm tra build production:

```bash
npx vitest run
npm run build
```

---

## 4. Hướng dẫn cấu hình Firebase (để bật đăng nhập & đồng bộ đám mây thật)

1. Truy cập [Firebase Console](https://console.firebase.google.com/) và tạo dự án mới (ví dụ: `rose-learning-platform`).
2. Vào **Project Settings → Your apps → Web (`</>`)**, đăng ký ứng dụng Web và sao chép 6 giá trị cấu hình.
3. Tạo file `.env` từ `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Điền 6 biến `VITE_FIREBASE_*` vào `.env` (không commit `.env` lên Git; không đưa Admin SDK private key vào frontend).
4. Trong **Authentication → Sign-in method**:
   - Bật **Google**.
   - Bật **Phone** (lưu ý: Firebase Phone Auth yêu cầu reCAPTCHA và có thể phát sinh chi phí SMS tùy vùng/gói).
5. Trong **Authentication → Settings → Authorized domains**:
   - Thêm `localhost` (khi chạy local), domain Netlify (`*.netlify.app`) và domain tùy chỉnh (nếu có).
6. Trong **Firestore Database**:
   - Tạo cơ sở dữ liệu Firestore.
   - Sao chép nội dung file `firestore.rules` trong dự án này vào tab **Rules** và bấm **Publish** để chỉ chủ tài khoản (`request.auth.uid == userId`) mới được đọc/ghi dữ liệu của mình.

> **Lưu ý trung thực:** Khi chưa điền `.env`, ứng dụng sẽ thông báo rõ chưa có cấu hình Firebase và cho phép trải nghiệm đầy đủ các tính năng học tập ở chế độ lưu cục bộ trên trình duyệt (không giả lập đăng nhập hay đồng bộ đám mây).

---

## 5. Hướng dẫn deploy lên Netlify

1. Đẩy thư mục `rose-learning-platform` lên kho GitHub.
2. Đăng nhập [Netlify](https://app.netlify.com/) → **Add new site → Import an existing project**.
3. Netlify sẽ tự nhận file `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **SPA Redirect:** `/* → /index.html (200)` (giúp React Router và đường dẫn QR `/lesson/:cardId` hoạt động khi mở trực tiếp).
4. Vào **Site configuration → Environment variables**, thêm đủ 6 biến `VITE_FIREBASE_*`.
5. Deploy xong, sao chép domain Netlify (ví dụ `https://rose-learning.netlify.app`) và thêm vào **Firebase Authentication → Authorized Domains**.
