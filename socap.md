# Prompt: Khoá học Sơ cấp — Hiragana, Katakana, Số đếm

## Tổng quan

Khi người dùng bấm vào khoá **Sơ cấp** (`/learn/so-cap`), thay vì hiển thị grid bài học như N5–N1, trang sẽ render giao diện chuyên biệt với **sidebar 3 mục** và **vùng nội dung tab** chi tiết.

Route: `/learn/so-cap` (không có `:lessonId`, trang này là trang đặc biệt riêng)

---

## Layout tổng thể

```
Navbar (đã có)
────────────────────────────────────────────────────────────
Breadcrumb: ← Học tập  /  Sơ cấp
────────────────────────────────────────────────────────────
┌──────────────────┬─────────────────────────────────────────┐
│  Sidebar (200px) │  Tab bar + Nội dung tab                 │
│                  │                                         │
│  Hiragana [●]    │  [Bảng chữ cái][Biến âm][Âm ghép]      │
│  Katakana        │  [Trường âm][Âm ngắt][Luyện tập]       │
│  Số đếm          │  ─────────────────────────────────────  │
│                  │  Vùng nội dung tab                      │
│  Luyện tập       │                                         │
└──────────────────┴─────────────────────────────────────────┘
```

**Sidebar:**
- `width: 200px`, border-right `0.5px solid var(--color-border-tertiary)`
- Header sidebar: "Sơ cấp", font-size 13px, font-weight 500, color secondary, padding `16px 16px 8px`
- Mỗi item: height `44px`, padding `0 16px`, font-size `14px`
- Active: color `#534AB7`, font-weight `500`, border-left `3px solid #534AB7`, background `#EEEDFE`
- Item "Luyện tập": tách riêng bằng divider, luôn visible, navigate sang tab luyện tập tổng hợp

**Tab bar (nằm trên vùng content, bên dưới breadcrumb):**
- Hiển thị tương ứng với mục sidebar đang active
- `display: flex`, `border-bottom: 0.5px solid var(--color-border-tertiary)`, gap `0`
- Mỗi tab: padding `12px 16px`, font-size `13px`, cursor pointer
- Active tab: color `#534AB7`, border-bottom `2px solid #534AB7`, font-weight `500`
- Tab "Luyện tập" luôn là tab cuối, icon đặc biệt

---

## SIDEBAR MỤC 1 — HIRAGANA

### Tab bar của Hiragana
```
[⊞ Bảng chữ cái]  [⊘ Biến âm]  [⊛ Âm ghép]  [◎ Trường âm]  [⊣ Âm ngắt]  [↻ Luyện tập]
```

---

### Tab 1.1 — Bảng chữ cái Hiragana

**Grid hiển thị toàn bộ 46 chữ cái cơ bản:**

Layout: grid 5 cột, mỗi ô là 1 thẻ chữ kana

```
┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐
│  あ  │  │  い  │  │  う  │  │  え  │  │  お  │
│  a  │  │  i  │  │  u  │  │  e  │  │  o  │
└─────┘  └─────┘  └─────┘  └─────┘  └─────┘
┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐
│  か  │  │  き  │  │  く  │  │  け  │  │  こ  │
│  ka │  │  ki │  │  ku │  │  ke │  │  ko │
└─────┘  ...
```

**Mỗi thẻ kana:**
- `width: 80px`, `height: 80px` (hoặc dùng aspect-ratio), border-radius `var(--border-radius-md)`
- Background: `var(--color-background-primary)`, border `0.5px solid var(--color-border-tertiary)`
- Chữ kana: font-size `32px`, font-weight `400`, color `var(--color-text-primary)`, line-height `1`
- Romaji: font-size `13px`, color `var(--color-text-secondary)`, margin-top `6px`
- Hover: `background: #EEEDFE`, `border-color: #7F77DD`, `transform: scale(1.05)`, transition `0.15s`
- **Click → mở KanaDetailModal (xem phần sau)**

