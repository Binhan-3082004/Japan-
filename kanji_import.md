# Prompt: Admin — Nhập Kanji từ Excel (Bulk Import)

## Phạm vi

Tính năng **"Nhập từ Excel"** tại trang `/admin/kanji`, cho phép admin import hàng loạt Kanji vào một bài học cụ thể. Backend tự động fetch stroke order SVG từ KanjiVG và đếm số nét — admin không cần làm thêm gì.

---

## UI — Nút trigger trên trang danh sách

```
Quản lý Kanji          [🟢 Nhập từ Excel]  [🟣 + Thêm Kanji mới]
```

- Nút "Nhập từ Excel": background `#1D9E75`, màu trắng, icon upload
- Click → mở `KanjiImportModal`

---

## Modal — Bước 1 & 2: Chọn đích + Chọn file

```
┌────────────────────────────────────────────────────────┐
│  🗂 Nhập Kanji từ Excel                          [×]   │
├────────────────────────────────────────────────────────┤
│                                                        │
│  ┌────────────────────────────────────────────────┐   │
│  │  1. Chọn đích đến                              │   │
│  │                                                │   │
│  │  Cấp độ                                        │   │
│  │  [Sơ cấp] [N5●] [N4] [N3] [N2] [N1]          │   │
│  │  (pill select, active: bg #534AB7, text trắng) │   │
│  │                                                │   │
│  │  Bài học                                       │   │
│  │  [-- Chọn bài học -- ▾]                       │   │
│  │  (dropdown, load theo cấp độ đã chọn)         │   │
│  └────────────────────────────────────────────────┘   │
│                                                        │
│  ┌────────────────────────────────────────────────┐   │
│  │  2. Chọn file Excel                            │   │
│  │                                                │   │
│  │  ┌──────────────────────────────────────────┐ │   │
│  │  │  [Choose File]  No file chosen           │ │   │
│  │  └──────────────────────────────────────────┘ │   │
│  │                                                │   │
│  │  Thứ tự cột: STT │ Kanji │ Âm Hán │ Nghĩa │  │   │
│  │  Onyomi │ Kunyomi │ VD Nhật │ VD Đọc │ VD Việt│   │
│  │                                                │   │
│  │  [📥 Tải file mẫu .xlsx]                      │   │
│  └────────────────────────────────────────────────┘   │
│                                                        │
├────────────────────────────────────────────────────────┤
│            [Huỷ]         [🚀 Bắt đầu Import]          │
└────────────────────────────────────────────────────────┘
```

**Validation trước khi cho phép bấm "Bắt đầu Import":**
- Phải chọn cấp độ
- Phải chọn bài học
- Phải chọn file `.xlsx` hoặc `.xls`
- Nút bị disabled + opacity 0.5 cho đến khi đủ 3 điều kiện

---

## Modal — Màn hình xử lý (sau khi bấm Import)

```
┌────────────────────────────────────────────────────────┐
│  🗂 Nhập Kanji từ Excel                          [×]   │
├────────────────────────────────────────────────────────┤
│                                                        │
│  Đang xử lý 18 Kanji...                               │
│  [████████████░░░░░░░░]  12 / 18                       │
│                                                        │
│  ┌──────────────────────────────────────────────────┐ │
│  │  ✓ 一 — Đã lấy stroke order (1 nét)             │ │
│  │  ✓ 二 — Đã lấy stroke order (2 nét)             │ │
│  │  ✓ 三 — Đã lấy stroke order (3 nét)             │ │
│  │  ✓ 四 — Đã lấy stroke order (5 nét)             │ │
│  │  ⚠ 俱 — Không tìm thấy SVG (dùng fallback)     │ │
│  │  ⏳ 五 — Đang xử lý...                           │ │
│  └──────────────────────────────────────────────────┘ │
│  (Log box: height 200px, overflow-y auto, auto-scroll) │
│                                                        │
│  [× Huỷ giữa chừng]  ← disabled sau khi bắt đầu      │
└────────────────────────────────────────────────────────┘
```

**Style log box:**
- Background `var(--color-background-secondary)`, border-radius `var(--border-radius-md)`
- Font-size `12px`, font-family monospace
- `✓` màu `#1D9E75`, `⚠` màu `#BA7517`, `⏳` màu `#534AB7`, `✗` màu `#A32D2D`
- `scrollTop = scrollHeight` sau mỗi dòng log mới (auto-scroll xuống)

**Progress bar:**
- Height `6px`, border-radius `3px`
- Track: `var(--color-border-tertiary)`
- Fill: `#534AB7`, transition `width 0.3s ease`
- Text bên phải: "12 / 18"

