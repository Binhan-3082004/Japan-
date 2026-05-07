# PROMPT: Hệ thống điểm xếp hạng & Câu hỏi luyện tập Nhật ngữ

---

## 1. Tổng quan yêu cầu

Bổ sung hệ thống tính điểm xếp hạng sau khi hoàn thành bài luyện tập, áp dụng cho ứng dụng học tiếng Nhật (日本語 - N3) với các module: Hiragana, Katakana, Số đếm, Luyện tập tổng hợp.

---

## 2. Hệ thống điểm xếp hạng

### 2.1 Điều kiện vượt qua bài luyện tập

> Người dùng phải trả lời đúng **tối thiểu 16/20 câu** mới được tính là hoàn thành bài luyện tập và nhận điểm.

- Nếu đúng < 16/20: **không cộng điểm**, hiển thị thông báo khuyến khích thử lại.
- Nếu đúng ≥ 16/20: **cộng điểm** theo bảng dưới đây.

---

### 2.2 Bảng cộng điểm

| Module | Lần hoàn thành đầu tiên | Lần hoàn thành thứ 2 trở đi |
|---|---|---|
| **Hiragana** (từng tab: Bảng chữ cái, Biến âm, Âm ghép, Trường âm, Âm ngắt, Luyện tập) | +32 điểm | +2 điểm |
| **Katakana** (tương tự các tab như Hiragana) | +32 điểm | +2 điểm |
| **Số đếm** | +32 điểm | +2 điểm |
| **Luyện tập tổng hợp** | +52 điểm | +2 điểm |

> **Lưu ý:** "Lần đầu tiên" được tính theo từng bài luyện tập riêng biệt (mỗi tab/section là một bài độc lập). Cần lưu trạng thái `completedFirstTime: boolean` vào database/localStorage cho từng bài.

---

### 2.3 Logic xử lý điểm (Pseudo-code)

```typescript
// Khi người dùng hoàn thành bài luyện tập
function handleLessonComplete(userId: string, lessonId: string, correctCount: number) {
  const PASS_THRESHOLD = 16;
  const TOTAL_QUESTIONS = 20;

  // Kiểm tra điều kiện vượt qua
  if (correctCount < PASS_THRESHOLD) {
    showMessage("Bạn cần đúng ít nhất 16/20 câu để vượt qua. Hãy thử lại!");
    return;
  }

  // Xác định loại bài để tính điểm
  const isComprehensivePractice = lessonId === "luyen-tap-tong-hop";
  const FIRST_COMPLETION_POINTS = isComprehensivePractice ? 52 : 32;
  const REPEAT_COMPLETION_POINTS = 2;

  // Kiểm tra lịch sử hoàn thành
  const hasCompletedBefore = checkFirstCompletion(userId, lessonId);

  const pointsToAdd = hasCompletedBefore
    ? REPEAT_COMPLETION_POINTS
    : FIRST_COMPLETION_POINTS;

  // Cộng điểm và cập nhật trạng thái
  addRankingPoints(userId, pointsToAdd);
  if (!hasCompletedBefore) {
    markAsFirstCompleted(userId, lessonId);
  }

  showCompletionScreen(correctCount, TOTAL_QUESTIONS, pointsToAdd);
}
```

---

## 3. Loại câu hỏi: Nghe và chọn đáp án

### 3.1 Mô tả

Bổ sung dạng câu hỏi **"Nghe và trả lời câu hỏi"** vào các bài Luyện tập, tương tự hình 3 (giao diện Kohi).

- Hiển thị tiêu đề: **"Nghe và trả lời câu hỏi"**
- Hiển thị icon loa ở giữa màn hình — người dùng click vào để nghe âm thanh
- Bên dưới là **3 đáp án** dạng chữ Nhật (Hiragana / Katakana / chữ Hán)
- Người dùng chọn đáp án đúng tương ứng với âm vừa nghe

### 3.2 Cấu trúc dữ liệu câu hỏi

```typescript
interface ListeningQuestion {
  id: string;
  type: "listening"; // phân biệt với dạng "reading"
  audioUrl: string;  // URL file âm thanh (mp3/wav)
  correctAnswer: string; // ký tự Nhật đúng, VD: "お"
  options: string[]; // mảng 3 đáp án, VD: ["にゃ", "お", "ネ"]
  // options phải được shuffle ngẫu nhiên mỗi lần hiển thị
}
```

