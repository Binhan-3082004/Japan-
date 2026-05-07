# Prompt: Trang học bài & Admin quản lý từ vựng — NihonGo

## Phạm vi

Hai phần chính cần xây dựng:
1. **`/learn/:courseId/:lessonId`** — Trang học bài (sidebar 6 mục, hiển thị dữ liệu Từ vựng)
2. **`/admin/vocabulary`** — Trang admin quản lý và nhập liệu từ vựng

---

# PHẦN 1 — TRANG HỌC BÀI

## Route & điều kiện truy cập

```
/learn/:courseId/:lessonId
Ví dụ: /learn/n5/n5_lesson_01

Middleware guard:
- Phải đăng nhập
- lesson phải có status "unlocked" hoặc "completed" trong lesson_progress của user
- Nếu "locked" → redirect về /learn/:courseId với toast "Hoàn thành bài trước để mở khoá"
```

---

## Layout tổng thể

```
┌──────────────────────────────────────────────────────────┐
│ Navbar (đã có)                                           │
├───────────────┬──────────────────────────────────────────┤
│               │ Breadcrumb: Học tập > N5 > Bài 1        │
│  Sidebar      ├──────────────────────────────────────────┤
│  (220px)      │                                          │
│               │         Vùng nội dung chính             │
│               │         (flex: 1, padding 24px)         │
│               │                                          │
└───────────────┴──────────────────────────────────────────┘
```

---

## Sidebar — Danh mục bài học

```
┌─────────────────────────┐
│  Bài 1 — N5             │  ← tên bài nhỏ phía trên
│  ─────────────────────  │
│  📖 Từ vựng        ✓   │  ← active + completed
│  漢 Kanji              │  ← available (placeholder)
│  文 Ngữ pháp           │  ← available
│  🎧 Nghe hiểu          │  ← available
│  📄 Đọc hiểu           │  ← available
│  ─────────────────────  │
│  ✏️ Luyện tập qua bài  │  ← chỉ mở khi xem đủ các mục
└─────────────────────────┘
```

**Sidebar width:** `220px`, background `var(--color-background-primary)`, border-right `0.5px solid var(--color-border-tertiary)`

**Mỗi nav item:**
- Height: `44px`, padding: `0 16px`, display flex, align-items center, gap 10px
- Font-size: `13px`
- Icon: SVG 16x16 hoặc text symbol (漢, 文), color `var(--color-text-secondary)`
- Trạng thái active: background `#EEEDFE`, color `#534AB7`, font-weight `500`, border-left `3px solid #534AB7`
- Trạng thái completed: thêm dấu ✓ màu `#1D9E75` bên phải
- Trạng thái locked (chưa đủ điều kiện): opacity `0.4`, cursor `not-allowed`

**Item "Luyện tập qua bài"** — tách riêng bằng divider:
- Chỉ clickable khi tất cả 5 mục học (từ vựng → đọc hiểu) đã có `viewed = true`
- Khi locked: tooltip "Hoàn thành tất cả nội dung bài để mở khoá luyện tập"
- Khi available: background nhẹ `#EEEDFE`, color `#534AB7`
- Khi passed: thêm badge `✓ Đã qua` màu xanh lá

**Dữ liệu sidebar items:**
```typescript
const LESSON_SECTIONS = [
  { id: 'vocabulary', label: 'Từ vựng',         icon: 'book'     },
  { id: 'kanji',      label: 'Kanji',            icon: 'kanji'    },
  { id: 'grammar',    label: 'Ngữ pháp',         icon: 'grammar'  },
  { id: 'listening',  label: 'Nghe hiểu',        icon: 'headphone'},
  { id: 'reading',    label: 'Đọc hiểu',         icon: 'reading'  },
]
// "Luyện tập qua bài" là section đặc biệt, tách riêng
```