---

## Modal — Màn hình kết quả

```
┌────────────────────────────────────────────────────────┐
│  ✅ Hoàn thành Import                                  │
├────────────────────────────────────────────────────────┤
│                                                        │
│   ✓  17 Kanji nhập thành công                        │
│   ✓  16 Kanji có stroke order tự động                │
│   ⚠   1 Kanji không có SVG (hiển thị fallback)       │
│   ✗   0 lỗi                                           │
│                                                        │
│  ┌────────────────────────────────────────────────┐   │
│  │ # │ Kanji │ Âm Hán │ Nghĩa   │ Nét │ SVG │ KQ │   │
│  │ 1 │  一   │ NHẤT   │ Một     │  1  │  ✓  │ ✓  │   │
│  │ 2 │  二   │ NHỊ    │ Hai     │  2  │  ✓  │ ✓  │   │
│  │ 3 │  俱   │ CÂU    │ Cùng    │  -  │  ✗  │ ⚠  │   │
│  └────────────────────────────────────────────────┘   │
│  (bảng scroll nếu > 5 hàng, max-height 200px)         │
│                                                        │
├────────────────────────────────────────────────────────┤
│                         [Đóng & Làm mới danh sách]     │
└────────────────────────────────────────────────────────┘
```

**Row màu theo kết quả:**
- Thành công + có SVG: background trắng
- Thành công + không có SVG: background `#FAEEDA` (cam nhạt)
- Lỗi (ký tự không hợp lệ...): background `#FCEBEB` (đỏ nhạt)

**Nút "Đóng & Làm mới":** đóng modal + gọi `refetch()` để reload bảng danh sách Kanji

---

## Format file Excel mẫu

**Tên sheet bắt buộc:** `Kanji`

| STT | Kanji | Âm Hán | Nghĩa | Onyomi | Kunyomi | VD Nhật | VD Đọc | VD Việt |
|-----|-------|--------|-------|--------|---------|---------|--------|---------|
| 1 | 一 | NHẤT | Một, đầu tiên | イチ・イツ | ひと・かず | 一つ | ひとつ | Một cái |
| 2 | 二 | NHỊ | Hai | ニ・ジ | ふた・ふたつ | 二月 | にがつ | Tháng Hai |

**Quy tắc cột:**

| Cột | Bắt buộc | Ghi chú |
|-----|----------|---------|
| STT | Không | Bỏ qua khi parse |
| Kanji | **Có** | Đúng 1 ký tự CJK (U+4E00–U+9FFF) |
| Âm Hán | **Có** | Viết hoa toàn bộ |
| Nghĩa | **Có** | Tiếng Việt |
| Onyomi | Không | Phân cách bằng `・` |
| Kunyomi | Không | Phân cách bằng `・` |
| VD Nhật | Không | 1 ví dụ, thêm ví dụ sau khi import |
| VD Đọc | Không | Cách đọc của VD Nhật |
| VD Việt | Không | Nghĩa của ví dụ |

> **Không cần cột Stroke Count hay SVG** — backend tự động lấy từ KanjiVG.

---

## Frontend — Component KanjiImportModal

```typescript
// State của modal
type ImportStep = 'form' | 'processing' | 'result'

interface ImportState {
  step: ImportStep
  level: string           // "N5"
  lessonId: string        // "n5_lesson_01"
  file: File | null
  progress: number        // 0-100
  current: number
  total: number
  logs: LogEntry[]
  result: ImportResult | null
}

interface LogEntry {
  character: string
  status: 'ok' | 'warn' | 'error' | 'processing'
  message: string
  strokeCount?: number
}

interface ImportResult {
  successCount: number
  svgCount: number
  noSvgCount: number
  errorCount: number
  items: ResultItem[]
}
```

**Xử lý file Excel với SheetJS:**

```typescript
import * as XLSX from 'xlsx'

async function parseExcelFile(file: File): Promise<KanjiImportRow[]> {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer)

  // Bắt buộc dùng sheet tên "Kanji"
  const sheet = workbook.Sheets['Kanji']
  if (!sheet) throw new Error('Không tìm thấy sheet tên "Kanji"')

  const rows = XLSX.utils.sheet_to_json<any>(sheet)

  return rows
    .filter(row => row['Kanji'])  // bỏ hàng trống
    .map(row => ({
      character:       String(row['Kanji']).trim(),
      sinoVietnamese:  String(row['Âm Hán'] ?? '').trim(),
      meaning:         String(row['Nghĩa'] ?? '').trim(),
      onyomi:          String(row['Onyomi'] ?? '').trim(),
      kunyomi:         String(row['Kunyomi'] ?? '').trim(),
      exampleWord:     String(row['VD Nhật'] ?? '').trim(),
      exampleReading:  String(row['VD Đọc'] ?? '').trim(),
      exampleMeaning:  String(row['VD Việt'] ?? '').trim(),
    }))
}
```