**Thẻ đặc biệt — chữ ん (n):**
- Nằm cuối, không theo hàng 5, giữ nguyên style

**Data đầy đủ Hiragana cơ bản:**
```typescript
export const HIRAGANA_BASIC: KanaItem[] = [
  // Hàng あ
  { kana: 'あ', romaji: 'a',   row: 'a'  },
  { kana: 'い', romaji: 'i',   row: 'a'  },
  { kana: 'う', romaji: 'u',   row: 'a'  },
  { kana: 'え', romaji: 'e',   row: 'a'  },
  { kana: 'お', romaji: 'o',   row: 'a'  },
  // Hàng か
  { kana: 'か', romaji: 'ka',  row: 'ka' },
  { kana: 'き', romaji: 'ki',  row: 'ka' },
  { kana: 'く', romaji: 'ku',  row: 'ka' },
  { kana: 'け', romaji: 'ke',  row: 'ka' },
  { kana: 'こ', romaji: 'ko',  row: 'ka' },
  // Hàng さ
  { kana: 'さ', romaji: 'sa',  row: 'sa' },
  { kana: 'し', romaji: 'shi', row: 'sa' },
  { kana: 'す', romaji: 'su',  row: 'sa' },
  { kana: 'せ', romaji: 'se',  row: 'sa' },
  { kana: 'そ', romaji: 'so',  row: 'sa' },
  // Hàng た
  { kana: 'た', romaji: 'ta',  row: 'ta' },
  { kana: 'ち', romaji: 'chi', row: 'ta' },
  { kana: 'つ', romaji: 'tsu', row: 'ta' },
  { kana: 'て', romaji: 'te',  row: 'ta' },
  { kana: 'と', romaji: 'to',  row: 'ta' },
  // Hàng な
  { kana: 'な', romaji: 'na',  row: 'na' },
  { kana: 'に', romaji: 'ni',  row: 'na' },
  { kana: 'ぬ', romaji: 'nu',  row: 'na' },
  { kana: 'ね', romaji: 'ne',  row: 'na' },
  { kana: 'の', romaji: 'no',  row: 'na' },
  // Hàng は
  { kana: 'は', romaji: 'ha',  row: 'ha' },
  { kana: 'ひ', romaji: 'hi',  row: 'ha' },
  { kana: 'ふ', romaji: 'fu',  row: 'ha' },
  { kana: 'へ', romaji: 'he',  row: 'ha' },
  { kana: 'ほ', romaji: 'ho',  row: 'ha' },
  // Hàng ま
  { kana: 'ま', romaji: 'ma',  row: 'ma' },
  { kana: 'み', romaji: 'mi',  row: 'ma' },
  { kana: 'む', romaji: 'mu',  row: 'ma' },
  { kana: 'め', romaji: 'me',  row: 'ma' },
  { kana: 'も', romaji: 'mo',  row: 'ma' },
  // Hàng や (3 chữ)
  { kana: 'や', romaji: 'ya',  row: 'ya' },
  { kana: 'ゆ', romaji: 'yu',  row: 'ya' },
  { kana: 'よ', romaji: 'yo',  row: 'ya' },
  // Hàng ら
  { kana: 'ら', romaji: 'ra',  row: 'ra' },
  { kana: 'り', romaji: 'ri',  row: 'ra' },
  { kana: 'る', romaji: 'ru',  row: 'ra' },
  { kana: 'れ', romaji: 're',  row: 'ra' },
  { kana: 'ろ', romaji: 'ro',  row: 'ra' },
  // Hàng わ (2 chữ + ん)
  { kana: 'わ', romaji: 'wa',  row: 'wa' },
  { kana: 'を', romaji: 'wo',  row: 'wa' },
  { kana: 'ん', romaji: 'n',   row: 'n'  },
]
```

---

### Tab 1.2 — Biến âm (Dakuten/Handakuten)