**Lưu ý quan trọng:** Hôm nay chỉ implement dữ liệu và UI đầy đủ cho tab **Từ vựng**. Các tab còn lại (Kanji, Ngữ pháp, Nghe hiểu, Đọc hiểu) render placeholder:

```tsx
// Placeholder component cho các section chưa có dữ liệu
<ComingSoonSection title="Kanji" />
// Hiện hình minh hoạ + text "Nội dung đang được cập nhật"
```

---

## Tab Từ vựng — UI chi tiết

### Header khu vực nội dung

```
← Bài trước          Bài 1 — Từ vựng (1/37)          Bài tiếp →
                     [●●●●●●░░░░░░░░░░░░]  18%
```

- Số thứ tự từ: `font-size: 14px`, `color: var(--color-text-secondary)`, căn giữa
- Progress bar: `height: 4px`, màu `#7F77DD`, `border-radius: 2px`, width = `(currentIndex/total)*100%`
- Nút prev/next: icon mũi tên SVG, disabled khi ở đầu/cuối

### Card từ vựng chính

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  ┌──────────────────┐   ┌─────────────────────────────────┐│
│  │                  │   │  Từ vựng          Nghĩa         ││
│  │   Hình minh hoạ  │   │  わたし           Tôi           ││
│  │   (300x220px)    │   ├─────────────────────────────────┤│
│  │                  │   │  Kanji            Âm Hán Việt   ││
│  │  [🔊]  [🎤]      │   │  私               Tư            ││
│  │                  │   ├─────────────────────────────────┤│
│  └──────────────────┘   │  Ví dụ                          ││
│                         │  わたしは しずかです。           ││
│                         │  Tôi yên lặng.                  ││
│                         │                                 ││
│                         │         [Luyện tập →]           ││
│                         └─────────────────────────────────┘│
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Card wrapper:** background `var(--color-background-primary)`, border `0.5px solid var(--color-border-tertiary)`, border-radius `var(--border-radius-lg)`, padding `24px`

**Cột trái — Hình minh hoạ:**
- `width: 300px`, `flex-shrink: 0`
- Hình ảnh: `width: 100%`, `border-radius: var(--border-radius-md)`, `object-fit: cover`
- Fallback nếu không có ảnh: placeholder background `var(--color-background-secondary)` + icon SVG trung tâm
- Bên dưới hình: 2 nút tròn (🔊 và 🎤), `width: 44px`, `height: 44px`, `border-radius: 50%`
  - Nút 🔊 (phát âm): border `1.5px solid #1D9E75`, icon speaker màu `#1D9E75`
  - Nút 🎤 (thu âm): border `1.5px solid #D4537E`, icon mic màu `#D4537E`

**Cột phải — Thông tin từ:**
Dùng table-like layout với label + value:

```
┌─────────────────┬──────────────────────┐
│  Từ vựng        │  Nghĩa               │  ← header row, bg #F1EFE8, font-weight 500
│  わたし         │  Tôi                 │  ← value row, font-size 20px cho từ JP
├─────────────────┼──────────────────────┤
│  Kanji          │  Âm Hán Việt         │  ← header row
│  私             │  Tư                  │  ← value
├─────────────────┴──────────────────────┤
│  Ví dụ                                 │  ← full-width header
│  わたしは しずかです。                  │  ← tiếng Nhật, font-size 15px
│  (Tôi yên lặng.)                        │  ← dịch, color secondary, italic
└────────────────────────────────────────┘
```

- Cell headers: background `#F1EFE8`, font-size `12px`, font-weight `500`, color `var(--color-text-secondary)`, text-align `center`, padding `8px 16px`
- Cell values: font-size `18px` cho từ Nhật, `15px` cho nghĩa Việt, text-align `center`, padding `12px 16px`
- Nếu không có Kanji hoặc Âm Hán: hiển thị `—` màu `var(--color-text-tertiary)`
- Border giữa các cell: `0.5px solid var(--color-border-tertiary)`