**Tải file mẫu:**

```typescript
function downloadKanjiTemplate() {
  const header = ['STT', 'Kanji', 'Âm Hán', 'Nghĩa', 'Onyomi', 'Kunyomi',
                  'VD Nhật', 'VD Đọc', 'VD Việt']
  const sample = [
    [1, '一', 'NHẤT', 'Một, đầu tiên', 'イチ・イツ', 'ひと・かず', '一つ', 'ひとつ', 'Một cái'],
    [2, '二', 'NHỊ',  'Hai',           'ニ・ジ',     'ふた',       '二月', 'にがつ', 'Tháng Hai'],
  ]

  const ws = XLSX.utils.aoa_to_sheet([header, ...sample])

  // Căn chỉnh độ rộng cột
  ws['!cols'] = [
    {wch:5},{wch:8},{wch:10},{wch:20},{wch:15},
    {wch:15},{wch:12},{wch:15},{wch:20}
  ]

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Kanji')
  XLSX.writeFile(wb, 'kanji-import-template.xlsx')
}
```

**Progress streaming — dùng Polling (đơn giản, không cần SSE/WebSocket):**

```typescript
async function startImport() {
  setState({ step: 'processing', logs: [], progress: 0 })

  // 1. POST file lên server → nhận jobId
  const formData = new FormData()
  formData.append('file', state.file!)
  formData.append('lessonId', state.lessonId)
  formData.append('jlptLevel', state.level)

  const { jobId } = await api.post('/api/admin/kanji/import', formData)

  // 2. Poll status mỗi 500ms
  const pollInterval = setInterval(async () => {
    const status = await api.get(`/api/admin/kanji/import/${jobId}/status`)

    setState(prev => ({
      progress: Math.round((status.current / status.total) * 100),
      current: status.current,
      total: status.total,
      logs: status.logs,  // toàn bộ log từ đầu
    }))

    if (status.done) {
      clearInterval(pollInterval)
      setState({ step: 'result', result: status.result })
    }
  }, 500)
}
```

---

## Backend — API Endpoints

```
# Bắt đầu import job
POST /api/admin/kanji/import
     Content-Type: multipart/form-data
     Body: { file: .xlsx, lessonId: string, jlptLevel: string }
     Response: { jobId: string }

# Lấy trạng thái job (polling)
GET  /api/admin/kanji/import/:jobId/status
     Response: {
       done: boolean,
       current: number,
       total: number,
       logs: [{ character, status, message, strokeCount }],
       result?: { successCount, svgCount, noSvgCount, errorCount, items }
     }
```

---

## Backend — C# Implementation

