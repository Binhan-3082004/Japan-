# Prompt: Giao diện Đăng nhập / Đăng ký — Hệ thống học tiếng Nhật

## Mô tả tổng quan

Xây dựng trang xác thực (Authentication Page) cho hệ thống học tiếng Nhật **NihonGo**. Giao diện gồm 2 phần đặt cạnh nhau: **sidebar thương hiệu** bên trái và **form xác thực** bên phải. Người dùng có thể chuyển đổi giữa tab Đăng nhập và Đăng ký mà không reload trang.

---

## Layout tổng thể

```
┌─────────────────┬──────────────────────────────┐
│                 │  [Tab: Đăng nhập] [Đăng ký]  │
│   Sidebar       │                              │
│   Thương hiệu   │        Form content          │
│   (240px cố định│                              │
│    nền #26215C) │                              │
└─────────────────┴──────────────────────────────┘
```

- Container: `display: flex`, `border-radius: 12px`, `overflow: hidden`, `border: 0.5px solid`
- Chiều cao tối thiểu: `620px`
- Sidebar: `width: 240px`, `flex-shrink: 0`, background `#26215C`
- Main: `flex: 1`, background trắng / dark mode tự động

---

## Sidebar thương hiệu (trái)

### Logo
- Icon vuông `36x36px`, `border-radius: 10px`, background `#534AB7`
- Bên trong: chữ `日` màu `#EEEDFE`, font-size 14px
- Tên app: **NihonGo**, font-size 15px, font-weight 500, màu `#EEEDFE`

### Decorative kana
```
あ
漢
語
```
Font-size 52px, màu `#3C3489`, line-height 1, letter-spacing 4px, margin-top 32px

### Tagline
Font-size 13px, màu `#AFA9EC`, line-height 1.6:
> "Nền tảng luyện thi JLPT từ N5 đến N1 — Flashcard thông minh, đề thi chuẩn cấu trúc thực tế."

### Thanh tiến độ cộng đồng (bottom)
Label nhỏ: "Tiến độ cộng đồng" — font 11px, màu `#7F77DD`

5 hàng progress bar cho N5→N1:
| Level | Width |
|-------|-------|
| N5 | 94% |
| N4 | 81% |
| N3 | 60% |
| N2 | 38% |
| N1 | 17% |

Mỗi hàng: label level (20px width) + progress bar (flex:1, height 3px, bg `#3C3489`, fill `#7F77DD`) + phần trăm

Footer: "12.400 người học đang hoạt động" — font 11px, màu `#534AB7`

---

## Tab Navigation

```
[  Đăng nhập  |  Tạo tài khoản  ]
```

- `display: flex`, `border-bottom: 0.5px solid`
- Mỗi tab: `flex: 1`, padding 16px, font-size 13px, font-weight 500
- Tab active: màu `#534AB7` + gạch chân 2px solid `#534AB7` ở bottom
- Tab inactive: màu secondary, hover background secondary
- Chuyển tab bằng JS (không reload)

---

## Form Đăng nhập

### Header
- Title: "Chào mừng trở lại" — font-size 18px, font-weight 500
- Subtitle: "Đăng nhập để tiếp tục lộ trình học của bạn" — font-size 13px, màu secondary

### Success banner (ẩn mặc định, hiện khi login thành công)
```
✓  Đăng nhập thành công! Đang chuyển hướng...
```
Background `#E1F5EE`, border `#9FE1CB`, icon tròn xanh `#1D9E75`

### Fields

**Field: Tên đăng nhập**
- Label: "Tên đăng nhập"
- Input: icon người dùng bên trái, placeholder "Nhập username của bạn"
- Validation: bắt buộc, báo lỗi "Vui lòng nhập tên đăng nhập"

**Field: Mật khẩu**
- Label: "Mật khẩu"
- Input: icon khóa bên trái, icon mắt bên phải (toggle hiện/ẩn), placeholder "Nhập mật khẩu"
- Validation: bắt buộc

### Remember + Forgot password
```
[✓] Ghi nhớ đăng nhập          Quên mật khẩu?
```
- Checkbox `accent-color: #534AB7`
- "Quên mật khẩu?" — button style, màu `#534AB7`