**Nút Luyện tập:**
- Bên dưới table, căn phải
- Style: background `#534AB7`, color `#EEEDFE`, height `38px`, padding `0 20px`, border-radius `var(--border-radius-md)`, font-size `13px`, font-weight `500`
- Icon bút chì bên trái nút
- Click → mở modal luyện tập nhanh (xem phần dưới)

### Modal luyện tập nhanh (khi bấm "Luyện tập")

```
┌─────────────────────────────────────────────────────┐
│  overlay tối                                        │
│  ┌───────────────────────────────────────────────┐  │
│  │                                               │  │
│  │  ┌────────────┬────────────┐                 │  │
│  │  │  Nguyên gốc│   Kanji   │                 │  │
│  │  │  わたし    │    私     │                 │  │
│  │  └────────────┴────────────┘                 │  │
│  │  ┌──────────────────────────┐                │  │
│  │  │  Nghĩa                  │                 │  │
│  │  │  Tôi                    │                 │  │
│  │  └──────────────────────────┘                │  │
│  │                                               │  │
│  │  [🎤]  [🔊]                                  │  │
│  │                                               │  │
│  │  Kết quả giọng nói                           │  │
│  │  私。                                        │  │
│  │  ★★★★★                                      │  │
│  │  Rất tốt                                     │  │
│  │                                               │  │
│  │              [Đóng]  [Từ tiếp →]             │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

**Overlay:** `position: fixed`, `inset: 0`, `background: rgba(0,0,0,0.5)`, `z-index: 50`
**Modal card:** `width: 520px`, `max-height: 90vh`, `border-radius: var(--border-radius-lg)`, background trắng, `margin: auto`

**Phần "Kết quả giọng nói"** (hiện sau khi user bấm 🎤 và nói):
- Text nhận dạng: font-size `15px`, màu secondary
- 5 sao đánh giá: màu `#EF9F27`, font-size `28px`
- Label chất lượng: "Rất tốt" / "Tốt" / "Cần cải thiện" — màu tương ứng xanh/xanh dương/cam

**Logic đánh giá giọng nói (giả lập, thực tế cần Web Speech API):**
```typescript
// Dùng Web Speech API SpeechRecognition
const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)()
recognition.lang = 'ja-JP'
recognition.onresult = (event) => {
  const transcript = event.results[0][0].transcript
  const confidence = event.results[0][0].confidence  // 0-1
  setVoiceResult({ text: transcript, stars: Math.round(confidence * 5) })
}
```

### Điều hướng giữa các từ

- Bàn phím: `ArrowLeft` = từ trước, `ArrowRight` = từ tiếp
- Nút prev/next hai bên card
- Swipe gesture (mobile): left = next, right = prev
- Khi xem từ cuối cùng: nút "Hoàn thành từ vựng" thay cho "Từ tiếp →"
  → Gọi API `POST /api/lessons/:lessonId/vocabulary/viewed`
  → Cập nhật sidebar: Từ vựng có dấu ✓

### Trạng thái hoàn thành tab Từ vựng

Sau khi user xem hết tất cả từ (đến từ cuối):
```typescript
// Auto-mark khi index = total - 1
useEffect(() => {
  if (currentIndex === vocabulary.length - 1 && !vocabViewed) {
    markVocabViewed()  // gọi API + cập nhật local state
  }
}, [currentIndex])
```

---

## Tab Luyện tập qua bài — Điều kiện & UI

**Điều kiện mở:** `vocabViewed && kanjiViewed && grammarViewed && listeningViewed && readingViewed`
(Hiện tại chỉ cần `vocabViewed = true` nếu các tab kia chưa có data)

**Yêu cầu qua bài:** đúng ≥ 15/20 câu (≥ 75%)

**UI quiz:**
- 20 câu trắc nghiệm 4 đáp án, random từ ngân hàng câu của bài
- Progress: "Câu 5/20" + progress bar
- Sau khi chọn đáp án: hiện màu đúng/sai ngay lập tức
- Nút "Câu tiếp" xuất hiện sau khi chọn