Tương tự grid 5 cột nhưng hiển thị các chữ có dấu:

```typescript
export const HIRAGANA_DAKUTEN: KanaItem[] = [
  // が行
  { kana: 'が', romaji: 'ga' }, { kana: 'ぎ', romaji: 'gi' },
  { kana: 'ぐ', romaji: 'gu' }, { kana: 'げ', romaji: 'ge' }, { kana: 'ご', romaji: 'go' },
  // ざ行
  { kana: 'ざ', romaji: 'za' }, { kana: 'じ', romaji: 'ji' },
  { kana: 'ず', romaji: 'zu' }, { kana: 'ぜ', romaji: 'ze' }, { kana: 'ぞ', romaji: 'zo' },
  // だ行
  { kana: 'だ', romaji: 'da' }, { kana: 'ぢ', romaji: 'di' },
  { kana: 'づ', romaji: 'du' }, { kana: 'で', romaji: 'de' }, { kana: 'ど', romaji: 'do' },
  // ば行
  { kana: 'ば', romaji: 'ba' }, { kana: 'び', romaji: 'bi' },
  { kana: 'ぶ', romaji: 'bu' }, { kana: 'べ', romaji: 'be' }, { kana: 'ぼ', romaji: 'bo' },
  // ぱ行 (handakuten)
  { kana: 'ぱ', romaji: 'pa' }, { kana: 'ぴ', romaji: 'pi' },
  { kana: 'ぷ', romaji: 'pu' }, { kana: 'ぺ', romaji: 'pe' }, { kana: 'ぽ', romaji: 'po' },
]
```

**Thẻ biến âm:** cùng style card cơ bản, thêm dấu ゛hoặc ゜ được highlight màu `#D85A30` nhỏ ở góc trên phải thẻ

---

### Tab 1.3 — Âm ghép (Yōon)

Grid 3 cột (vì mỗi nhóm có 3: きゃ きゅ きょ):

```typescript
export const HIRAGANA_YOON: KanaItem[] = [
  { kana: 'きゃ', romaji: 'kya' }, { kana: 'きゅ', romaji: 'kyu' }, { kana: 'きょ', romaji: 'kyo' },
  { kana: 'しゃ', romaji: 'sha' }, { kana: 'しゅ', romaji: 'shu' }, { kana: 'しょ', romaji: 'sho' },
  { kana: 'ちゃ', romaji: 'cha' }, { kana: 'ちゅ', romaji: 'chu' }, { kana: 'ちょ', romaji: 'cho' },
  { kana: 'にゃ', romaji: 'nya' }, { kana: 'にゅ', romaji: 'nyu' }, { kana: 'にょ', romaji: 'nyo' },
  { kana: 'ひゃ', romaji: 'hya' }, { kana: 'ひゅ', romaji: 'hyu' }, { kana: 'ひょ', romaji: 'hyo' },
  { kana: 'みゃ', romaji: 'mya' }, { kana: 'みゅ', romaji: 'myu' }, { kana: 'みょ', romaji: 'myo' },
  { kana: 'りゃ', romaji: 'rya' }, { kana: 'りゅ', romaji: 'ryu' }, { kana: 'りょ', romaji: 'ryo' },
  { kana: 'ぎゃ', romaji: 'gya' }, { kana: 'ぎゅ', romaji: 'gyu' }, { kana: 'ぎょ', romaji: 'gyo' },
  { kana: 'じゃ', romaji: 'ja'  }, { kana: 'じゅ', romaji: 'ju'  }, { kana: 'じょ', romaji: 'jo'  },
  { kana: 'びゃ', romaji: 'bya' }, { kana: 'びゅ', romaji: 'byu' }, { kana: 'びょ', romaji: 'byo' },
  { kana: 'ぴゃ', romaji: 'pya' }, { kana: 'ぴゅ', romaji: 'pyu' }, { kana: 'ぴょ', romaji: 'pyo' },
]
```