### Submit button
```
[        Đăng nhập        ]
```
- Full width, height 40px, background `#534AB7`, text `#EEEDFE`
- Hover: `#3C3489`, active: `scale(0.99)`

### Social login
Divider "hoặc" rồi 2 nút cạnh nhau:
- `[G Google]` và `[fb Facebook]`
- Grid 2 cột, height 38px, border 0.5px, background primary

### Footer link
"Chưa có tài khoản? **Đăng ký ngay**" — "Đăng ký ngay" màu `#534AB7`, click chuyển sang tab đăng ký

---

## Form Đăng ký

### Header
- Title: "Tạo tài khoản mới"
- Subtitle: "Bắt đầu hành trình học tiếng Nhật của bạn"

### Success banner (ẩn mặc định)
```
✓  Tài khoản đã được tạo thành công! Vui lòng đăng nhập.
```
Sau 1.8 giây tự động chuyển sang tab đăng nhập.

---

### Fields chi tiết

#### 1. Họ và tên (bắt buộc `*`)
```
Label: Họ và tên *
Icon: người dùng (trái)
Placeholder: "Tên hiển thị khi đăng nhập"
Hint: "Tên này sẽ hiển thị trên hồ sơ và bảng xếp hạng"
Validation: bắt buộc
```
> **Lưu ý**: Đây là `display_name` — tên xuất hiện trên UI sau khi đăng nhập, KHÔNG phải tên đăng nhập.

#### 2. Tên đăng nhập + Email (2 cột ngang)

**Tên đăng nhập (bắt buộc `*`)**
```
Label: Tên đăng nhập *
Icon: @ hoặc người dùng
Placeholder: "vd: tanaka_vn"
Hint: "Chỉ dùng chữ, số và dấu _"
Validation real-time:
  - Regex: /^[a-zA-Z0-9_]{3,20}$/
  - Lỗi: "3-20 ký tự, chỉ chữ cái, số và dấu _"
  - Khi hợp lệ: border đổi màu xanh lá (success state)
```

**Email (bắt buộc `*`)**
```
Label: Email *
Icon: phong bì
Placeholder: "email@example.com"
Validation real-time:
  - Regex email cơ bản
  - Lỗi: "Email không đúng định dạng"
  - Khi hợp lệ: success state
```

#### 3. Số điện thoại (tùy chọn)
```
Label: Số điện thoại
Icon: điện thoại
Placeholder: "0901 234 567"
Hint: "Tùy chọn — dùng để khôi phục tài khoản"
Validation real-time (chỉ khi có giá trị):
  - Regex: /^(0|\+84)[0-9]{9}$/
  - Lỗi: "Số điện thoại Việt Nam không hợp lệ"
```

#### 4. Mật khẩu (bắt buộc `*`)
```
Label: Mật khẩu *
Icon: khóa (trái) + mắt toggle (phải)
Placeholder: "Ít nhất 8 ký tự"
```

**Thanh đo độ mạnh mật khẩu** (hiện ngay bên dưới input):
```
[████░░░░░░░░]  Trung bình
```
- Height: 3px, border-radius 2px
- 4 mức: Rất yếu / Yếu / Trung bình / Mạnh
- Màu tương ứng: `#E24B4A` / `#EF9F27` / `#378ADD` / `#1D9E75`
- Width: 25% / 50% / 75% / 100% theo số tiêu chí đạt

**Checklist 4 tiêu chí** (hiển thị inline, wrap):
```
● 8+ ký tự    ● Chữ hoa    ● Số    ● Ký tự đặc biệt
```
- Dot mặc định: màu border (chưa đạt)
- Dot khi đạt: `#1D9E75` (xanh lá)
- Text khi đạt: `color-text-success`

Logic tính strength:
```javascript
const hasLen   = password.length >= 8
const hasUpper = /[A-Z]/.test(password)
const hasNum   = /[0-9]/.test(password)
const hasSym   = /[^a-zA-Z0-9]/.test(password)
const score    = [hasLen, hasUpper, hasNum, hasSym].filter(Boolean).length
// score: 1→Rất yếu, 2→Yếu, 3→Trung bình, 4→Mạnh
```

