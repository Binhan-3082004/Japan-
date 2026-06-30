/**
 * Chấm điểm luyện đọc từ vựng dựa trên transcript Web Speech API.
 * Không dùng confidence làm chính (Chrome + ja-JP thường cho confidence rất thấp).
 */

const PUNCT_RE = /[\s　.,、。．・〜ー\-!！?？:：;；'"「」『』（）()\[\]{}]/g;

export function normalizeJapaneseSpeech(s: string): string {
  return s.normalize('NFKC').replace(PUNCT_RE, '').trim().toLowerCase();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const row = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = row[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + cost);
      prev = tmp;
    }
  }
  return row[n];
}

export function buildExpectedVariants(word: string, kanji?: string | null): string[] {
  const out = new Set<string>();
  const w = word?.trim();
  if (w) {
    out.add(normalizeJapaneseSpeech(w));
    const paren = w.match(/^(.+?)\s*[（(]([^）)]+)[）)]/);
    if (paren) {
      out.add(normalizeJapaneseSpeech(paren[1]));
      out.add(normalizeJapaneseSpeech(paren[2]));
    }
  }
  const k = kanji?.trim();
  if (k && k !== '—' && k !== '-') {
    out.add(normalizeJapaneseSpeech(k));
  }
  return [...out].filter(Boolean);
}

export type SpeechScoreResult = {
  matchRatio: number;
  stars: number;
  label: string;
};

function ratioToStars(ratio: number, _confidence: number): number {
  // Tỷ lệ khớp -> Số sao (0 đến 5)
  // 100% -> 5 sao, 80% -> 4 sao, 60% -> 3 sao, 40% -> 2 sao, 20% -> 1 sao, 0% -> 0 sao
  // Làm tròn đến 0.5 để hỗ trợ nửa sao
  return Math.round(ratio * 5 * 2) / 2;
}

function labelFromStars(stars: number): string {
  if (stars >= 5) return 'Rất tốt';
  if (stars >= 4) return 'Tốt';
  if (stars >= 3) return 'Khá';
  return 'Cần cải thiện';
}

/**
 * So khớp transcript với các biến thể đúng (hiragana/katakana/kanji đã chuẩn hóa).
 */
export function scoreJapanesePronunciation(
  transcript: string,
  word: string,
  kanji: string | undefined | null,
  confidence: number
): SpeechScoreResult {
  const t = normalizeJapaneseSpeech(transcript);
  const variants = buildExpectedVariants(word, kanji);
  if (!t || variants.length === 0) {
    return { matchRatio: 0, stars: 1, label: 'Cần cải thiện' };
  }

  let best = 0;
  for (const v of variants) {
    if (!v) continue;
    if (t === v) {
      best = 1;
      break;
    }

    const maxLen = Math.max(t.length, v.length, 1);
    let sim = 0;

    // Nếu người dùng nói đầy đủ câu nhưng có thêm từ dư thừa (noise), 
    // vẫn cho điểm cao nhưng bị trừ đi một chút dựa trên độ dài phần dư
    if (t.includes(v)) {
      const extraChars = t.length - v.length;
      const penalty = (extraChars / maxLen) * 0.5; // phạt tối đa 50%
      sim = Math.max(0.6, 1 - penalty);
    } else {
      const dist = levenshtein(t, v);
      sim = 1 - dist / maxLen;
    }

    // Xử lý nới lỏng chấm điểm do khác biệt Kanji/Hiragana trong tiếng Nhật
    const tHasKanji = /[\u4e00-\u9faf]/.test(t);
    const vHasKanji = /[\u4e00-\u9faf]/.test(v);
    const hasWritingMismatch = (tHasKanji !== vHasKanji) && maxLen >= 5;

    if (hasWritingMismatch && sim > 0.35) {
      // Bù đắp đáng kể (nhân 1.4) nếu có sự sai lệch cách viết (Kanji vs Kana)
      sim = Math.min(1.0, sim * 1.4);
    } else if (maxLen >= 8 && sim > 0.45) {
      // Bù đắp nhẹ (nhân 1.15) cho câu dài bị nhiễu
      sim = Math.min(1.0, sim * 1.15);
    }

    // Nếu độ tương đồng quá thấp (dưới 40%), coi như không khớp (0%) để tránh gây hiểu lầm
    const adjustedSim = sim < 0.4 ? 0 : sim;
    best = Math.max(best, adjustedSim);
  }

  const stars = ratioToStars(best, confidence);
  return { matchRatio: best, stars, label: labelFromStars(stars) };
}
