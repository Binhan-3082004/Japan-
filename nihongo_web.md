# Prompt: Hệ thống Hỗ trợ Học tập Tiếng Nhật Trực tuyến

## Tổng quan dự án

Xây dựng nền tảng học tiếng Nhật trực tuyến theo kiến trúc **Microservices** với backend **.NET 8 / C#** và frontend **React + TypeScript**. Hệ thống hỗ trợ học tập từ N5 đến N1, bao gồm Flashcard (Spaced Repetition), Quiz và Thi thử JLPT.

---

## Kiến trúc hệ thống

### Stack công nghệ

| Lớp | Công nghệ |
|-----|-----------|
| Backend | .NET 8, ASP.NET Core Web API |
| ORM | Entity Framework Core 8 |
| Database | MySQL 8 (mỗi service 1 DB riêng) |
| Cache | Redis |
| Message Bus | RabbitMQ |
| API Gateway | YARP hoặc Ocelot |
| Container | Docker + Docker Compose |
| Frontend | React 18 + TypeScript + Vite |
| Auth | JWT + Refresh Token |
| CI/CD | GitHub Actions |

### Các Microservice

```
/src
  /services
    /identity-service       # Đăng ký, đăng nhập, JWT, phân quyền
    /learning-service       # Từ vựng, Kanji, Ngữ pháp, Flashcard
    /quiz-service           # Ngân hàng câu hỏi, bài tập, tính điểm
    /exam-service           # Đề thi thử JLPT, đồng hồ, chấm điểm tự động
  /gateway                  # API Gateway (YARP)
  /shared                   # Shared models, events, helpers
/frontend
  /web-app                  # React App (người học)
  /admin-dashboard          # Admin React App
/infrastructure
  /docker-compose.yml
  /docker-compose.override.yml
```

---

## Chi tiết từng Microservice

---

### 1. Identity Service

**Mục đích:** Quản lý người dùng, xác thực và phân quyền toàn hệ thống.

**Database schema:**

```sql
users (id, email, password_hash, full_name, avatar_url, jlpt_level, created_at, updated_at)
roles (id, name)                          -- "user", "admin"
user_roles (user_id, role_id)
refresh_tokens (id, user_id, token, expires_at, revoked_at, created_by_ip)
```

**API Endpoints:**

```
POST   /api/auth/register        # Đăng ký
POST   /api/auth/login           # Đăng nhập → trả JWT + Refresh Token
POST   /api/auth/refresh         # Làm mới Access Token
POST   /api/auth/logout          # Thu hồi Refresh Token
GET    /api/users/me             # Thông tin người dùng hiện tại
PUT    /api/users/me             # Cập nhật profile
```

**Yêu cầu kỹ thuật:**

- Access Token: JWT, TTL 15 phút
- Refresh Token: lưu DB, TTL 7 ngày, rotate khi dùng
- Password: bcrypt hash, cost factor 12
- Middleware xác thực dùng chung qua NuGet package nội bộ `Shared.Auth`

---

### 2. Learning Service

**Mục đích:** Quản lý toàn bộ nội dung học thuật và tiến độ Flashcard của người dùng.

**Database schema:**

```sql
-- Nội dung học
vocabulary (id, word, reading, meaning_vi, meaning_en, example_jp, example_vi,
            jlpt_level, part_of_speech, image_url, audio_url, created_at)

kanji (id, character, onyomi, kunyomi, meaning_vi, stroke_count,
       jlpt_level, radical, created_at)

kanji_vocabulary (kanji_id, vocabulary_id)   -- quan hệ N-N

grammar_points (id, pattern, explanation_vi, example_jp, example_vi,
                jlpt_level, category, created_at)

-- Tiến độ Flashcard (Spaced Repetition - thuật toán SM-2)
flashcard_progress (
  id, user_id, item_type,          -- "vocabulary" | "kanji" | "grammar"
  item_id, interval_days,          -- số ngày đến lần ôn tiếp theo
  ease_factor,                     -- hệ số dễ, mặc định 2.5
  repetitions,                     -- số lần đã ôn
  next_review_at,                  -- timestamp ôn tiếp theo
  last_reviewed_at,
  created_at
)
```

**API Endpoints:**