Card âm ghép: chữ ゃゅょ nhỏ hơn (font-size `18px`) bên cạnh chữ to (font-size `28px`)

---

### Tab 1.4 — Trường âm

**Giải thích:** Hiragana dùng ー hoặc lặp nguyên âm để kéo dài âm.
Layout: không phải grid thẻ, mà là bảng giải thích + ví dụ:

```
Quy tắc trường âm trong Hiragana
──────────────────────────────────────────────────────

  Sau âm あ → thêm あ     ví dụ: おかあさん (okaasan) - mẹ
  Sau âm い → thêm い     ví dụ: おにいさん (oniisan) - anh
  Sau âm う → thêm う     ví dụ: くうき (kuuki) - không khí
  Sau âm え → thêm え/い  ví dụ: おねえさん (oneesan) - chị
  Sau âm お → thêm お/う  ví dụ: おおきい (ookii) - to lớn

Luyện phát âm:
[Thẻ ví dụ bấm được, có nút 🔊]
```

Mỗi quy tắc là 1 card nhỏ ngang có:
- Quy tắc text bên trái
- Ví dụ từ + nghĩa
- Nút 🔊 nghe TTS

---

### Tab 1.5 — Âm ngắt (Sokuon)

Giải thích っ/ッ, layout tương tự trường âm:

```
Âm ngắt っ (っ nhỏ)
──────────────────────────────────────────────────────

  っ đứng trước phụ âm → nhân đôi phụ âm tiếp theo

  Ví dụ:
  きって (kitte) — tem thư         [🔊]
  ざっし (zasshi) — tạp chí       [🔊]
  きっぷ (kippu) — vé             [🔊]
  いっぽん (ippon) — một cái      [🔊]

  [Thẻ luyện tập nhanh]
```

---

### Tab 1.6 — Luyện tập Hiragana

20 câu hỏi random từ tất cả chữ đã học (cơ bản + biến âm + âm ghép).

**Format câu hỏi:**

```
Câu 1/20
──────────────────────────────────────────────────
┌──────────────────────────────────────────────────┐
│                                                  │
│                   け                             │  ← chữ kana lớn, 72px
│                                                  │
│                                                  │
│       ╭─────╮    ╭─────╮    ╭─────╮             │
│       │ ke  │    │ hi  │    │ zu  │             │  ← 3 đáp án tròn
│       ╰─────╯    ╰─────╯    ╰─────╯             │
└──────────────────────────────────────────────────┘
```

- Hỏi: cho kana → chọn romaji đúng (hoặc ngược lại)
- 3 đáp án hình tròn: `width: 72px`, `height: 72px`, border-radius `50%`, border `1.5px solid`
- Đúng: border + background xanh `#1D9E75`; Sai: đỏ `#E24B4A`; highlight đáp án đúng sau khi chọn sai
- Auto-next sau 1.2s khi chọn
- Kết quả cuối: X/20 câu đúng, không có pass/fail (luyện tập tự do)

**Loại câu hỏi (random):**
```typescript
type QuizMode =
  | 'kana_to_romaji'   // cho chữ kana → chọn romaji
  | 'romaji_to_kana'   // cho romaji → chọn kana
```

---

## SIDEBAR MỤC 2 — KATAKANA

Cấu trúc giống hệt Hiragana, chỉ thay data:

