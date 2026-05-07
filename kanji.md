# Prompt: Trang Kanji học tập & Admin quản lý Kanji — NihonGo

## Phạm vi

Hai phần chính:
1. **Tab Kanji** trong trang học bài `/learn/:courseId/:lessonId` — hiển thị từng chữ Kanji với stroke order animation tự động + ảnh minh hoạ, âm Hán, nghĩa, Onyomi, Kunyomi, ví dụ
2. **Admin `/admin/kanji`** — thêm/sửa/xoá Kanji, gán vào từng bài. **Stroke order và ảnh minh hoạ được tự động lấy từ nguồn mở — admin không cần upload tay.**

---

## PHẦN 0 — TỰ ĐỘNG LẤY STROKE ORDER & ẢNH MINH HOẠ

### Vấn đề

Khi admin chỉ nhập 1 ký tự Kanji (ví dụ "一"), hệ thống cần tự động có:
- **Stroke order animation** (thứ tự nét viết như ảnh mẫu)
- **Ảnh minh hoạ** (hình thanh gỗ, mặt trời... liên tưởng ý nghĩa)

Không yêu cầu admin upload tay → dùng hoàn toàn từ nguồn mở.

---

### A. Stroke Order — KanjiVG (nguồn chính thức, miễn phí)

**KanjiVG** là dataset SVG nguồn mở chứa thứ tự nét của ~13.000 chữ Kanji/Kana, được maintain bởi Ulrich Apel.

#### Cách lấy SVG theo Unicode

```typescript
// Mỗi chữ Kanji có 1 file SVG trên GitHub KanjiVG
// Tên file = Unicode codepoint, 5 chữ số, zero-padded
// Ví dụ: 一 = U+4E00 → "04e00.svg"

function getKanjiVGUrl(character: string): string {
  const codepoint = character.codePointAt(0)!
    .toString(16)
    .padStart(5, '0')
  return `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${codepoint}.svg`
}

// Ví dụ:
// 一 → 04e00.svg
// 二 → 04e8c.svg
// 人 → 04eba.svg
// 日 → 065e5.svg
// 山 → 05c71.svg
```

#### Lấy SVG và parse thứ tự nét

```typescript
async function fetchStrokeOrderSVG(character: string): Promise<string | null> {
  try {
    const url = getKanjiVGUrl(character)
    const response = await fetch(url)
    if (!response.ok) return null   // chữ không có trong KanjiVG
    return await response.text()    // trả về SVG string
  } catch {
    return null
  }
}
```

#### Animate từng nét với thư viện `kanjiVG-animate`

**Option A — Dùng npm package (recommend):**
```bash
npm install kanji-stroke-order-viewer
# hoặc
npm install kanjivg-stroke-order
```

```tsx
// Component StrokeOrderViewer
import { KanjiStrokeOrder } from 'kanji-stroke-order-viewer'

function StrokeOrderViewer({ character }: { character: string }) {
  return (
    <KanjiStrokeOrder
      kanji={character}
      size={280}
      strokeColor="#1a1a1a"
      orderIndicatorSize={14}
      animationSpeed={0.8}  // giây mỗi nét
      showStrokes={true}
      showNumbers={true}    // hiện số thứ tự nét
    />
  )
}
```

**Option B — Tự implement với Canvas API (không cần npm):**
```typescript
// 1. Fetch SVG từ KanjiVG
// 2. Parse các <path> element (mỗi path = 1 nét)
// 3. Vẽ từng nét lên Canvas theo thứ tự với setTimeout

async function animateKanji(canvas: HTMLCanvasElement, character: string) {
  const svgText = await fetchStrokeOrderSVG(character)
  if (!svgText) return

  const parser = new DOMParser()
  const doc = parser.parseFromString(svgText, 'image/svg+xml')
  const paths = Array.from(doc.querySelectorAll('path'))

  const ctx = canvas.getContext('2d')!
  canvas.width = 280
  canvas.height = 280

  // Vẽ nền chữ mờ (trạng thái cuối)
  drawAllStrokes(ctx, paths, 'rgba(0,0,0,0.08)')

  // Animate từng nét
  for (let i = 0; i < paths.length; i++) {
    await new Promise(resolve => setTimeout(resolve, 600))
    drawStroke(ctx, paths[i], '#1a1a1a')
    drawStrokeNumber(ctx, paths[i], i + 1)
  }
}
```

#### Lưu SVG vào Database khi admin thêm Kanji

Thay vì fetch từ GitHub mỗi lần, **lưu SVG content vào DB** khi tạo Kanji:

