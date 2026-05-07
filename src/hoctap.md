# Prompt: Trang Học tập — Khoá học & Bảng xếp hạng

## Mục tiêu

Xây dựng trang **Học tập** (`/learn`) cho hệ thống NihonGo gồm 2 phần chính:
- **Trái:** Grid 6 khoá học (Sơ cấp, N5 → N1) với tiến độ cá nhân
- **Phải:** Bảng xếp hạng người dùng theo điểm tích luỹ

Và trang **Danh sách bài học** (`/learn/:courseId`) với cơ chế khoá/mở bài theo điều kiện hoàn thành bài trước.

---

## TRANG 1 — `/learn` — Học tập tổng quan

### Layout

```
Navbar (đã có sẵn)
─────────────────────────────────────────────────────
Page header: "Học tập"  +  sub "Chọn khoá học để bắt đầu"
─────────────────────────────────────────────────────
┌──────────────────────────────────┬─────────────────┐
│  Grid khoá học (flex: 1)         │  Leaderboard    │
│                                  │  (width: 300px) │
└──────────────────────────────────┴─────────────────┘
```

---

### A. Grid khoá học

**Grid:** `repeat(3, 1fr)`, gap `16px`
**Responsive mobile:** `repeat(2, 1fr)`

**6 card khoá học:**

| ID | Tên hiển thị | Màu nền | Tổng bài |
|----|-------------|---------|----------|
| `so-cap` | Sơ cấp | `#C1272D` | 20 |
| `n5` | N5 | `#D85A30` | 25 |
| `n4` | N4 | `#534AB7` | 30 |
| `n3` | N3 | `#185FA5` | 35 |
| `n2` | N2 | `#0F6E56` | 40 |
| `n1` | N1 | `#2C2C2A` | 45 |

**Mỗi card — thiết kế:**

```
┌────────────────────────────────┐
│  [màu nền solid]               │
│                                │
│  Sơ cấp          12/20 bài →  │  ← tên level + số bài, màu trắng
│                                │
│  [██████░░░░░░]  60%           │  ← progress bar trắng, phần trăm
│                                │
│  Bắt đầu học →                │  ← nếu progress=0: "Bắt đầu"
│                                │    nếu đang học: "Tiếp tục"
│                                │    nếu hoàn thành: "Ôn tập ✓"
└────────────────────────────────┘
```

**Style card:**
- `height: 140px`, `border-radius: 12px`, `padding: 20px`
- Tất cả text màu `#ffffff`
- Progress bar: track `rgba(255,255,255,0.25)`, fill `rgba(255,255,255,0.9)`, height `5px`
- Hover: `transform: translateY(-3px)`, `transition: 0.2s ease`
- `cursor: pointer` → navigate `/learn/:courseId`

**Badge trạng thái (góc trên phải card):**
- Chưa bắt đầu: không có badge
- Đang học: badge `Đang học` — background `rgba(255,255,255,0.2)`, text trắng, font 11px, border-radius 20px, padding `2px 8px`
- Hoàn thành: badge `Hoàn thành ✓` — background `rgba(255,255,255,0.25)`

**Data interface:**
```typescript
interface Course {
  id: string
  name: string            // "N3"
  color: string           // hex màu nền
  totalLessons: number
  completedLessons: number
  progress: number        // 0-100
  status: 'not_started' | 'in_progress' | 'completed'
}
```

---

### B. Bảng xếp hạng (Leaderboard)

**Container:** `width: 300px`, `flex-shrink: 0`
Card trắng, border `0.5px solid var(--color-border-tertiary)`, border-radius `12px`, padding `0`

**Header card:**
```
Bảng xếp hạng
[Tuần này] [Tháng này] [Tất cả]    ← tabs
```
- Header padding `16px 20px`, border-bottom
- Tabs: pill style, `font-size: 12px`
- Active tab: background `#EEEDFE`, color `#534AB7`, border-radius `20px`, padding `4px 12px`

**Danh sách người dùng** (scroll nếu > 8):

```
┌─────────────────────────────────────┐
│  1.  [Av]  Dương Bảo      ★ 2.450  │  ← top 3: nền nhạt + icon đặc biệt
│  2.  [Av]  Tuấn Anh       ★ 2.100  │
│  3.  [Av]  Minh Tú        ★ 1.890  │
│  ─────────────────────────────────  │
│  4.  [Av]  Sandy          ★ 1.750  │
│  5.  [Av]  Thanh Tuyên    ★ 1.620  │
│  ...                                │
└─────────────────────────────────────┘
```