**Màn hình kết quả:**
```
Kết quả luyện tập — Bài 1
────────────────────────────
  16 / 20 câu đúng — 80%

  ✓ Bài đã được mở khoá     ← nếu ≥ 75%
  + 50 điểm xếp hạng

[Xem lại đáp án]   [Bài tiếp theo →]
```

Nếu < 75%:
```
  ✗ Chưa đạt (cần 15/20 câu)
  Bạn đạt: 12/20 câu

[Làm lại]   [Ôn từ vựng lại]
```

---

# PHẦN 2 — TRANG ADMIN QUẢN LÝ TỪ VỰNG

## Route & phân quyền

```
/admin/vocabulary          → Danh sách từ vựng
/admin/vocabulary/new      → Thêm từ mới
/admin/vocabulary/:id/edit → Sửa từ

Middleware: role phải là "admin", nếu không → redirect /
```

---

## Trang danh sách `/admin/vocabulary`

### Layout

```
┌──────────────────────────────────────────────────────────────┐
│  Admin sidebar (200px)  │  Content area                      │
│  - Dashboard            │  ┌──────────────────────────────┐  │
│  - Từ vựng [active]     │  │  Header + filters + actions  │  │
│  - Kanji                │  ├──────────────────────────────┤  │
│  - Ngữ pháp             │  │  Table danh sách từ vựng     │  │
│  - Câu hỏi              │  │                              │  │
│  - Người dùng           │  │  Pagination                  │  │
│  - Đề thi               │  └──────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

### Header content area

```
Quản lý từ vựng                      [+ Thêm từ mới]
───────────────────────────────────────────────────────
[🔍 Tìm kiếm...]  [Cấp độ ▾]  [Loại từ ▾]  [Xuất CSV]
```

- Nút "Thêm từ mới": primary button, navigate `/admin/vocabulary/new`
- Search: debounce 300ms, tìm theo từ/nghĩa/kanji
- Filter cấp độ: dropdown "Tất cả / N5 / N4 / N3 / N2 / N1"
- Filter loại từ: "Tất cả / Danh từ / Động từ / Tính từ / Phó từ"

### Bảng danh sách

| # | Hình | Từ vựng | Kanji | Nghĩa | Cấp độ | Loại từ | Hành động |
|---|------|---------|-------|-------|--------|---------|-----------|
| 1 | [img] | わたし | 私 | Tôi | N5 | Đại từ | [Sửa] [Xoá] |

**Chi tiết bảng:**
- Column "Hình": thumbnail `40x40px`, border-radius `6px`, object-fit cover. Nếu không có: icon placeholder
- Column "Từ vựng": font-size `15px`, font-weight `500`
- Column "Kanji": hiển thị `—` nếu không có
- Nút Sửa: link button màu `#534AB7`
- Nút Xoá: link button màu `#A32D2D`, click → hiện confirm dialog
- Pagination: 20 items/trang, hiện "Trang 1/5 · 94 từ tổng cộng"

---

## Trang thêm/sửa từ vựng `/admin/vocabulary/new`

### Layout form

```
← Danh sách từ vựng                               (breadcrumb)

Thêm từ vựng mới                                  (h1)
──────────────────────────────────────────────────

┌──────────────────────────┬───────────────────────────────────┐
│  Preview card (trái)     │  Form nhập liệu (phải)            │
│  (giống card học bài)    │                                   │
│                          │                                   │
└──────────────────────────┴───────────────────────────────────┘

                    [Huỷ]  [Lưu nháp]  [Lưu & Thêm tiếp]
```

---

### Cột trái — Preview card (realtime)

Live preview cập nhật ngay khi admin gõ vào form bên phải. Giống hệt card từ vựng người học thấy:
- Hiện hình ảnh đã upload (hoặc placeholder)
- Hiện từ vựng, Kanji, nghĩa, âm Hán, ví dụ
- Nút 🔊 và 🎤 (hoạt động)