```typescript
// Trong service backend khi POST /api/admin/kanji
async function createKanji(dto: KanjiCreateDto) {
  // 1. Tự động fetch stroke order SVG
  const svgContent = await fetchKanjiVGSvg(dto.character)

  // 2. Lưu vào DB
  const kanji = await db.kanji.create({
    data: {
      ...dto,
      strokeOrderSvg: svgContent,   // lưu SVG string vào DB
      strokeCount: svgContent
        ? countStrokes(svgContent)  // đếm số nét tự động từ SVG
        : dto.strokeCount,
    }
  })
  return kanji
}

function countStrokes(svgContent: string): number {
  const matches = svgContent.match(/<path/g)
  return matches ? matches.length : 0
}
```

```sql
-- Thêm cột vào bảng kanji
ALTER TABLE kanji ADD COLUMN stroke_order_svg MEDIUMTEXT;
-- MEDIUMTEXT để chứa SVG ~5-50KB
```

---

### B. Ảnh minh hoạ — Jisho.org API + Wikimedia

Ảnh minh hoạ liên tưởng (như hình thanh gỗ cho chữ 一) **không có nguồn tự động chuẩn xác**. Có 3 hướng xử lý:

#### Hướng 1 (Recommend — đơn giản nhất): Không dùng ảnh minh hoạ, dùng stroke order animation làm nội dung chính

Thay vì ảnh minh hoạ mang tính liên tưởng (cần người tạo thủ công), **cột trái hiển thị stroke order animation lớn** — đây là nội dung có giá trị học tập cao hơn.

```
┌──────────────────┐   ┌────────────────────────────┐
│                  │   │          一                │
│  Stroke Order    │   │  (chữ Kanji, 72px)         │
│  Animation       │   ├────────────────────────────┤
│  (280x280px)     │   │  Âm Hán     │  Nghĩa      │
│                  │   │  NHẤT       │  Một        │
│  [▶ Phát lại]    │   ├─────────────┼─────────────┤
│  [🔊 Phát âm]    │   │  Onyomi     │  Kunyomi    │
└──────────────────┘   │  イチ・イツ   │  ひと       │
                       ├────────────────────────────┤
                       │  Ví dụ                     │
                       │  一つ — Một cái   [🔊]     │
                       └────────────────────────────┘
```

#### Hướng 2: Tự động tìm ảnh từ Wikimedia Commons