```csharp
// KanjiImportService.cs
public class KanjiImportService
{
    private readonly IKanjiRepository _repo;
    private readonly KanjiVGService _kanjiVG;
    private readonly IMemoryCache _jobCache;  // lưu trạng thái job

    public async Task<string> StartImportAsync(
        IFormFile file,
        string lessonId,
        string jlptLevel)
    {
        var rows = await ParseExcelAsync(file);
        var jobId = Guid.NewGuid().ToString();

        // Lưu trạng thái job ban đầu
        var jobState = new ImportJobState
        {
            Total = rows.Count,
            Current = 0,
            Done = false,
            Logs = new List<LogEntry>()
        };
        _jobCache.Set(jobId, jobState, TimeSpan.FromMinutes(10));

        // Chạy background task
        _ = Task.Run(() => ProcessImportAsync(jobId, rows, lessonId, jlptLevel));

        return jobId;
    }

    private async Task ProcessImportAsync(
        string jobId,
        List<KanjiImportRow> rows,
        string lessonId,
        string jlptLevel)
    {
        var state = _jobCache.Get<ImportJobState>(jobId)!;

        for (int i = 0; i < rows.Count; i++)
        {
            var row = rows[i];
            state.Current = i + 1;

            // Validate
            if (!IsValidKanji(row.Character))
            {
                state.Logs.Add(new LogEntry
                {
                    Character = row.Character,
                    Status = "error",
                    Message = "Ký tự không hợp lệ"
                });
                continue;
            }

            // Kiểm tra duplicate
            var existing = await _repo.FindByCharacterAsync(row.Character);
            if (existing != null)
            {
                await _repo.LinkToLessonIfNotExistsAsync(existing.Id, lessonId);
                state.Logs.Add(new LogEntry
                {
                    Character = row.Character,
                    Status = "ok",
                    Message = "Đã tồn tại — đã liên kết bài học",
                    StrokeCount = existing.StrokeCount
                });
                continue;
            }

            // Fetch stroke order từ KanjiVG
            await Task.Delay(100);  // tránh rate limit GitHub
            var svg = await _kanjiVG.FetchSvgAsync(row.Character);

            // Tạo Kanji mới
            var kanji = new Kanji
            {
                Character      = row.Character,
                SinoVietnamese = row.SinoVietnamese,
                Meaning        = row.Meaning,
                Onyomi         = row.Onyomi?.Split('・')
                                   .Select(s => s.Trim()).ToList(),
                Kunyomi        = row.Kunyomi?.Split('・')
                                   .Select(s => s.Trim()).ToList(),
                JlptLevel      = jlptLevel,
                StrokeOrderSvg = svg.SvgContent,
                StrokeCount    = svg.StrokeCount,
                HasStrokeOrder = svg.Found,
                Status         = "published",
            };

            if (!string.IsNullOrEmpty(row.ExampleWord))
                kanji.Examples.Add(new KanjiExample
                {
                    Word    = row.ExampleWord,
                    Reading = row.ExampleReading,
                    Meaning = row.ExampleMeaning
                });

            await _repo.CreateAsync(kanji);
            await _repo.LinkToLessonAsync(kanji.Id, lessonId);

            state.Logs.Add(new LogEntry
            {
                Character   = row.Character,
                Status      = svg.Found ? "ok" : "warn",
                Message     = svg.Found
                    ? $"Đã lấy stroke order ({svg.StrokeCount} nét)"
                    : "Không tìm thấy SVG (dùng fallback)",
                StrokeCount = svg.StrokeCount
            });
        }

        state.Done = true;
        state.Result = BuildResult(state.Logs);
        _jobCache.Set(jobId, state, TimeSpan.FromMinutes(5));
    }

    private bool IsValidKanji(string? character)
    {
        if (string.IsNullOrEmpty(character) || character.Length != 1) return false;
        var cp = char.ConvertToUtf32(character, 0);
        return (cp >= 0x4E00 && cp <= 0x9FFF)   // CJK Unified Ideographs
            || (cp >= 0x3400 && cp <= 0x4DBF);  // CJK Extension A
    }
}
```

**KanjiVGService.cs:**

```csharp
public class KanjiVGService
{
    private readonly HttpClient _http;
    private const string BASE =
        "https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/";

    public async Task<SvgResult> FetchSvgAsync(string character)
    {
        var cp = char.ConvertToUtf32(character, 0)
                     .ToString("x").PadLeft(5, '0');
        try
        {
            var res = await _http.GetAsync($"{BASE}{cp}.svg");
            if (!res.IsSuccessStatusCode)
                return new SvgResult { Found = false };

            var svg = await res.Content.ReadAsStringAsync();
            return new SvgResult
            {
                Found       = true,
                SvgContent  = svg,
                StrokeCount = Regex.Matches(svg, "<path").Count
            };
        }
        catch
        {
            return new SvgResult { Found = false };
        }
    }
}
```

---

## Cấu trúc file Frontend

```
/src/pages/admin/kanji/
  KanjiImportModal.tsx        ← Modal 3 màn hình: form / processing / result
  components/
    ImportStepForm.tsx        ← Bước 1+2: chọn cấp độ, bài, file
    ImportProgressView.tsx    ← Màn hình log + progress bar
    ImportResultView.tsx      ← Màn hình bảng kết quả
    ImportLogEntry.tsx        ← 1 dòng log (icon + text)

/src/hooks/admin/
  useKanjiImport.ts           ← startImport(), pollStatus(), downloadTemplate()
```

---

## Ghi chú quan trọng

- **Stroke order tự động:** Backend fetch từ KanjiVG khi import, lưu vào `stroke_order_svg` — chỉ fetch 1 lần, phục vụ từ DB về sau
- **Số nét tự động:** Đếm `<path>` trong SVG → `stroke_count` — admin không nhập tay
- **Delay 100ms** giữa mỗi request KanjiVG để tránh rate limit GitHub
- **Duplicate safe:** Nếu Kanji đã tồn tại trong DB → chỉ tạo liên kết `lesson_kanji`, không tạo duplicate
- **Fallback:** Kanji không có trong KanjiVG (chữ hiếm) → vẫn lưu vào DB, hiển thị ô luyện viết giấy kẻ ô thay cho animation