```typescript
export const KATAKANA_BASIC: KanaItem[] = [
  { kana: 'ア', romaji: 'a'   }, { kana: 'イ', romaji: 'i'   },
  { kana: 'ウ', romaji: 'u'   }, { kana: 'エ', romaji: 'e'   }, { kana: 'オ', romaji: 'o'   },
  { kana: 'カ', romaji: 'ka'  }, { kana: 'キ', romaji: 'ki'  },
  { kana: 'ク', romaji: 'ku'  }, { kana: 'ケ', romaji: 'ke'  }, { kana: 'コ', romaji: 'ko'  },
  { kana: 'サ', romaji: 'sa'  }, { kana: 'シ', romaji: 'shi' },
  { kana: 'ス', romaji: 'su'  }, { kana: 'セ', romaji: 'se'  }, { kana: 'ソ', romaji: 'so'  },
  { kana: 'タ', romaji: 'ta'  }, { kana: 'チ', romaji: 'chi' },
  { kana: 'ツ', romaji: 'tsu' }, { kana: 'テ', romaji: 'te'  }, { kana: 'ト', romaji: 'to'  },
  { kana: 'ナ', romaji: 'na'  }, { kana: 'ニ', romaji: 'ni'  },
  { kana: 'ヌ', romaji: 'nu'  }, { kana: 'ネ', romaji: 'ne'  }, { kana: 'ノ', romaji: 'no'  },
  { kana: 'ハ', romaji: 'ha'  }, { kana: 'ヒ', romaji: 'hi'  },
  { kana: 'フ', romaji: 'fu'  }, { kana: 'ヘ', romaji: 'he'  }, { kana: 'ホ', romaji: 'ho'  },
  { kana: 'マ', romaji: 'ma'  }, { kana: 'ミ', romaji: 'mi'  },
  { kana: 'ム', romaji: 'mu'  }, { kana: 'メ', romaji: 'me'  }, { kana: 'モ', romaji: 'mo'  },
  { kana: 'ヤ', romaji: 'ya'  }, { kana: 'ユ', romaji: 'yu'  }, { kana: 'ヨ', romaji: 'yo'  },
  { kana: 'ラ', romaji: 'ra'  }, { kana: 'リ', romaji: 'ri'  },
  { kana: 'ル', romaji: 'ru'  }, { kana: 'レ', romaji: 're'  }, { kana: 'ロ', romaji: 'ro'  },
  { kana: 'ワ', romaji: 'wa'  }, { kana: 'ヲ', romaji: 'wo'  }, { kana: 'ン', romaji: 'n'   },
]

// Katakana có thêm tab đặc biệt: Âm ngoại lai
export const KATAKANA_FOREIGN: KanaItem[] = [
  { kana: 'ファ', romaji: 'fa'  }, { kana: 'フィ', romaji: 'fi'  },
  { kana: 'フェ', romaji: 'fe'  }, { kana: 'フォ', romaji: 'fo'  },
  { kana: 'ティ', romaji: 'ti'  }, { kana: 'ディ', romaji: 'di'  },
  { kana: 'トゥ', romaji: 'tu'  }, { kana: 'ドゥ', romaji: 'du'  },
  { kana: 'ウィ', romaji: 'wi'  }, { kana: 'ウェ', romaji: 'we'  }, { kana: 'ウォ', romaji: 'wo' },
  { kana: 'ヴァ', romaji: 'va'  }, { kana: 'ヴィ', romaji: 'vi'  },
  { kana: 'ヴ',   romaji: 'vu'  }, { kana: 'ヴェ', romaji: 've'  }, { kana: 'ヴォ', romaji: 'vo' },
]
```

**Tab bar Katakana:** thêm tab "Âm ngoại lai" thay cho "Trường âm"

**Trường âm Katakana:** dùng ー (gạch ngang dài), giải thích trong tab riêng.

---

## SIDEBAR MỤC 3 — SỐ ĐẾM

Không có tab bar phức tạp, hiển thị thành **2 section**:

### Section A — Bảng số đặc trưng (grid thẻ)

```
Grid 5 cột, mỗi thẻ:
┌────────────────┐
│      0         │  ← số Ả Rập, font-size 28px
│   ゼロ/れい    │  ← cách đọc Nhật, font-size 18px
│   zero/rei     │  ← romaji, font-size 13px
│   Không        │  ← nghĩa Việt, font-size 12px, color secondary
└────────────────┘
```