Thêm badge góc trên: `Preview` — background `#FAEEDA`, color `#633806`

---

### Cột phải — Form nhập liệu

#### Section 1: Hình ảnh minh hoạ

```
Hình ảnh minh hoạ
──────────────────
┌────────────────────────────────────────┐
│                                        │
│    Kéo thả ảnh vào đây hoặc           │
│    [Chọn từ máy tính]                  │
│                                        │
│    PNG, JPG, WEBP · Tối đa 2MB         │
└────────────────────────────────────────┘
```
- Dropzone: border `2px dashed var(--color-border-secondary)`, border-radius `var(--border-radius-lg)`
- Khi có ảnh: hiện thumbnail + nút "Xoá ảnh"
- Upload lên S3/storage, lưu URL vào DB
- Gợi ý tìm ảnh: link "Tìm ảnh minh hoạ trên Unsplash →" (mở tab mới)

#### Section 2: Thông tin từ

```
Cấp độ JLPT *
[N5] [N4] [N3] [N2] [N1]  ← pill select, required

Từ vựng (Hiragana/Katakana) *
[___________________________]
placeholder: "わたし"

Nghĩa tiếng Việt *
[___________________________]
placeholder: "Tôi, tự tôi"

Loại từ *
[Danh từ ▾]
options: Danh từ / Động từ nhóm 1,2,3 / Tính từ い,な / Phó từ / Đại từ / Liên từ / Thán từ
```

#### Section 3: Kanji & Âm Hán (tùy chọn)

```
Kanji (nếu có)               Âm Hán Việt (nếu có)
[_____________________]      [_____________________]
placeholder: "私"             placeholder: "Tư"
```

2 cột ngang, cùng 1 row.

#### Section 4: Ví dụ minh hoạ

```
Câu ví dụ (tiếng Nhật) *
[Textarea, min-height 60px]
placeholder: "わたしは しずかです。"

Nghĩa câu ví dụ (tiếng Việt) *
[Textarea, min-height 60px]
placeholder: "Tôi yên lặng."
```

#### Section 5: Audio & Kiểm tra giọng nói

```
──────────────────────────────────────────────────────
Kiểm tra âm thanh & giọng nói
──────────────────────────────────────────────────────

[🔊 Nghe giọng đọc mẫu]    ← dùng Web Speech API text-to-speech
                               lang="ja-JP", utterance = từ vựng

[🎤 Kiểm tra giọng nói]    ← dùng Web Speech API recognition
                               lang="ja-JP"

                    ← Khi bấm 🎤, hiện:
                    ┌──────────────────────────────────┐
                    │  Kết quả giọng nói               │
                    │  Nhận dạng: わたし               │
                    │  ★★★★★  Rất tốt                 │
                    └──────────────────────────────────┘

[▶ Xem trước dạng tĩnh]    ← mở modal preview card từ vựng
                               giống giao diện người học thấy
```

**Nút nghe mẫu:**
- Height: `40px`, border: `1.5px solid #1D9E75`, color: `#0F6E56`, background: `none`, border-radius: `var(--border-radius-md)`
- Icon loa SVG màu `#1D9E75`
- Khi đang phát: icon đổi thành "đang phát", button disabled

**Nút thu âm:**
- Height: `40px`, border: `1.5px solid #D4537E`, color: `#993556`, background: `none`
- Icon mic SVG màu `#D4537E`
- Khi đang thu: icon nhấp nháy (CSS animation), label "Đang nghe..."
- Timeout sau 5 giây nếu không có input

**Đánh giá giọng nói:**
```typescript
function evaluateVoice(transcript: string, target: string): { stars: number; label: string } {
  // So sánh độ tương đồng đơn giản
  const similarity = transcript.trim() === target.trim() ? 1.0
    : transcript.includes(target) ? 0.8
    : 0.5

  if (similarity >= 0.9) return { stars: 5, label: 'Rất tốt' }
  if (similarity >= 0.7) return { stars: 4, label: 'Tốt' }
  if (similarity >= 0.5) return { stars: 3, label: 'Khá' }
  return { stars: 2, label: 'Cần cải thiện' }
}
```