```
# Từ vựng
GET    /api/vocabulary?level=N3&page=1&limit=20
GET    /api/vocabulary/{id}
POST   /api/vocabulary                    [Admin]
PUT    /api/vocabulary/{id}               [Admin]
DELETE /api/vocabulary/{id}              [Admin]

# Kanji
GET    /api/kanji?level=N3
GET    /api/kanji/{id}
POST   /api/kanji                         [Admin]

# Ngữ pháp
GET    /api/grammar?level=N3
GET    /api/grammar/{id}

# Flashcard
GET    /api/flashcard/due                 # Lấy các thẻ cần ôn hôm nay
POST   /api/flashcard/review             # Ghi nhận kết quả (again/hard/good/easy)
GET    /api/flashcard/stats              # Thống kê tiến độ
```

**Thuật toán SM-2 (Spaced Repetition):**

```csharp
// Rating: 0=Again, 1=Hard, 2=Good, 3=Easy
public FlashcardProgress UpdateProgress(FlashcardProgress p, int rating)
{
    if (rating == 0) // Again
    {
        p.Repetitions = 0;
        p.IntervalDays = 1;
    }
    else
    {
        p.EaseFactor = Math.Max(1.3, p.EaseFactor + 0.1 - (3 - rating) * 0.08);
        p.IntervalDays = p.Repetitions == 0 ? 1
                       : p.Repetitions == 1 ? 6
                       : (int)Math.Round(p.IntervalDays * p.EaseFactor);
        p.Repetitions++;
    }
    p.NextReviewAt = DateTime.UtcNow.AddDays(p.IntervalDays);
    return p;
}
```

---

### 3. Quiz Service

**Mục đích:** Quản lý ngân hàng câu hỏi trắc nghiệm, xử lý bài làm và lịch sử.

**Database schema:**

```sql
questions (
  id, content, option_a, option_b, option_c, option_d,
  correct_option,             -- "A" | "B" | "C" | "D"
  explanation,                -- giải thích đáp án
  jlpt_level,                 -- N5, N4, N3, N2, N1
  category,                   -- "vocabulary" | "grammar" | "kanji" | "reading"
  difficulty,                 -- 1-5
  created_at
)

quiz_sets (id, title, description, jlpt_level, category, question_count, created_by, created_at)
quiz_set_questions (quiz_set_id, question_id, order_index)

attempts (
  id, user_id, quiz_set_id,
  answers JSON,               -- {"question_id": "A", ...}
  score, total_questions,
  time_taken_seconds,
  started_at, submitted_at
)
```

**API Endpoints:**

```
GET    /api/quiz-sets?level=N3&category=grammar
GET    /api/quiz-sets/{id}
POST   /api/quiz-sets                      [Admin]
PUT    /api/quiz-sets/{id}                 [Admin]

POST   /api/quiz-sets/{id}/start          # Bắt đầu làm bài → tạo attempt
POST   /api/attempts/{id}/submit          # Nộp bài → tính điểm
GET    /api/attempts/{id}/result          # Xem kết quả chi tiết
GET    /api/attempts/history              # Lịch sử làm bài của user
GET    /api/attempts/wrong-questions      # Câu hỏi hay sai để ôn lại
```

---

### 4. Exam Service

**Mục đích:** Quản lý đề thi thử JLPT, hỗ trợ làm bài có đồng hồ, chấm điểm tự động.

**Database schema:**

```sql
exams (
  id, title, jlpt_level, year,
  duration_minutes,           -- 110 cho N3
  total_score,                -- 180 cho N3
  pass_score,                 -- 95 cho N3
  description, created_at
)

exam_sections (
  id, exam_id, name,          -- "言語知識（文字・語彙）", "読解", "聴解"
  order_index, duration_minutes, max_score
)

exam_questions (
  id, exam_id, section_id, question_id,
  order_index, points          -- điểm mỗi câu
)

submissions (
  id, user_id, exam_id,
  status,                     -- "in_progress" | "submitted" | "expired"
  answers JSON,
  score, section_scores JSON,
  started_at, submitted_at, expires_at
)
```

**API Endpoints:**

```
GET    /api/exams?level=N3
GET    /api/exams/{id}                    # Chi tiết đề thi (không có đáp án)
POST   /api/exams                         [Admin]

POST   /api/exams/{id}/start             # Bắt đầu thi → tạo submission + set expires_at
PUT    /api/submissions/{id}/save        # Lưu tạm đáp án (auto-save mỗi 30s)
POST   /api/submissions/{id}/submit      # Nộp bài → tính điểm
GET    /api/submissions/{id}/result      # Kết quả chi tiết theo section
GET    /api/submissions/history          # Lịch sử thi
```

**Lưu ý kỹ thuật Exam Service:**