### 3.3 Yêu cầu UI cho câu hỏi nghe

```
┌─────────────────────────────────────┐
│        Câu 2 / 20                   │
│                                     │
│    Nghe và trả lời câu hỏi          │
│                                     │
│           🔊  (icon loa)            │
│    [Click để nghe lại]              │
│                                     │
│  ┌───────┐  ┌───────┐  ┌───────┐   │
│  │  にゃ  │  │   お   │  │   ネ  │   │
│  └───────┘  └───────┘  └───────┘   │
└─────────────────────────────────────┘
```

- Icon loa có animation khi đang phát (ví dụ: pulse/wave effect)
- Âm thanh **tự động phát** khi câu hỏi xuất hiện
- Người dùng có thể **click icon loa để nghe lại**
- Sau khi chọn đáp án, hiển thị feedback (đúng/sai) giống các câu hỏi dạng đọc

### 3.4 Tích hợp câu hỏi nghe vào bài luyện tập

- Mỗi bài luyện tập 20 câu nên có **mix cả 2 dạng**: đọc (reading) và nghe (listening)
- Đề xuất tỉ lệ: **10 câu đọc + 10 câu nghe** hoặc tùy chỉnh theo từng module
- Câu hỏi được shuffle ngẫu nhiên mỗi lần bắt đầu bài luyện tập

---

## 4. Màn hình kết quả sau bài luyện tập

### 4.1 Khi vượt qua (≥ 16/20)

```
┌──────────────────────────────────┐
│   🎉 Hoàn thành!                 │
│   Kết quả: 17/20 câu đúng        │
│                                  │
│   ⭐ +52 điểm xếp hạng           │
│   (Hoặc +32 / +2 tùy module)    │
│                                  │
│  [Làm lại]    [Tiếp theo]        │
└──────────────────────────────────┘
```

### 4.2 Khi chưa đạt (< 16/20)

```
┌──────────────────────────────────┐
│   😢 Chưa đạt yêu cầu           │
│   Kết quả: 12/20 câu đúng        │
│   Cần đúng ít nhất 16/20 câu    │
│   để nhận điểm xếp hạng.        │
│                                  │
│  [Thử lại]                       │
└──────────────────────────────────┘
```

---

## 5. Yêu cầu kỹ thuật bổ sung

### 5.1 Backend / Database

- Thêm bảng `user_lesson_completions`:
  ```sql
  CREATE TABLE user_lesson_completions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    lesson_id VARCHAR(100) NOT NULL,  -- VD: "hiragana-luyen-tap", "luyen-tap-tong-hop"
    first_completed_at TIMESTAMP,
    last_completed_at TIMESTAMP,
    total_completions INT DEFAULT 0,
    UNIQUE(user_id, lesson_id)
  );
  ```

- Thêm cột `ranking_points` vào bảng `users` (hoặc bảng profile tương đương)

### 5.2 API Endpoints cần thêm

```
POST /api/lessons/complete
Body: { lessonId, correctCount, totalQuestions }
Response: { passed, pointsEarned, isFirstCompletion, totalPoints }

GET /api/users/ranking-points
Response: { totalPoints, rank }
```

### 5.3 File âm thanh

- Định dạng: MP3, tần số mẫu 44.1kHz
- Tên file quy ước: `{character}.mp3` — VD: `o.mp3`, `nya.mp3`, `ne.mp3`
- Lưu trữ: `/public/audio/hiragana/`, `/public/audio/katakana/`

---

## 6. Tóm tắt nhanh

| Hạng mục | Chi tiết |
|---|---|
| Điều kiện pass | Đúng ≥ 16/20 câu |
| Điểm lần đầu - Luyện tập tổng hợp | +52 điểm |
| Điểm lần đầu - Hiragana/Katakana/Số đếm | +32 điểm |
| Điểm lần 2 trở đi (tất cả) | +2 điểm |
| Dạng câu hỏi mới | Nghe và chọn đáp án (3 lựa chọn) |
| Số câu mỗi bài | 20 câu (mix đọc + nghe) |