**Mỗi hàng:**
- Padding `10px 20px`
- Số thứ tự: `width: 20px`, font-size `13px`, font-weight `500`
- Avatar: circle `32px`, initials 2 chữ nếu không có ảnh
- Tên: font-size `13px`, flex `1`
- Điểm: `★ 2.450`, font-size `13px`, font-weight `500`, color `#BA7517`

**Top 3 styling:**
- Hạng 1: row background `#FAEEDA`, số thứ tự color `#BA7517`, icon 👑 trước tên
- Hạng 2: row background `#F1EFE8`, số thứ tự color `#888780`
- Hạng 3: row background `#FAECE7`, số thứ tự color `#D85A30`

**Vị trí của bạn (sticky bottom card):**
```
┌─────────────────────────────────────┐
│  Vị trí của bạn: #12    ★ 850      │
└─────────────────────────────────────┘
```
- Background `#EEEDFE`, border-top `0.5px solid #AFA9EC`
- Padding `12px 20px`, font-size `13px`, color `#3C3489`, font-weight `500`
- Luôn hiển thị ở dưới cùng card leaderboard dù có scroll

**Cơ chế cộng điểm:**
```typescript
const RANKING_POINTS = {
  pass_lesson_test: 50,       // qua bài kiểm tra luyện tập (≥ 70%) — lần đầu tiên
  perfect_score: 20,          // đạt 100% — bất kỳ lần nào
  daily_streak_bonus: 10,     // học liên tiếp mỗi ngày
}
// Lưu ý: pass_lesson_test chỉ cộng 1 lần duy nhất (first pass only)
// Làm lại không cộng điểm, chỉ cập nhật best_score
```

---

## TRANG 2 — `/learn/:courseId` — Danh sách bài học

### Header trang

```
← Học tập  /  Tiếng Nhật N5          (breadcrumb)

Tiếng Nhật N5                         (h1)
Hoàn thành 12/25 bài  •  ████░░  48%  (progress tổng)
```

### Grid bài học

**Grid:** `repeat(6, 1fr)`, gap `12px`
**Responsive:** 4 cột (tablet), 3 cột (mobile)

**Mỗi card bài — 3 trạng thái:**

#### Trạng thái 1: `completed` — Đã hoàn thành

```
┌──────────────┐
│              │
│    🌸        │  ← icon hoa SVG màu đầy đủ (#E24B4A)
│              │
│   Bài 1      │  ← font-size 13px, font-weight 500
│              │
│  ★★★★★       │  ← 5 sao vàng (#EF9F27), font-size 14px
│              │
└──────────────┘
```
- Border: `0.5px solid #9FE1CB` (xanh lá nhạt)
- Background: `var(--color-background-primary)`
- Click → mở bài (có thể xem lại)

#### Trạng thái 2: `unlocked` — Đã mở, chưa học

```
┌──────────────┐
│              │
│    🌸        │  ← icon hoa, opacity 0.6
│              │
│   Bài 13     │
│              │
│  ☆☆☆☆☆       │  ← sao rỗng, màu #D3D1C7
│              │
└──────────────┘
```
- Border: `0.5px solid var(--color-border-tertiary)`
- Background: `var(--color-background-primary)`
- Có thể có badge `Mới` nếu vừa unlock

#### Trạng thái 3: `locked` — Bị khoá

```
┌──────────────┐
│  ░░░░░░░░░░  │  ← overlay mờ 50%
│  ░░  🔒  ░░  │  ← icon khóa ở giữa
│  ░░░░░░░░░░  │
│   Bài 14     │  ← text mờ, color tertiary
│              │
│  ── ── ──    │  ← placeholder sao mờ
└──────────────┘
```
- Background: `var(--color-background-secondary)`
- `cursor: not-allowed`
- Tooltip khi hover: *"Hoàn thành Bài 13 để mở khoá"*

**Card size:** `aspect-ratio: 1`, min-height `120px`, border-radius `12px`, padding `16px`
**Center content:** `display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px`

**Icon hoa anh đào (SVG inline):**
```svg
<!-- Hoa đơn giản, không dùng emoji để đảm bảo consistent -->
<svg width="40" height="40" viewBox="0 0 40 40" fill="none">
  <!-- 5 cánh hoa tròn quanh tâm -->
  <circle cx="20" cy="10" r="7" fill="#E24B4A" opacity="VAR"/>
  <circle cx="30" cy="17" r="7" fill="#E24B4A" opacity="VAR"/>
  <circle cx="27" cy="29" r="7" fill="#E24B4A" opacity="VAR"/>
  <circle cx="13" cy="29" r="7" fill="#E24B4A" opacity="VAR"/>
  <circle cx="10" cy="17" r="7" fill="#E24B4A" opacity="VAR"/>
  <circle cx="20" cy="20" r="5" fill="#EF9F27"/>  <!-- nhụy vàng -->
</svg>
<!-- completed: opacity="0.9", unlocked: opacity="0.5", locked: opacity="0.2" -->
```