**Nút xem trước dạng tĩnh:**
- Mở modal overlay với card từ vựng đúng y như người học thấy
- Tất cả field đều tĩnh (không edit được trong modal)
- Nút đóng modal góc phải

---

### Action buttons (cuối form)

```
[Huỷ]   [Lưu nháp]   [Lưu & Thêm từ tiếp]
```

- "Huỷ": navigate về danh sách
- "Lưu nháp": lưu với `status = 'draft'`, không hiển thị cho học viên
- "Lưu & Thêm từ tiếp": lưu và reset form để nhập từ tiếp theo (giữ lại cấp độ đang chọn)
- Validation trước khi save: required fields highlight đỏ nếu thiếu

---

## DATABASE — Bảng vocabulary đầy đủ

```sql
-- Learning Service DB
vocabulary (
  id              BIGINT PRIMARY KEY AUTO_INCREMENT,
  word            VARCHAR(100) NOT NULL,   -- hiragana/katakana: "わたし"
  kanji           VARCHAR(100),            -- "私" (nullable)
  meaning_vi      VARCHAR(255) NOT NULL,   -- "Tôi"
  meaning_en      VARCHAR(255),            -- "I, myself" (optional)
  sino_vietnamese VARCHAR(100),            -- âm Hán Việt: "Tư" (nullable)
  part_of_speech  VARCHAR(50),             -- "Danh từ", "Động từ nhóm 1"
  jlpt_level      ENUM('N5','N4','N3','N2','N1') NOT NULL,
  example_jp      TEXT,                    -- câu ví dụ tiếng Nhật
  example_vi      TEXT,                    -- nghĩa câu ví dụ
  image_url       VARCHAR(500),            -- URL hình minh hoạ
  audio_url       VARCHAR(500),            -- URL file audio (nếu có)
  status          ENUM('draft','published') DEFAULT 'published',
  created_by      BIGINT,                  -- admin user id
  created_at      DATETIME DEFAULT NOW(),
  updated_at      DATETIME DEFAULT NOW() ON UPDATE NOW()
)

-- Quan hệ bài học — từ vựng
lesson_vocabulary (
  lesson_id       VARCHAR(50),
  vocabulary_id   BIGINT,
  order_index     INT,
  PRIMARY KEY (lesson_id, vocabulary_id)
)
```

---

## API ENDPOINTS

### Học bài (Learning Service)

```
# Từ vựng của bài học (có phân trang)
GET  /api/lessons/:lessonId/vocabulary
     → { items: VocabularyItem[], total: number, lessonTitle: string }

# Đánh dấu đã xem hết từ vựng
POST /api/lessons/:lessonId/sections/vocabulary/viewed
     → { success: true, nextUnlocked: boolean }

# Lấy câu hỏi luyện tập
GET  /api/lessons/:lessonId/practice/questions
     → { questions: Question[], total: 20 }

# Nộp bài luyện tập
POST /api/lessons/:lessonId/practice/submit
     Body: { answers: { [questionId]: 'A'|'B'|'C'|'D' } }
     → { score, passed, correctCount, pointsEarned, nextLessonId }
```

### Admin (Learning Service — yêu cầu role admin)

```
# Danh sách từ vựng (có filter + search + pagination)
GET  /api/admin/vocabulary?level=N5&search=わたし&page=1&limit=20

# Tạo từ mới
POST /api/admin/vocabulary
     Body: VocabularyCreateDto

# Cập nhật từ
PUT  /api/admin/vocabulary/:id
     Body: VocabularyUpdateDto

# Xoá từ
DELETE /api/admin/vocabulary/:id

# Upload hình minh hoạ
POST /api/admin/vocabulary/upload-image
     Body: FormData (file)
     → { url: string }
```