- Lưu trạng thái bài thi vào **Redis** (key: `exam:submission:{id}`) để chịu lỗi khi mất kết nối
- Khi `expires_at` quá hạn → tự động submit qua background job (Hangfire hoặc Quartz.NET)
- Chỉ trả đáp án đúng sau khi submission có status `submitted`

---

## API Gateway

**Cấu hình YARP (`appsettings.json`):**

```json
{
  "ReverseProxy": {
    "Routes": {
      "identity-route": {
        "ClusterId": "identity-cluster",
        "Match": { "Path": "/api/auth/{**catch-all}" }
      },
      "learning-route": {
        "ClusterId": "learning-cluster",
        "Match": { "Path": "/api/{vocabulary|kanji|grammar|flashcard}/{**catch-all}" },
        "AuthorizationPolicy": "authenticated"
      },
      "quiz-route": {
        "ClusterId": "quiz-cluster",
        "Match": { "Path": "/api/{quiz-sets|attempts}/{**catch-all}" },
        "AuthorizationPolicy": "authenticated"
      },
      "exam-route": {
        "ClusterId": "exam-cluster",
        "Match": { "Path": "/api/{exams|submissions}/{**catch-all}" },
        "AuthorizationPolicy": "authenticated"
      }
    },
    "Clusters": {
      "identity-cluster":  { "Destinations": { "d1": { "Address": "http://identity-service:8080" } } },
      "learning-cluster":  { "Destinations": { "d1": { "Address": "http://learning-service:8080" } } },
      "quiz-cluster":      { "Destinations": { "d1": { "Address": "http://quiz-service:8080" } } },
      "exam-cluster":      { "Destinations": { "d1": { "Address": "http://exam-service:8080" } } }
    }
  }
}
```

---

## Message Bus (RabbitMQ)

**Các event chạy bất đồng bộ:**

```
quiz.attempt.submitted    → Learning Service cập nhật stats người dùng
exam.submission.submitted → Quiz Service lưu lịch sử câu sai
user.registered           → Learning Service khởi tạo flashcard_progress mặc định
```

**Convention đặt tên exchange:** `{service}.{entity}.{event}` — ví dụ: `quiz.attempt.submitted`

---

## Docker Compose

```yaml
version: '3.9'

services:
  gateway:
    build: ./src/gateway
    ports: ["5000:8080"]
    depends_on: [identity-service, learning-service, quiz-service, exam-service]

  identity-service:
    build: ./src/services/identity-service
    environment:
      - ConnectionStrings__DefaultConnection=Server=mysql-identity;Database=identity_db;...
      - Jwt__Secret=${JWT_SECRET}
    depends_on: [mysql-identity]

  learning-service:
    build: ./src/services/learning-service
    environment:
      - ConnectionStrings__DefaultConnection=Server=mysql-learning;Database=learning_db;...
      - Redis__Connection=redis:6379
    depends_on: [mysql-learning, redis]

  quiz-service:
    build: ./src/services/quiz-service
    depends_on: [mysql-quiz, rabbitmq]

  exam-service:
    build: ./src/services/exam-service
    depends_on: [mysql-exam, redis, rabbitmq]

  mysql-identity:
    image: mysql:8
    environment: { MYSQL_DATABASE: identity_db, MYSQL_ROOT_PASSWORD: ${DB_PASSWORD} }
    volumes: [mysql-identity-data:/var/lib/mysql]

  mysql-learning:
    image: mysql:8
    environment: { MYSQL_DATABASE: learning_db, MYSQL_ROOT_PASSWORD: ${DB_PASSWORD} }
    volumes: [mysql-learning-data:/var/lib/mysql]

  mysql-quiz:
    image: mysql:8
    environment: { MYSQL_DATABASE: quiz_db, MYSQL_ROOT_PASSWORD: ${DB_PASSWORD} }
    volumes: [mysql-quiz-data:/var/lib/mysql]

  mysql-exam:
    image: mysql:8
    environment: { MYSQL_DATABASE: exam_db, MYSQL_ROOT_PASSWORD: ${DB_PASSWORD} }
    volumes: [mysql-exam-data:/var/lib/mysql]

  redis:
    image: redis:7-alpine
    volumes: [redis-data:/data]

  rabbitmq:
    image: rabbitmq:3-management-alpine
    ports: ["15672:15672"]

  frontend:
    build: ./frontend/web-app
    ports: ["3000:80"]

volumes:
  mysql-identity-data:
  mysql-learning-data:
  mysql-quiz-data:
  mysql-exam-data:
  redis-data:
```

---

## Cấu trúc project .NET mỗi service