```typescript
// Tìm ảnh minh hoạ Kanji từ Wikimedia Commons API
async function fetchKanjiImage(character: string): Promise<string | null> {
  // Wikimedia Commons có nhiều ảnh liên quan đến chữ Kanji
  const searchTerm = `kanji ${character} mnemonic`
  const url = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(searchTerm)}&srnamespace=6&format=json&origin=*`

  try {
    const res = await fetch(url)
    const data = await res.json()
    // Lấy ảnh đầu tiên nếu có
    if (data.query?.search?.length > 0) {
      return getWikimediaImageUrl(data.query.search[0].title)
    }
    return null
  } catch {
    return null
  }
}
```

**Kết quả:** Chất lượng ảnh không đảm bảo liên quan đến nghĩa Kanji → không recommend cho production.

#### Hướng 3: Admin upload ảnh thủ công khi cần (optional)

Giữ field `image_url` trong DB nhưng là **optional, không bắt buộc**. Admin chỉ upload ảnh cho những chữ quan trọng:
- Nếu có `image_url`: hiện ảnh minh hoạ + stroke order nhỏ bên cạnh
- Nếu không có: chỉ hiện stroke order animation (đủ dùng)

---

### C. Kết hợp — Logic hiển thị cột trái

```typescript
function KanjiLeftPanel({ kanji }: { kanji: KanjiItem }) {
  const hasImage = !!kanji.imageUrl
  const hasSvg   = !!kanji.strokeOrderSvg

  if (hasImage) {
    return (
      <>
        {/* Hình minh hoạ */}
        <img src={kanji.imageUrl} className="kanji-illustration" />
        {/* Stroke order nhỏ bên dưới */}
        {hasSvg && <StrokeOrderMini svg={kanji.strokeOrderSvg} size={120} />}
        <SpeakButton kanji={kanji} />
      </>
    )
  }

  // Không có ảnh → hiện stroke order lớn
  return (
    <>
      {hasSvg
        ? <StrokeOrderViewer svg={kanji.strokeOrderSvg} size={280} />
        : <KanjiPlaceholder character={kanji.character} />
      }
      <SpeakButton kanji={kanji} />
      <ReplayButton />  {/* Phát lại animation */}
    </>
  )
}
```

---

### D. Nút "Vẽ lại" (Replay animation)

Giống nút ↺ trong ảnh mẫu Kohi:

```tsx
function ReplayButton({ onReplay }: { onReplay: () => void }) {
  return (
    <button className="replay-btn" onClick={onReplay}>
      <svg width="16" height="16" viewBox="0 0 16 16">
        <path d="M2 8a6 6 0 1 1 1.5 4" stroke="currentColor" strokeWidth="1.5"
              fill="none" strokeLinecap="round"/>
        <path d="M2 12V8h4" stroke="currentColor" strokeWidth="1.5"
              fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      Vẽ lại
    </button>
  )
}
```

Style: `border: 1.5px solid var(--color-border-secondary)`, `border-radius: 8px`, `padding: 6px 14px`

---

### E. Fallback khi Kanji không có trong KanjiVG

Một số chữ hiếm hoặc chữ Kana ghép không có trong KanjiVG:

```typescript
// Fallback: hiện chữ Kanji lớn trên nền ô luyện viết
function KanjiPlaceholder({ character }: { character: string }) {
  return (
    <div className="kanji-placeholder">
      {/* Ô luyện viết kiểu giấy kẻ ô */}
      <div className="kanji-grid-paper">
        <span className="kanji-char-large">{character}</span>
      </div>
      <p className="kanji-no-stroke">Chưa có hướng dẫn nét viết</p>
    </div>
  )
}
```

CSS ô luyện viết (giấy kẻ ô truyền thống Nhật):
```css
.kanji-grid-paper {
  width: 200px;
  height: 200px;
  border: 1.5px solid #ccc;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.kanji-grid-paper::before,
.kanji-grid-paper::after {
  content: '';
  position: absolute;
  background: #e8e8e8;
}
/* Đường chéo + đường thẳng chia 4 ô */
.kanji-grid-paper::before { width: 100%; height: 1px; top: 50%; }
.kanji-grid-paper::after  { width: 1px; height: 100%; left: 50%; }
```

---

### F. Tóm tắt — Khi admin thêm Kanji "一"

```
Admin nhập: character = "一"
    ↓
Backend tự động:
  1. getKanjiVGUrl("一") → "04e00.svg"
  2. fetch SVG từ KanjiVG GitHub
  3. countStrokes(svg) → strokeCount = 1  (tự điền)
  4. Lưu strokeOrderSvg vào DB

Frontend hiển thị:
  - Stroke order animation 280px (từ SVG trong DB)
  - Nút [▶ Phát lại] + [🔊 Phát âm]
  - Thông tin: Âm Hán / Nghĩa / Onyomi / Kunyomi / Ví dụ
```

**Admin không cần làm gì thêm** — chỉ cần nhập chữ Kanji, còn lại hệ thống tự xử lý.

---

## PHẦN 1 — TAB KANJI TRONG TRANG HỌC BÀI

### Vị trí trong sidebar

```
Từ vựng        ✓   ← completed
漢 Kanji       [active]
文 Ngữ pháp
🎧 Nghe hiểu
📄 Đọc hiểu
──────────────
✏️ Luyện tập qua bài
```

Tab Kanji unlock sau khi xem xong tab Từ vựng (`vocabViewed = true`).
Sau khi xem hết tất cả Kanji → tự động đánh dấu `kanjiViewed = true`.

---

### Layout card Kanji

```
1 / 18                         ← số thứ tự / tổng Kanji bài này
[← Trước]                [Tiếp →]

┌──────────────────────────────────────────────────────────────┐
│                                                              │
│  ┌──────────────────┐   ┌────────────────────────────────┐  │
│  │                  │   │                                │  │
│  │  Hình ví dụ      │   │         一                     │  │
│  │  minh hoạ        │   │    (chữ Kanji lớn, 72px)       │  │
│  │  (300x220px)     │   ├────────────────────────────────┤  │
│  │                  │   │  Âm Hán Việt  │  Nghĩa         │  │
│  │                  │   │  NHẤT         │  Một           │  │
│  │  [🔊 Phát âm]    │   ├────────────────────────────────┤  │
│  │                  │   │  Onyomi       │  Kunyomi        │  │
│  └──────────────────┘   │  イチ・イツ    │  ひと(つ)       │  │
│                         ├────────────────────────────────┤  │
│                         │  Ví dụ                         │  │
│                         │  一つ (ひとつ) — Một cái       │  │
│                         │  一月 (いちがつ) — Tháng 1     │  │
│                         └────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

---

### Chi tiết UI từng thành phần

#### Cột trái — Hình ví dụ + Phát âm

- Container: `width: 300px`, `flex-shrink: 0`
- Hình: `width: 100%`, `border-radius: var(--border-radius-md)`, `object-fit: cover`, max-height `220px`
- Fallback không có ảnh: placeholder background `var(--color-background-secondary)` + chữ Kanji lớn ở giữa màu `#D3D1C7`
- Bên dưới hình: **1 nút phát âm** (không có nút mic như từ vựng)

```tsx
// Nút phát âm Kanji — TTS tiếng Nhật
<button className="speak-btn" onClick={() => speak(kanji.onyomi[0], 'ja-JP')}>
  <SpeakerIcon />  Phát âm
</button>
```

Style nút: `height: 38px`, `border: 1.5px solid #1D9E75`, `color: #0F6E56`, `border-radius: var(--border-radius-md)`, `width: 100%`, `margin-top: 12px`

#### Cột phải — Thông tin Kanji

Dùng table-like layout, các cell header có background `#F1EFE8`:

```
┌─────────────────────────────────────────────────────┐
│                    一                               │  ← chữ Kanji, font-size 72px, text-align center
│                                                     │     padding-top 16px, padding-bottom 16px
├─────────────────────────────┬───────────────────────┤
│  Âm Hán Việt                │  Nghĩa                │  ← header, bg #F1EFE8, font 12px, weight 500
│  NHẤT                       │  Một, đầu tiên        │  ← value, font 16px
├─────────────────────────────┼───────────────────────┤
│  Onyomi                     │  Kunyomi              │  ← header
│  イチ・イツ                  │  ひと(つ)・かず        │  ← value, font 16px
├─────────────────────────────┴───────────────────────┤
│  Ví dụ                                              │  ← header full-width
│  一つ (ひとつ) — Một cái                [🔊]         │  ← ví dụ + nút nghe nhỏ
│  一月 (いちがつ) — Tháng Một           [🔊]         │
│  一番 (いちばん) — Số một, nhất        [🔊]         │
└─────────────────────────────────────────────────────┘
```

**Chi tiết styling:**
- Chữ Kanji to: font-size `72px`, font-weight `400`, text-align `center`, padding `20px 0`, line-height `1`
- Cell headers: background `#F1EFE8`, font-size `12px`, font-weight `500`, color secondary, padding `8px 16px`, text-align `center`
- Cell values: font-size `16px`, padding `12px 16px`, text-align `center`
- Nếu Onyomi không có: hiển thị `—`
- Nếu Kunyomi không có: hiển thị `—`
- Border giữa cells: `0.5px solid var(--color-border-tertiary)`
- Mỗi hàng ví dụ: flex row, text bên trái + nút 🔊 nhỏ bên phải (`width: 28px`, `height: 28px`, circle)

**Nút 🔊 ví dụ:**
```typescript
function speakExample(text: string) {
  // Lấy phần hiragana trong ngoặc để đọc chuẩn hơn
  const match = text.match(/\(([^)]+)\)/)
  const reading = match ? match[1] : text
  speak(reading, 'ja-JP')
}
```

---

### Điều hướng

- Nút `← Trước` / `Tiếp →` hai bên, disabled ở đầu/cuối
- Bàn phím: `ArrowLeft` / `ArrowRight`
- Progress bar bên dưới breadcrumb: `(currentIndex + 1) / total * 100%`, màu `#534AB7`
- Khi xem đến Kanji cuối: nút "Hoàn thành Kanji" → gọi API mark `kanjiViewed = true`

---

### Data interface

```typescript
interface KanjiItem {
  id: string
  character: string           // "一"
  sinoVietnamese: string      // "NHẤT"
  meaning: string             // "Một, đầu tiên"
  onyomi: string[]            // ["イチ", "イツ"]
  kunyomi: string[]           // ["ひと", "かず"]
  examples: KanjiExample[]
  imageUrl?: string
  lessonId: string
  courseId: string
  orderIndex: number
  strokeCount: number         // số nét
  jlptLevel: 'N5'|'N4'|'N3'|'N2'|'N1'
}

interface KanjiExample {
  word: string                // "一つ"
  reading: string             // "ひとつ"
  meaning: string             // "Một cái"
}
```

---

## PHẦN 2 — ADMIN QUẢN LÝ KANJI

### Route

```
/admin/kanji               → Danh sách Kanji
/admin/kanji/new           → Thêm Kanji mới (modal hoặc trang riêng)
/admin/kanji/:id/edit      → Sửa Kanji
```

### Sidebar admin (cập nhật)

```
Admin Panel
──────────────
📚 Từ vựng
漢 Kanji          [active]
文 Ngữ pháp
❓ Câu hỏi
👤 Người dùng
──────────────
← Về trang chủ
🔴 Đăng xuất
```

---

### Trang `/admin/kanji` — Danh sách

#### Header

```
Quản lý Kanji                    [Nhập từ Excel]  [+ Thêm Kanji mới]
14 Kanji tổng cộng
──────────────────────────────────────────────────────────
[🔍 Tìm Kanji, nghĩa, âm Hán...]   [Tất cả cấp độ ▾]   [Lọc]
```

- Nút "Nhập từ Excel": background `#1D9E75`, màu trắng — import hàng loạt
- Nút "Thêm Kanji mới": background `#534AB7`, màu trắng

#### Bảng danh sách

| # | Kanji | Âm Hán | Nghĩa | Onyomi | Kunyomi | Cấp độ | Bài | Hành động |
|---|-------|--------|-------|--------|---------|--------|-----|-----------|
| 1 | 一 | NHẤT | Một | イチ・イツ | ひと | N5 | Bài 1 | [Sửa] [Xoá] |
| 2 | 二 | NHỊ | Hai | ニ | ふた | N5 | Bài 1 | [Sửa] [Xoá] |

**Chi tiết bảng:**
- Column "Kanji": font-size `22px`, font-weight `400`
- Column "Cấp độ": badge pill — N5 xanh dương nhạt, N4 tím, N3 xanh đậm...
- Column "Bài": badge nhỏ xám, ví dụ "Bài 1"
- Nút Sửa: màu `#534AB7`
- Nút Xoá: màu `#A32D2D`, confirm dialog trước khi xoá
- Pagination: 20 items/trang

---

### Modal/Form thêm Kanji mới

Dùng **modal** (giống ảnh 4 của từ vựng) thay vì trang riêng để nhất quán với UX.

```
┌──────────────────────────────────────────────────────────┐
│  ✚ Thêm Kanji mới                                  [×]  │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  📁 Phân loại                                           │
│  ──────────────────────────────────────────────────────  │
│  Cấp độ JLPT *                                          │
│  [Sơ cấp] [N5●] [N4] [N3] [N2] [N1]  ← pill select    │
│                                                          │
│  Bài học * (bắt buộc)                                   │
│  ┌─────────┬─────────┬─────────┬─────────┬───────────┐  │
│  │  Bài 1  │  Bài 2  │  Bài 3  │  Bài 4  │ Luyện tập1│  │
│  ├─────────┼─────────┼─────────┼─────────┼───────────┤  │
│  │  Bài 6  │  Bài 7  │  ...    │         │           │  │
│  └─────────┴─────────┴─────────┴─────────┴───────────┘  │
│  (grid tự load theo cấp độ đã chọn)                     │
│                                                          │
│  ──────────────────────────────────────────────────────  │
│  📖 Thông tin Kanji                                     │
│                                                          │
│  Chữ Kanji *           Số nét                           │
│  [___________]         [____]                           │
│  placeholder: "一"                                       │
│                                                          │
│  Âm Hán Việt *         Nghĩa *                          │
│  [___________]         [____________________________]   │
│  placeholder: "NHẤT"   placeholder: "Một, đầu tiên"    │
│                                                          │
│  Onyomi                Kunyomi                          │
│  [___________]         [____________________________]   │
│  placeholder:"イチ・イツ" placeholder:"ひと(つ)・かず"  │
│  hint: phân cách bằng ・                                │
│                                                          │
│  ──────────────────────────────────────────────────────  │
│  🖼 Hình ví dụ                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Kéo thả ảnh vào đây hoặc [Chọn từ máy tính]   │   │
│  │  PNG, JPG · Tối đa 2MB                          │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  ──────────────────────────────────────────────────────  │
│  📝 Ví dụ sử dụng (thêm tối đa 5 ví dụ)               │
│                                                          │
│  Ví dụ 1:                                               │
│  Từ *       Cách đọc *      Nghĩa *                     │
│  [一つ]     [ひとつ]        [Một cái]       [🗑]        │
│                                                          │
│  Ví dụ 2:                                               │
│  [一月]     [いちがつ]      [Tháng Một]     [🗑]        │
│                                                          │
│  [+ Thêm ví dụ]                                         │
│                                                          │
│  ──────────────────────────────────────────────────────  │
│  🔊 Kiểm tra phát âm                                    │
│  [🔊 Nghe Onyomi]   [🔊 Nghe Kunyomi]                  │
│                                                          │
├──────────────────────────────────────────────────────────┤
│  [Huỷ]              [Lưu nháp]     [Lưu & Thêm tiếp]   │
└──────────────────────────────────────────────────────────┘
```

---

### Chi tiết từng field trong form

#### Chữ Kanji
- Input text, font-size `24px` khi gõ để nhìn rõ
- Chỉ cho phép 1 ký tự Kanji (maxLength=1)
- Validation: phải là ký tự CJK Unicode (U+4E00–U+9FFF)

```typescript
function isKanji(char: string): boolean {
  return /[\u4E00-\u9FFF]/.test(char)
}
```

#### Bảng bài học (dynamic theo cấp độ)
```typescript
// Khi chọn cấp độ → fetch danh sách bài của cấp đó
async function loadLessons(courseId: string) {
  const lessons = await api.get(`/api/admin/courses/${courseId}/lessons`)
  setAvailableLessons(lessons)
}
```

Grid bài học: pill button, click để chọn/bỏ chọn, active: background `#534AB7`, text trắng

#### Section Ví dụ — dynamic list
```typescript
interface ExampleInput {
  word: string      // "一つ"
  reading: string   // "ひとつ"
  meaning: string   // "Một cái"
}

// State
const [examples, setExamples] = useState<ExampleInput[]>([
  { word: '', reading: '', meaning: '' }
])

// Thêm
function addExample() {
  if (examples.length < 5) setExamples([...examples, { word: '', reading: '', meaning: '' }])
}

// Xoá
function removeExample(index: number) {
  setExamples(examples.filter((_, i) => i !== index))
}
```

Mỗi hàng ví dụ: 3 input ngang + nút 🗑 xoá màu đỏ nhạt ở cuối. Nút "Thêm ví dụ" ẩn khi đã có 5 ví dụ.

#### Nút kiểm tra phát âm
```typescript
function speakOnyomi() {
  const reading = onyomiInput.split('・')[0].trim()
  speak(reading, 'ja-JP')
}
function speakKunyomi() {
  const reading = kunyomiInput.split('・')[0].trim().replace(/[()（）]/g, '')
  speak(reading, 'ja-JP')
}
```

---

### Nhập từ Excel — Import Kanji hàng loạt

**Format file Excel (.xlsx):**

| Kanji | Âm Hán | Nghĩa | Onyomi | Kunyomi | Số nét | Cấp độ | Bài học | Ví dụ 1 (từ) | Ví dụ 1 (đọc) | Ví dụ 1 (nghĩa) |
|-------|--------|-------|--------|---------|--------|--------|---------|--------------|--------------|----------------|
| 一 | NHẤT | Một | イチ・イツ | ひと | 1 | N5 | Bài 1 | 一つ | ひとつ | Một cái |

```typescript
// Xử lý file Excel với SheetJS
async function importFromExcel(file: File) {
  const data = await file.arrayBuffer()
  const workbook = XLSX.read(data)
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json(sheet)

  // Map cột → KanjiCreateDto
  const kanjiList = rows.map((row: any) => ({
    character:       row['Kanji'],
    sinoVietnamese:  row['Âm Hán'],
    meaning:         row['Nghĩa'],
    onyomi:          row['Onyomi']?.split('・').map((s: string) => s.trim()) ?? [],
    kunyomi:         row['Kunyomi']?.split('・').map((s: string) => s.trim()) ?? [],
    strokeCount:     Number(row['Số nét']) || 0,
    jlptLevel:       row['Cấp độ'],
    lessonId:        resolveLessonId(row['Cấp độ'], row['Bài học']),
    examples: [
      row['Ví dụ 1 (từ)'] && {
        word: row['Ví dụ 1 (từ)'],
        reading: row['Ví dụ 1 (đọc)'],
        meaning: row['Ví dụ 1 (nghĩa)'],
      }
    ].filter(Boolean)
  }))

  // Preview trước khi import
  setImportPreview(kanjiList)
  setShowImportModal(true)
}
```

**Modal preview import:**
- Hiện bảng các Kanji sẽ được thêm
- Highlight đỏ hàng có lỗi (thiếu trường bắt buộc, Kanji không hợp lệ)
- Nút "Nhập tất cả" / "Nhập hàng hợp lệ" / "Huỷ"

---

## PHẦN 3 — LIÊN KẾT DỮ LIỆU ADMIN → HỌC TẬP

### Luồng dữ liệu

```
Admin thêm Kanji
     ↓
POST /api/admin/kanji
     ↓
Learning Service lưu vào DB:
  - kanji table (thông tin chữ)
  - lesson_kanji table (liên kết bài học)
     ↓
Người học vào /learn/n5/n5_lesson_01 → tab Kanji
     ↓
GET /api/lessons/n5_lesson_01/kanji
     ↓
Trả về danh sách Kanji đã gán cho bài này
     ↓
Hiển thị lần lượt theo order_index
```

**Nguyên tắc quan trọng:**
- Khi admin thêm Kanji và gán vào "N5 - Bài 1", hệ thống tự động tạo record trong `lesson_kanji` với `lesson_id = 'n5_lesson_01'`
- Không cần restart hay deploy lại — dữ liệu live ngay lập tức
- Tab Kanji trong bài học luôn fetch từ API, không hardcode

---

### Database Schema

```sql
-- Bảng Kanji chính
kanji (
  id              BIGINT PRIMARY KEY AUTO_INCREMENT,
  character       VARCHAR(5) NOT NULL,          -- "一"
  sino_vietnamese VARCHAR(100),                 -- "NHẤT"
  meaning         VARCHAR(255) NOT NULL,        -- "Một, đầu tiên"
  onyomi          JSON,                         -- ["イチ", "イツ"]
  kunyomi         JSON,                         -- ["ひと", "かず"]
  stroke_count    TINYINT,
  jlpt_level      ENUM('N5','N4','N3','N2','N1') NOT NULL,
  image_url       VARCHAR(500),
  status          ENUM('draft','published') DEFAULT 'published',
  created_by      BIGINT,
  created_at      DATETIME DEFAULT NOW(),
  updated_at      DATETIME DEFAULT NOW() ON UPDATE NOW(),
  UNIQUE KEY uk_character (character)
)

-- Liên kết Kanji → Bài học (1 Kanji có thể xuất hiện ở nhiều bài)
lesson_kanji (
  lesson_id       VARCHAR(50) NOT NULL,         -- "n5_lesson_01"
  kanji_id        BIGINT NOT NULL,
  order_index     INT NOT NULL DEFAULT 0,       -- thứ tự hiển thị trong bài
  PRIMARY KEY (lesson_id, kanji_id),
  INDEX idx_lesson (lesson_id)
)

-- Ví dụ của từng Kanji
kanji_examples (
  id              BIGINT PRIMARY KEY AUTO_INCREMENT,
  kanji_id        BIGINT NOT NULL,
  word            VARCHAR(50) NOT NULL,         -- "一つ"
  reading         VARCHAR(50) NOT NULL,         -- "ひとつ"
  meaning         VARCHAR(255) NOT NULL,        -- "Một cái"
  order_index     INT NOT NULL DEFAULT 0,
  FOREIGN KEY (kanji_id) REFERENCES kanji(id) ON DELETE CASCADE
)
```

---

### API Endpoints

#### Học tập (Learning Service)

```
# Lấy danh sách Kanji của bài học
GET  /api/lessons/:lessonId/kanji
     → {
         items: KanjiItem[],
         total: number,
         lessonTitle: string
       }
# KanjiItem gồm: character, sinoVietnamese, meaning, onyomi[], kunyomi[], examples[], imageUrl

# Đánh dấu đã xem hết Kanji
POST /api/lessons/:lessonId/sections/kanji/viewed
     → { success: true }
```

#### Admin (Learning Service — require role admin)

```
# Danh sách Kanji (filter + search + pagination)
GET    /api/admin/kanji?level=N5&lessonId=n5_lesson_01&search=一&page=1&limit=20

# Tạo Kanji mới + gán vào bài
POST   /api/admin/kanji
       Body: KanjiCreateDto {
         character, sinoVietnamese, meaning,
         onyomi: string[],
         kunyomi: string[],
         strokeCount?,
         jlptLevel,
         lessonIds: string[],    ← có thể gán vào nhiều bài
         imageUrl?,
         examples: { word, reading, meaning }[]
       }
       → { id, character, ... }

# Cập nhật
PUT    /api/admin/kanji/:id
       Body: KanjiUpdateDto

# Xoá
DELETE /api/admin/kanji/:id
       → xoá cascade lesson_kanji và kanji_examples

# Import hàng loạt
POST   /api/admin/kanji/bulk-import
       Body: KanjiCreateDto[]
       → { success: number, failed: number, errors: string[] }

# Upload ảnh
POST   /api/admin/kanji/upload-image
       Body: FormData
       → { url: string }
```

---

### DTO Validation

```typescript
// Backend validation (FluentValidation trong .NET)
class KanjiCreateDtoValidator extends AbstractValidator<KanjiCreateDto> {
  constructor() {
    // character: bắt buộc, đúng 1 ký tự Kanji CJK
    RuleFor(x => x.Character)
      .NotEmpty()
      .Length(1, 1)
      .Matches(@"[\u4E00-\u9FFF]").WithMessage("Phải là ký tự Kanji")

    // meaning: bắt buộc
    RuleFor(x => x.Meaning).NotEmpty().MaximumLength(255)

    // jlptLevel: phải thuộc enum
    RuleFor(x => x.JlptLevel).IsInEnum()

    // lessonIds: phải có ít nhất 1 bài
    RuleFor(x => x.LessonIds).NotEmpty().WithMessage("Phải chọn ít nhất 1 bài học")

    // examples: tối đa 5
    RuleFor(x => x.Examples).Must(e => e.Count <= 5)
      .WithMessage("Tối đa 5 ví dụ")
  }
}
```

---

## PHẦN 4 — CẤU TRÚC FILE FRONTEND

```
/src/pages/learn/sections/
  KanjiSection.tsx              ← Tab Kanji trong trang học bài (THAY THẾ placeholder cũ)

/src/components/learn/
  KanjiCard.tsx                 ← Card hiển thị 1 chữ Kanji (2 cột)
  KanjiExampleRow.tsx           ← Hàng ví dụ (từ + đọc + nghĩa + nút nghe)

/src/pages/admin/kanji/
  KanjiListPage.tsx             ← /admin/kanji
  KanjiTable.tsx                ← Bảng danh sách Kanji
  KanjiFormModal.tsx            ← Modal thêm/sửa Kanji
  KanjiImportModal.tsx          ← Modal preview khi import Excel
  ExampleInputList.tsx          ← Dynamic list nhập ví dụ (tối đa 5)

/src/hooks/learn/
  useKanji.ts                   ← fetch + navigate Kanji theo bài

/src/hooks/admin/
  useKanjiAdmin.ts              ← CRUD Kanji, import Excel

/src/types/kanji.ts             ← interfaces KanjiItem, KanjiExample, KanjiCreateDto
```

---

## PHẦN 5 — CHI TIẾT UX QUAN TRỌNG

### Trạng thái tab Kanji trong sidebar

```typescript
// Sidebar item Kanji
{
  id: 'kanji',
  label: 'Kanji',
  icon: '漢',
  // Unlock khi Từ vựng đã xem xong
  isLocked: !lessonProgress.vocabViewed,
  isCompleted: lessonProgress.kanjiViewed,
  tooltipWhenLocked: 'Hoàn thành Từ vựng để mở khoá Kanji'
}
```

### Auto-mark kanjiViewed

```typescript
function KanjiSection({ lessonId }) {
  const { kanji, currentIndex, total } = useKanji(lessonId)
  const { markKanjiViewed } = useLessonProgress()

  useEffect(() => {
    // Khi xem đến Kanji cuối cùng
    if (currentIndex === total - 1 && !kanjiViewed) {
      markKanjiViewed(lessonId)
      // Gọi POST /api/lessons/:lessonId/sections/kanji/viewed
    }
  }, [currentIndex, total])
  // ...
}
```

### Khi bài không có Kanji nào

Một số bài có thể chưa được admin gán Kanji. Hiển thị:
```
漢

Bài này chưa có nội dung Kanji
Admin chưa thêm Kanji cho bài học này.

[Bỏ qua, học Ngữ pháp →]
```
Đồng thời tự động đánh dấu `kanjiViewed = true` để không block các tab sau.

```typescript
// Tự động skip nếu không có data
useEffect(() => {
  if (!isLoading && kanji.length === 0 && !kanjiViewed) {
    markKanjiViewed(lessonId)  // auto-skip
  }
}, [isLoading, kanji.length])
```

### Real-time update từ Admin

Khi admin thêm Kanji mới cho một bài:
- Không cần reload server
- Nếu người học đang ở tab Kanji của bài đó → show toast nhỏ "Nội dung vừa được cập nhật" + nút "Tải lại"
- Implement bằng polling mỗi 30s hoặc WebSocket (tùy yêu cầu)

---

## PHẦN 6 — GHI CHÚ THÊM

### Stroke count tự động

Vì backend tự fetch SVG từ KanjiVG và đếm nét, **field `strokeCount` trong form admin là readonly** — hiển thị giá trị được tự động điền sau khi nhập chữ Kanji:

```typescript
// Frontend: sau khi admin gõ chữ Kanji, gọi API preview
async function onKanjiInput(char: string) {
  if (isKanji(char)) {
    const preview = await api.get(`/api/admin/kanji/preview?char=${char}`)
    // preview trả về: { strokeCount, hasSvg, svgUrl }
    setStrokeCount(preview.strokeCount)    // hiện readonly
    setHasSvg(preview.hasSvg)
  }
}
```

```
Chữ Kanji *         Số nét (tự động)
[  一  ]            [ 1 ]  (readonly, màu secondary)
                    ✓ Có hướng dẫn nét viết
```

### KanjiVG Coverage

KanjiVG phủ ~13.108 chữ, gồm toàn bộ Kanji trong JLPT N5–N1. Nếu chữ không có trong dataset:
- `hasSvg = false`
- Hiển thị thông báo trong form: "⚠ Chữ này chưa có hướng dẫn nét viết tự động"
- Admin có thể vẫn lưu — trang học sẽ hiển thị fallback ô luyện viết

### Database — Cột bổ sung

```sql
ALTER TABLE kanji
  ADD COLUMN stroke_order_svg MEDIUMTEXT AFTER stroke_count,
  ADD COLUMN has_stroke_order BOOLEAN DEFAULT FALSE AFTER stroke_order_svg;
-- has_stroke_order = TRUE khi fetch KanjiVG thành công
```