**Data số đếm đầy đủ:**
```typescript
export const NUMBERS: NumberItem[] = [
  // 0–10
  { num: 0,         kanji: 'ゼロ・れい',  romaji: 'zero/rei',    meaning: 'Không'       },
  { num: 1,         kanji: 'いち',        romaji: 'ichi',         meaning: 'Một'         },
  { num: 2,         kanji: 'に',          romaji: 'ni',           meaning: 'Hai'         },
  { num: 3,         kanji: 'さん',        romaji: 'san',          meaning: 'Ba'          },
  { num: 4,         kanji: 'し・よん',    romaji: 'shi/yon',      meaning: 'Bốn'         },
  { num: 5,         kanji: 'ご',          romaji: 'go',           meaning: 'Năm'         },
  { num: 6,         kanji: 'ろく',        romaji: 'roku',         meaning: 'Sáu'         },
  { num: 7,         kanji: 'しち・なな',  romaji: 'shichi/nana',  meaning: 'Bảy'         },
  { num: 8,         kanji: 'はち',        romaji: 'hachi',        meaning: 'Tám'         },
  { num: 9,         kanji: 'く・きゅう',  romaji: 'ku/kyuu',      meaning: 'Chín'        },
  { num: 10,        kanji: 'じゅう',      romaji: 'juu',          meaning: 'Mười'        },
  // 11–19 (chỉ một số đặc trưng, còn lại quy tắc)
  { num: 11,        kanji: 'じゅういち',  romaji: 'juuichi',      meaning: 'Mười một'    },
  { num: 12,        kanji: 'じゅうに',    romaji: 'juuni',        meaning: 'Mười hai'    },
  { num: 20,        kanji: 'にじゅう',    romaji: 'nijuu',        meaning: 'Hai mươi'    },
  { num: 21,        kanji: 'にじゅういち',romaji: 'nijuuichi',    meaning: 'Hai mươi mốt'},
  { num: 30,        kanji: 'さんじゅう',  romaji: 'sanjuu',       meaning: 'Ba mươi'     },
  { num: 40,        kanji: 'よんじゅう',  romaji: 'yonjuu',       meaning: 'Bốn mươi'   },
  { num: 50,        kanji: 'ごじゅう',    romaji: 'gojuu',        meaning: 'Năm mươi'    },
  { num: 60,        kanji: 'ろくじゅう',  romaji: 'rokujuu',      meaning: 'Sáu mươi'   },
  { num: 70,        kanji: 'ななじゅう',  romaji: 'nanajuu',      meaning: 'Bảy mươi'   },
  { num: 80,        kanji: 'はちじゅう',  romaji: 'hachijuu',     meaning: 'Tám mươi'   },
  { num: 90,        kanji: 'きゅうじゅう',romaji: 'kyuujuu',      meaning: 'Chín mươi'  },
  { num: 100,       kanji: 'ひゃく',      romaji: 'hyaku',        meaning: 'Một trăm'   },
  { num: 1000,      kanji: 'せん',        romaji: 'sen',          meaning: 'Một nghìn'  },
  { num: 10000,     kanji: 'いちまん',    romaji: 'ichiman',      meaning: 'Mười nghìn' },
  { num: 100000,    kanji: 'じゅうまん',  romaji: 'juuman',       meaning: '100 nghìn'  },
  { num: 1000000,   kanji: 'ひゃくまん',  romaji: 'hyakuman',     meaning: 'Một triệu'  },
]
```

**Thẻ số:** click → mở NumberDetailModal tương tự KanaDetailModal

### Section B — Quy tắc đếm (nằm bên dưới grid)

```
Quy tắc cơ bản:
  じゅう (10) + いち (1) = じゅういち (11)
  に (2) + じゅう (20) = にじゅう (20)
  ...
```
Card giải thích nhỏ, text + ví dụ, nút 🔊

---

## KANA DETAIL MODAL (bấm vào thẻ kana/số)