**Bài "Luyện tập"** (xuất hiện sau mỗi 5 bài thường):
- Icon khác: ngôi sao 5 cánh thay vì hoa
- Label: "Luyện tập 1", "Luyện tập 2"...
- Background khi completed: `#EEEDFE`, border `#AFA9EC`
- Chỉ unlock khi 5 bài trước đều completed

**Rule unlock logic:**
```typescript
function getLessonStatus(
  lesson: Lesson,
  completedLessonIds: string[]
): 'completed' | 'unlocked' | 'locked' {
  if (completedLessonIds.includes(lesson.id)) return 'completed'
  if (lesson.orderIndex === 0) return 'unlocked'           // bài đầu luôn mở
  const prevLesson = lessons[lesson.orderIndex - 1]
  if (completedLessonIds.includes(prevLesson.id)) return 'unlocked'
  return 'locked'
}
```

---

## DATABASE — Bảng cần thêm

### Learning Service DB

```sql
-- Khoá học
courses (
  id VARCHAR(20) PRIMARY KEY,     -- "n3", "so-cap"
  name VARCHAR(50),               -- "Tiếng Nhật N3"
  level VARCHAR(10),              -- "N3"
  color VARCHAR(7),               -- "#185FA5"
  total_lessons INT,
  order_index INT,                -- thứ tự hiển thị
  created_at DATETIME
)

-- Bài học
lessons (
  id VARCHAR(50) PRIMARY KEY,     -- "n3_lesson_01"
  course_id VARCHAR(20),
  title VARCHAR(100),             -- "Bài 1"
  order_index INT,                -- 0-based
  lesson_type ENUM('regular','review'),
  created_at DATETIME
)

-- Tiến độ bài học của người dùng
lesson_progress (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT,
  lesson_id VARCHAR(50),
  status ENUM('not_started','in_progress','completed'),
  best_score TINYINT,             -- 0-100, điểm cao nhất đạt được
  attempts TINYINT DEFAULT 0,     -- số lần làm bài kiểm tra
  first_passed_at DATETIME,       -- thời điểm pass lần đầu
  updated_at DATETIME,
  UNIQUE KEY (user_id, lesson_id)
)
```

### Quiz Service DB — Bảng điểm xếp hạng

```sql
-- Lịch sử cộng điểm
ranking_logs (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT,
  points INT,
  source ENUM('pass_lesson','perfect_score','daily_streak'),
  source_id VARCHAR(50),          -- lesson_id hoặc NULL
  created_at DATETIME
)

-- View tổng hợp (hoặc table cập nhật realtime)
user_ranking (
  user_id BIGINT PRIMARY KEY,
  total_points INT DEFAULT 0,
  weekly_points INT DEFAULT 0,    -- reset mỗi thứ 2
  monthly_points INT DEFAULT 0,  -- reset đầu tháng
  rank_total INT,
  rank_weekly INT,
  rank_monthly INT,
  updated_at DATETIME
)
```

---

## API ENDPOINTS

### Learning Service

```
# Khoá học
GET  /api/courses
     → [{ id, name, level, color, totalLessons, completedLessons, progress, status }]

# Bài học trong khoá (kèm trạng thái unlock của user)
GET  /api/courses/:courseId/lessons
     → [{ id, title, orderIndex, lessonType, status, bestScore, stars }]
     # status: "completed" | "unlocked" | "locked"
     # stars: 0-5 dựa trên best_score (0%=0sao, 70%=3sao, 85%=4sao, 100%=5sao)
```

### Ranking

```
GET  /api/ranking?period=weekly&limit=20&page=1
     → { rankings: [{ rank, userId, displayName, avatarUrl, points }], myRank: { rank, points } }
```

---

## CẤU TRÚC FILE FRONTEND