#### 5. Xác nhận mật khẩu (bắt buộc `*`)
```
Label: Xác nhận mật khẩu *
Icon: khóa có dấu tick (trái) + mắt toggle (phải)
Placeholder: "Nhập lại mật khẩu"
Validation real-time: so sánh với field mật khẩu
  - Lỗi: "Mật khẩu xác nhận không khớp"
  - Khi khớp: success state
```

---

### Submit button
```
[      Tạo tài khoản      ]
```
Cùng style với nút đăng nhập.

### Terms & Conditions
```
Bằng cách đăng ký, bạn đồng ý với Điều khoản dịch vụ
và Chính sách bảo mật của chúng tôi.
```
Font-size 12px, màu secondary, căn giữa. Link màu `#534AB7`.

### Footer link
"Đã có tài khoản? **Đăng nhập**" — click chuyển sang tab đăng nhập.

---

## Validation tổng hợp khi Submit

### Đăng nhập
```
if (!username) → lỗi "Vui lòng nhập tên đăng nhập"
if (!password) → lỗi "Vui lòng nhập mật khẩu"
if (ok) → hiện success banner → gọi API
```

### Đăng ký
```
if (!fullname)              → lỗi "Vui lòng nhập họ và tên"
if (!validUsername)         → lỗi "Username không hợp lệ (3-20 ký tự)"
if (!validEmail)            → lỗi "Email không đúng định dạng"
if (password.length < 8)   → lỗi "Mật khẩu phải có ít nhất 8 ký tự"
if (password !== confirm)  → lỗi "Mật khẩu xác nhận không khớp"
if (all ok) → hiện success banner → sau 1.8s chuyển tab đăng nhập
```

---

## Input States

| State | Border | Box-shadow |
|-------|--------|-----------|
| Default | `0.5px solid border-secondary` | none |
| Focus | `0.5px solid #7F77DD` | `0 0 0 3px #EEEDFE` |
| Error | `0.5px solid border-danger` | `0 0 0 3px #FCEBEB` (on focus) |
| Success | `0.5px solid border-success` | none |

---

## Màu sắc thương hiệu

| Token | Hex | Dùng cho |
|-------|-----|---------|
| Brand dark | `#26215C` | Sidebar background |
| Brand main | `#534AB7` | Button, tab active, link |
| Brand hover | `#3C3489` | Button hover |
| Brand mid | `#7F77DD` | Input focus, progress bar |
| Brand light | `#EEEDFE` | Input focus ring, badge bg |
| Brand text on dark | `#AFA9EC` | Sidebar text phụ |
| Brand muted | `#3C3489` | Sidebar decorative |

---

## Responsive

- Trên mobile (`< 640px`): ẩn sidebar, form chiếm full width
- Padding form: `28px 32px` (desktop) → `20px 16px` (mobile)
- Field 2 cột (username + email): chuyển về 1 cột trên mobile

---

## File cần tạo

```
/src/frontend/web-app/src/
  /pages/
    AuthPage.tsx          ← Page component chính
  /components/auth/
    AuthSidebar.tsx       ← Panel trái
    LoginForm.tsx         ← Form đăng nhập
    RegisterForm.tsx      ← Form đăng ký
    PasswordStrength.tsx  ← Thanh strength + checklist
    FormField.tsx         ← Input wrapper tái sử dụng
  /hooks/
    useAuth.ts            ← Login/Register API calls
  /styles/
    auth.module.css       ← CSS Modules cho auth page
```

---

## API Calls (kết nối Identity Service)

```typescript
// Đăng nhập
POST /api/auth/login
Body: { username: string, password: string }
Response: { access_token, refresh_token, user: { id, fullname, username, email } }

// Đăng ký
POST /api/auth/register
Body: {
  fullname: string,       // display name
  username: string,       // login name
  email: string,
  phone?: string,
  password: string
}
Response: { message: "Đăng ký thành công" }
```