### Khi click vào thẻ kana → mở modal

```
Overlay tối 50% + modal trung tâm:

┌──────────────────────────────────────────────────────┐
│  [あ] [い] [う] [え] [お]          ×               │  ← tabs hàng chữ cùng nhóm, × đóng
├───────────────────────────────┬──────────────────────┤
│                               │                      │
│   [GIF/Video stroke order]    │  あ                  │  ← chữ to 80px, center
│                               │  ─────────────       │
│   Hướng dẫn cách viết        │  a                   │  ← romaji 24px
│   (Canvas vẽ nét theo thứ tự)│  ─────────────       │
│                               │  [🔊 Nghe phát âm]  │
│                               │  [↻ Phát lại]        │
│                               │                      │
│                               │  [✏️ Luyện tập]      │
│                               │                      │
└───────────────────────────────┴──────────────────────┘
```

**Chi tiết từng phần:**

**Tabs hàng (góc trên):**
- Hiển thị tất cả chữ trong cùng hàng: あ→ [あいうえお]
- Mỗi tab: button nhỏ `36x36px`, border-radius `8px`
- Active: background `#534AB7`, color trắng
- Inactive: background `var(--color-background-secondary)`

**Cột trái — Stroke order animation:**
```typescript
// Option 1: Dùng thư viện KanjiVG hoặc stroke-order-animator
// import StrokeOrderDiagram from 'kanji-stroke-order-viewer'

// Option 2: Dùng Canvas API vẽ từng nét
// Vẽ chữ lớn màu xám nhạt (nền), sau đó animate từng nét màu đen theo thứ tự

// Option 3 (đơn giản nhất): dùng iframe từ jisho.org hoặc
// embed SVG animation từ KanjiVG data

// RECOMMENDED: dùng thư viện 'react-stroke-order' hoặc tự implement Canvas
```

**Implementation Canvas đơn giản:**
```typescript
// strokePaths: mảng SVG path cho mỗi nét của chữ
// animate tuần tự: nét 1 → nét 2 → ... với setTimeout
// Số thứ tự nét: hiện số nhỏ ở điểm bắt đầu mỗi nét

function animateStrokes(canvas: HTMLCanvasElement, paths: string[]) {
  const ctx = canvas.getContext('2d')
  let step = 0
  const interval = setInterval(() => {
    // vẽ nét tiếp theo bằng màu đậm dần
    if (step >= paths.length) clearInterval(interval)
    step++
  }, 600)
}
```

**Cột phải — Thông tin chữ:**
- Chữ kana to `80px`, font-weight `400`
- Romaji `24px`, color secondary
- Nút 🔊 "Nghe phát âm": gọi `window.speechSynthesis.speak` với `lang='ja-JP'`
- Nút ↻ "Phát lại": chạy lại animation stroke order
- Nút ✏️ "Luyện tập": chuyển sang tab Luyện tập, pre-filter câu hỏi về chữ này

**Modal style:**
- `width: 640px`, `border-radius: var(--border-radius-lg)`, `overflow: hidden`
- Đóng bằng nút ×, click overlay, hoặc phím Escape
- Animation vào: fade + scale từ `0.95` → `1`

---

## NUMBER DETAIL MODAL (bấm vào thẻ số)

Tương tự KanaDetailModal nhưng đơn giản hơn, không có stroke order:

```
┌──────────────────────────────────────────────────────┐
│  Số 100                                         ×   │
├──────────────────────────────────────────────────────┤
│                                                      │
│        100                                           │
│        ひゃく                                         │
│        hyaku                                         │
│        Một trăm (Việt Nam)                          │
│                                                      │
│        [🔊 Nghe phát âm]                             │
│                                                      │
│  Ví dụ sử dụng:                                     │
│  ひゃくえん — 100 yên        [🔊]                    │
│  ひゃくにん — 100 người      [🔊]                    │
│                                                      │
│  Cách ghép số:                                      │
│  200 = にひゃく (ni + hyaku)                        │
│  300 = さんびゃく (san + byaku)  ← biến âm!        │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

## CẤU TRÚC FILE FRONTEND

```
/src/pages/learn/
  SoCapPage.tsx                    ← /learn/so-cap (layout đặc biệt)