```
/IdentityService
  /Controllers         # API Controllers
  /Services            # Business logic
  /Repositories        # Data access (Repository pattern)
  /Models              # Domain entities
  /DTOs                # Request/Response models
  /Data
    /AppDbContext.cs
    /Migrations/
  /Events              # RabbitMQ event publishers/consumers
  /Middleware          # Exception handling, logging
  Program.cs
  appsettings.json
  Dockerfile
```

---

## Giao diện Frontend (React)

### Các trang chính

| Route | Trang | Mô tả |
|-------|-------|-------|
| `/` | Dashboard | Thống kê, thẻ cần ôn, tiến độ |
| `/learn/:level` | Học tập | Danh sách từ vựng / Kanji / ngữ pháp |
| `/flashcard` | Flashcard | Lật thẻ, đánh giá SM-2 |
| `/quiz` | Quiz | Danh sách bài tập |
| `/quiz/:id` | Làm Quiz | Câu hỏi trắc nghiệm |
| `/exam` | Thi thử | Danh sách đề thi |
| `/exam/:id` | Làm đề | Giao diện thi có đồng hồ |
| `/exam/:id/result` | Kết quả | Phân tích điểm chi tiết |
| `/profile` | Hồ sơ | Thông tin, lịch sử |

### Yêu cầu component Flashcard

```typescript
// Nút đánh giá theo SM-2
type Rating = 'again' | 'hard' | 'good' | 'easy';

// Hiển thị interval tiếp theo bên dưới mỗi nút:
// again → "< 1 phút"
// hard  → "6 phút"
// good  → "1 ngày"
// easy  → "4 ngày" (tăng theo lịch sử)

// Animation: lật thẻ 3D bằng CSS transform rotateY(180deg)
// Auto-save: gọi API mỗi khi người dùng đánh giá
```

### Yêu cầu component Thi thử

```typescript
// Đồng hồ đếm ngược
// - Lưu thời gian còn lại vào localStorage (backup khi reload)
// - Đổi màu đỏ khi còn < 5 phút
// - Tự động submit khi hết giờ

// Auto-save đáp án
// - Gọi PUT /submissions/{id}/save mỗi 30 giây
// - Debounce khi người dùng chọn đáp án

// Navigation panel
// - Hiện trạng thái từng câu: chưa làm / đã làm / đã đánh dấu
// - Click vào ô để nhảy đến câu đó
```

---

## Thứ tự triển khai đề xuất

### Giai đoạn 1 — Nền tảng (2-3 tuần)
- [ ] Thiết lập Docker Compose toàn bộ
- [ ] Identity Service (đăng ký, đăng nhập, JWT)
- [ ] API Gateway (YARP, routing cơ bản)
- [ ] Learning Service (CRUD từ vựng, Kanji, ngữ pháp)
- [ ] Frontend: Login, Dashboard skeleton, trang Học tập

### Giai đoạn 2 — Flashcard & Quiz (2-3 tuần)
- [ ] Learning Service: Flashcard API + thuật toán SM-2
- [ ] Quiz Service: ngân hàng câu hỏi, làm bài, tính điểm
- [ ] Frontend: Flashcard (lật thẻ, SM-2), Quiz

### Giai đoạn 3 — Thi thử & Tích hợp (2-3 tuần)
- [ ] Exam Service: đề thi, submission, đồng hồ, chấm điểm
- [ ] Redis cho lưu trạng thái thi
- [ ] RabbitMQ events giữa các service
- [ ] Frontend: Thi thử, trang Kết quả

### Giai đoạn 4 — Admin & Hoàn thiện (1-2 tuần)
- [ ] Admin Dashboard (quản lý nội dung, ngân hàng câu hỏi)
- [ ] CI/CD GitHub Actions
- [ ] Seed data (từ vựng N5-N3, đề thi mẫu)
- [ ] Tối ưu hiệu năng, rate limiting

---

## Quy tắc coding

- **Repository pattern**: mỗi entity có interface `IXxxRepository` và implementation
- **CQRS nhẹ**: tách `Command` (ghi) và `Query` (đọc) ở tầng Service
- **Global Exception Middleware**: bắt tất cả exception, trả về `ProblemDetails` chuẩn RFC 7807
- **FluentValidation**: validate tất cả request DTO
- **Logging**: Serilog, structured logging, ghi `userId` vào mọi log liên quan người dùng
- **Migration**: chạy EF Core migration tự động khi khởi động service (`context.Database.MigrateAsync()`)
- **Health check**: mỗi service expose `/health` endpoint, gateway aggregate tất cả