```
/src/pages/
  LearnPage.tsx           ← /learn
  CoursePage.tsx          ← /learn/:courseId

/src/components/learn/
  CourseCard.tsx          ← Card khoá học (màu + progress)
  CourseGrid.tsx          ← Grid 3 cột các khoá học
  LessonCard.tsx          ← Card bài học (3 trạng thái)
  LessonGrid.tsx          ← Grid bài học + logic lock/unlock
  FlowerIcon.tsx          ← SVG hoa anh đào (prop: opacity)
  StarRating.tsx          ← 5 sao (prop: count 0-5)
  Leaderboard.tsx         ← Panel xếp hạng hoàn chỉnh
  LeaderboardTabs.tsx     ← Tabs tuần/tháng/tất cả
  LeaderboardRow.tsx      ← Một hàng user trong bảng

/src/hooks/
  useCourses.ts           ← GET /api/courses
  useCourseLessons.ts     ← GET /api/courses/:id/lessons
  useLeaderboard.ts       ← GET /api/ranking

/src/types/learn.ts       ← interfaces Course, Lesson, RankingEntry
```

---

## CHI TIẾT UX

### Tooltip bài bị khoá
```typescript
// Khi hover vào card locked → hiện tooltip
const prevLesson = lessons[lesson.orderIndex - 1]
const tooltipText = `Hoàn thành "${prevLesson.title}" để mở khoá bài này`
```
- Tooltip: background `#2C2C2A`, text trắng, font-size `12px`, border-radius `6px`, padding `6px 10px`
- Xuất hiện phía trên card, delay 300ms

### Transition khi bài vừa được unlock
Sau khi user hoàn thành bài và quay lại CoursePage:
- Card bài tiếp theo chạy animation `pulse` 1.5s:
  ```css
  @keyframes pulse-unlock {
    0%, 100% { border-color: var(--color-border-tertiary); }
    50%       { border-color: #7F77DD; box-shadow: 0 0 0 3px #EEEDFE; }
  }
  ```
- Badge `Mới mở khoá` hiển thị 5s rồi tự ẩn

### Loading skeleton
Khi fetch data, hiện skeleton cards cùng kích thước thật:
- Background: `var(--color-background-secondary)`
- Animate shimmer: `background-position` từ `-200%` → `200%`, duration `1.5s`

### Empty state (khoá học chưa có bài nào)
```
[icon sách]
Khoá học đang được cập nhật
Vui lòng quay lại sau
```

---

## SAMPLE DATA (dùng cho mock/seed)

```typescript
// Mock courses
export const mockCourses: Course[] = [
  { id: 'so-cap', name: 'Sơ cấp',      color: '#C1272D', totalLessons: 20, completedLessons: 20, progress: 100, status: 'completed' },
  { id: 'n5',     name: 'N5',           color: '#D85A30', totalLessons: 25, completedLessons: 12, progress: 48,  status: 'in_progress' },
  { id: 'n4',     name: 'N4',           color: '#534AB7', totalLessons: 30, completedLessons: 5,  progress: 17,  status: 'in_progress' },
  { id: 'n3',     name: 'N3',           color: '#185FA5', totalLessons: 35, completedLessons: 0,  progress: 0,   status: 'not_started' },
  { id: 'n2',     name: 'N2',           color: '#0F6E56', totalLessons: 40, completedLessons: 0,  progress: 0,   status: 'not_started' },
  { id: 'n1',     name: 'N1',           color: '#2C2C2A', totalLessons: 45, completedLessons: 0,  progress: 0,   status: 'not_started' },
]

// Mock leaderboard
export const mockRanking: RankingEntry[] = [
  { rank: 1,  userId: '1', displayName: 'Dương Bảo',    points: 2450, avatarInitials: 'DB' },
  { rank: 2,  userId: '2', displayName: 'Tuấn Anh',     points: 2100, avatarInitials: 'TA' },
  { rank: 3,  userId: '3', displayName: 'Minh Tú',      points: 1890, avatarInitials: 'MT' },
  { rank: 4,  userId: '4', displayName: 'Sandy',        points: 1750, avatarInitials: 'SN' },
  { rank: 5,  userId: '5', displayName: 'Thanh Tuyên',  points: 1620, avatarInitials: 'TT' },
  { rank: 6,  userId: '6', displayName: 'Gin',          points: 1540, avatarInitials: 'GN' },
  { rank: 7,  userId: '7', displayName: 'Lệ Chi',       points: 1380, avatarInitials: 'LC' },
  // myRank:
  { rank: 12, userId: 'me', displayName: 'Bạn',         points: 850,  avatarInitials: 'TN', isMe: true },
]

// Stars từ score
function scoreToStars(score: number): number {
  if (score >= 100) return 5
  if (score >= 85)  return 4
  if (score >= 70)  return 3
  if (score >= 50)  return 2
  if (score > 0)    return 1
  return 0
}
```