---

## CẤU TRÚC FILE FRONTEND

```
/src/pages/learn/
  LessonPage.tsx              ← layout chính (sidebar + content)
  sections/
    VocabularySection.tsx     ← tab từ vựng đầy đủ
    KanjiSection.tsx          ← placeholder "đang cập nhật"
    GrammarSection.tsx        ← placeholder
    ListeningSection.tsx      ← placeholder
    ReadingSection.tsx        ← placeholder
    PracticeSection.tsx       ← quiz luyện tập qua bài

/src/pages/learn/components/
  LessonSidebar.tsx           ← menu 6 mục
  VocabularyCard.tsx          ← card từ với 2 cột
  VoiceModal.tsx              ← modal luyện tập + voice result
  PracticeQuiz.tsx            ← component quiz 20 câu
  PracticeResult.tsx          ← màn hình kết quả

/src/pages/admin/
  AdminLayout.tsx             ← sidebar admin chung
  vocabulary/
    VocabularyListPage.tsx    ← /admin/vocabulary
    VocabularyFormPage.tsx    ← /admin/vocabulary/new và /:id/edit
    VocabularyTable.tsx       ← bảng danh sách
    VocabularyPreview.tsx     ← live preview card bên trái form
    ImageDropzone.tsx         ← upload hình
    VoiceChecker.tsx          ← section TTS + voice recognition

/src/hooks/learn/
  useLessonSections.ts        ← track viewed status cho 5 sections
  useVocabulary.ts            ← fetch + navigate từng từ
  usePractice.ts              ← state quiz + submit
  useSpeech.ts                ← Web Speech API wrapper (TTS + STT)

/src/hooks/admin/
  useVocabularyAdmin.ts       ← CRUD vocabulary
  useImageUpload.ts           ← upload hình lên storage
```

---

## Web Speech API — useSpeech hook

```typescript
export function useSpeech() {

  // Text-to-Speech
  function speak(text: string, lang = 'ja-JP') {
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = lang
    utter.rate = 0.85    // hơi chậm để người học nghe rõ
    window.speechSynthesis.speak(utter)
  }

  // Speech-to-Text
  function startListening(onResult: (text: string, confidence: number) => void) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Trình duyệt không hỗ trợ nhận dạng giọng nói')
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = 'ja-JP'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onresult = (e) => {
      const result = e.results[0][0]
      onResult(result.transcript, result.confidence)
    }
    recognition.start()
    return recognition  // caller có thể gọi .stop()
  }

  return { speak, startListening }
}
```

---

## NOTES QUAN TRỌNG

1. **Dữ liệu hôm nay:** Chỉ implement đầy đủ tab **Từ vựng**. 4 tab còn lại (Kanji, Ngữ pháp, Nghe, Đọc) chỉ cần render placeholder `<ComingSoonSection />` với message "Nội dung đang được cập nhật".

2. **Luyện tập qua bài:** Unlock khi `vocabViewed = true`. Sau khi có đầy đủ 5 tab, rule sẽ cần cả 5 điều kiện. Code nên dùng mảng boolean để dễ mở rộng:
   ```typescript
   const canPractice = sectionViews.every(Boolean)
   // sectionViews = [vocabViewed, kanjiViewed, grammarViewed, listeningViewed, readingViewed]
   ```

3. **Pass condition luyện tập:** `score >= 15/20` (75%). Backend tính điểm, không tin client.

4. **Web Speech API browser support:** Chủ yếu Chrome/Edge. Cần fallback: nếu không hỗ trợ, ẩn nút 🎤 và hiện thông báo "Tính năng này chỉ hỗ trợ trên Chrome/Edge".

5. **Admin image upload:** Cần configure CORS cho storage bucket. Giới hạn file 2MB, accept `image/png,image/jpeg,image/webp`.