/src/pages/learn/so-cap/
  SoCapSidebar.tsx                 ← sidebar: Hiragana / Katakana / Số đếm
  KanaContent.tsx                  ← wrapper tab bar + content cho Hiragana/Katakana
  NumberContent.tsx                ← trang số đếm
  tabs/
    KanaBasicTab.tsx               ← tab Bảng chữ cái (grid kana)
    KanaDakutenTab.tsx             ← tab Biến âm
    KanaYoonTab.tsx                ← tab Âm ghép
    KanaLongVowelTab.tsx           ← tab Trường âm
    KanaSokuonTab.tsx              ← tab Âm ngắt
    KanaPracticeTab.tsx            ← tab Luyện tập (quiz 20 câu)
    KataForeignTab.tsx             ← tab Âm ngoại lai (Katakana only)
  components/
    KanaCard.tsx                   ← thẻ kana (click → modal)
    NumberCard.tsx                 ← thẻ số (click → modal)
    KanaDetailModal.tsx            ← modal chi tiết + stroke order
    NumberDetailModal.tsx          ← modal chi tiết số
    StrokeOrderCanvas.tsx          ← canvas animation nét bút
    KanaPracticeQuiz.tsx           ← component quiz luyện tập

/src/data/
  hiragana.ts                      ← HIRAGANA_BASIC, DAKUTEN, YOON
  katakana.ts                      ← KATAKANA_BASIC, DAKUTEN, YOON, FOREIGN
  numbers.ts                       ← NUMBERS array
  strokeOrder/
    hiragana/                      ← SVG path data cho từng chữ (hoặc dùng thư viện)
    katakana/

/src/hooks/
  useKanaPractice.ts               ← random 20 câu, track đúng/sai
  useSpeech.ts                     ← TTS wrapper
  useStrokeAnimation.ts            ← Canvas stroke order animation
```

---

## NOTES QUAN TRỌNG

### 1. Stroke Order — Nguồn data
**Option A (đơn giản, recommend):** Dùng CDN của KanjiVG
```html
<!-- Embed SVG trực tiếp từ KanjiVG -->
<img src="https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/03042.svg" />
<!-- 03042 = unicode của あ -->
```
Unicode của các chữ hiragana: あ=3042, い=3044, う=3046, ...

**Option B:** Dùng npm package `kanji-stroke-order-viewer` hoặc `react-stroke-order`

**Option C:** Tự vẽ Canvas với path data từ KanjiVG JSON export (phức tạp nhất nhưng customizable nhất)

### 2. Quiz Luyện tập
- Không có điều kiện pass (không phải bài kiểm tra, chỉ là luyện tập tự do)
- Random từ toàn bộ chữ của tab hiện tại đang mở
- Có thể làm lại không giới hạn

### 3. TTS phát âm
```typescript
function speakJapanese(text: string) {
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = 'ja-JP'
  utter.rate = 0.8   // chậm hơn một chút để nghe rõ
  window.speechSynthesis.cancel()  // hủy nếu đang phát
  window.speechSynthesis.speak(utter)
}
```

### 4. Điểm xếp hạng cho Sơ cấp
- Hoàn thành tab Luyện tập của Hiragana ≥ 15/20: +30 điểm
- Hoàn thành tab Luyện tập của Katakana ≥ 15/20: +30 điểm
- Không cộng điểm cho xem bảng chữ cái (không có pass/fail)

### 5. Responsive
- Grid kana: 5 cột desktop → 4 cột tablet → 3 cột mobile
- Modal: full-screen trên mobile
- Sidebar collapse thành dropdown trên mobile