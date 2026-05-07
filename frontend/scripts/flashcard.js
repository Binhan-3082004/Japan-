/* ==========================================================================
   NIHONGO WEB — flashcard.js
   Logic toàn bộ chức năng Flashcard

   Chức năng:
   - Quản lý bộ thẻ học (deck): load từ mock data hoặc API
   - Flip card 3D (toggle class 'is-flipped')
   - Thuật toán SM-2: tính interval tiếp theo dựa trên rating
   - SM-2 rating: Again(0) / Hard(1) / Good(2) / Easy(3)
   - Tính toán và hiển thị thời gian ôn tiếp theo trên mỗi nút
   - Ghi nhận kết quả → POST /api/flashcard/review
   - Tracking thống kê phiên học (đúng, sai, skip)
   - Modal: Thống kê phiên + Info Spaced Repetition
   ========================================================================== */

'use strict';

/* --------------------------------------------------------------------------
   DỮ LIỆU MẪU — Mock flashcard deck
   Trong production: fetch từ GET /api/flashcard/due
   -------------------------------------------------------------------------- */

/** @typedef {{ id:number, word:string, reading:string, meaningVi:string, meaningEn:string, exampleJp:string, exampleVi:string, level:string, partOfSpeech:string, intervalDays:number, easeFactor:number, repetitions:number }} FlashCard */

/** @type {FlashCard[]} */
const MOCK_DECK = [
  {
    id: 1, word: '旅行', reading: 'りょこう',
    meaningVi: 'Du lịch, đi du lịch', meaningEn: 'Travel, trip, journey',
    exampleJp: '来月、旅行に行く予定です。',
    exampleVi: 'Tháng tới, tôi có kế hoạch đi du lịch.',
    level: 'N3', partOfSpeech: 'Danh từ',
    intervalDays: 1, easeFactor: 2.5, repetitions: 3,
  },
  {
    id: 2, word: '経験', reading: 'けいけん',
    meaningVi: 'Kinh nghiệm, trải nghiệm', meaningEn: 'Experience',
    exampleJp: '仕事の経験が必要です。',
    exampleVi: 'Cần có kinh nghiệm làm việc.',
    level: 'N3', partOfSpeech: 'Danh từ',
    intervalDays: 2, easeFactor: 2.3, repetitions: 2,
  },
  {
    id: 3, word: '連絡', reading: 'れんらく',
    meaningVi: 'Liên lạc, liên hệ', meaningEn: 'Contact, communication',
    exampleJp: '後で連絡します。',
    exampleVi: 'Sau này tôi sẽ liên lạc.',
    level: 'N3', partOfSpeech: 'Danh từ / Động từ',
    intervalDays: 1, easeFactor: 2.5, repetitions: 1,
  },
  {
    id: 4, word: '便利', reading: 'べんり',
    meaningVi: 'Tiện lợi, thuận tiện', meaningEn: 'Convenient, handy',
    exampleJp: 'スマートフォンはとても便利です。',
    exampleVi: 'Điện thoại thông minh rất tiện lợi.',
    level: 'N3', partOfSpeech: 'Tính từ な',
    intervalDays: 3, easeFactor: 2.7, repetitions: 4,
  },
  {
    id: 5, word: '文化', reading: 'ぶんか',
    meaningVi: 'Văn hóa', meaningEn: 'Culture',
    exampleJp: '日本の文化に興味があります。',
    exampleVi: 'Tôi quan tâm đến văn hóa Nhật Bản.',
    level: 'N3', partOfSpeech: 'Danh từ',
    intervalDays: 1, easeFactor: 2.5, repetitions: 0,
  },
];

/* --------------------------------------------------------------------------
   STATE — Trạng thái phiên học
   -------------------------------------------------------------------------- */

/** Trạng thái hiện tại của phiên flashcard */
const state = {
  /** @type {FlashCard[]} Danh sách thẻ trong phiên */
  deck: [],

  /** Index thẻ hiện tại */
  currentIndex: 0,

  /** Đã lật thẻ chưa */
  isFlipped: false,

  /** Map kết quả: { cardId → rating } */
  results: new Map(),

  /** Thống kê phiên */
  sessionStats: {
    again: 0,  // Quên
    hard:  0,  // Khó
    good:  0,  // Được
    easy:  0,  // Dễ
  },

  /** ID phiên (để gửi API) */
  sessionId: null,
};

/* --------------------------------------------------------------------------
   KHỞI TẠO
   -------------------------------------------------------------------------- */

/**
 * Khởi tạo phiên học flashcard
 * 1. Load deck từ API hoặc mock
 * 2. Render thẻ đầu tiên
 * 3. Cập nhật progress và counter
 */
function initFlashcard() {
  // Load deck (mock)
  state.deck = [...MOCK_DECK];
  state.currentIndex = 7; // Demo: đang ở thẻ thứ 8

  renderCurrentCard();
  updateProgress();
  updateIntervalLabels();
  hideRatingSection();

  // Keyboard shortcuts
  document.addEventListener('keydown', handleKeyboard);
}

/* --------------------------------------------------------------------------
   RENDER CARD
   -------------------------------------------------------------------------- */

/**
 * Render nội dung thẻ hiện tại lên DOM
 * Reset trạng thái flip về mặt trước
 */
function renderCurrentCard() {
  // Lấy thẻ hiện tại — nếu hết thì hiện session complete
  if (state.currentIndex >= state.deck.length) {
    showSessionComplete();
    return;
  }

  const card = state.deck[state.currentIndex];

  // Reset flip về mặt trước
  resetFlip();

  // Cập nhật nội dung mặt TRƯỚC
  setTextById('card-badge',    `${card.level} · ${card.partOfSpeech}`);
  setTextById('card-word',     card.word);
  setTextById('card-reading',  card.reading);

  // Cập nhật nội dung mặt SAU
  setTextById('card-word-back',    card.word);
  setTextById('card-reading-back', card.reading);
  setTextById('card-meaning-vi',   card.meaningVi);
  setTextById('card-meaning-en',   card.meaningEn);
  setTextById('card-ex-jp',        card.exampleJp);
  setTextById('card-ex-vi',        card.exampleVi);

  // Animation: slide in thẻ mới
  const scene = document.querySelector('.flashcard-scene');
  if (scene) {
    scene.classList.remove('animate-fadeInUp');
    void scene.offsetWidth; // reflow để restart animation
    scene.classList.add('animate-fadeInUp');
  }

  // Ẩn rating section cho đến khi lật thẻ
  hideRatingSection();

  // Cập nhật nút interval labels dựa trên progress của thẻ hiện tại
  updateIntervalLabels();
}

/* --------------------------------------------------------------------------
   FLIP CARD
   -------------------------------------------------------------------------- */

/**
 * Lật thẻ: mặt trước → mặt sau (hoặc ngược lại)
 * Gắn class 'is-flipped' để CSS rotateY(180deg) kích hoạt
 */
function flipCard() {
  const inner = document.getElementById('flashcard-inner');
  if (!inner) return;

  state.isFlipped = !state.isFlipped;

  if (state.isFlipped) {
    inner.classList.add('is-flipped');
    inner.setAttribute('aria-label', 'Đã xem đáp án — nhấn để lật lại');
    showRatingSection();
  } else {
    inner.classList.remove('is-flipped');
    inner.setAttribute('aria-label', 'Nhấn để xem đáp án');
    hideRatingSection();
  }
}

/**
 * Reset thẻ về mặt trước (không animation)
 */
function resetFlip() {
  const inner = document.getElementById('flashcard-inner');
  if (!inner) return;

  // Tạm tắt transition để reset tức thì
  inner.style.transition = 'none';
  inner.classList.remove('is-flipped');
  state.isFlipped = false;

  // Để tránh flash, khôi phục transition sau 1 frame
  requestAnimationFrame(() => {
    inner.style.transition = '';
  });
}

/* --------------------------------------------------------------------------
   SM-2 ALGORITHM
   -------------------------------------------------------------------------- */

/**
 * Tính interval tiếp theo theo thuật toán SM-2
 * @param {{ intervalDays:number, easeFactor:number, repetitions:number }} progress
 * @param {0|1|2|3} rating - 0=Again, 1=Hard, 2=Good, 3=Easy
 * @returns {{ intervalDays:number, easeFactor:number, repetitions:number }}
 */
function sm2Update(progress, rating) {
  const p = { ...progress };

  if (rating === 0) {
    // Again → reset về đầu
    p.repetitions  = 0;
    p.intervalDays = 1;
  } else {
    // Cập nhật ease factor (không thấp hơn 1.3)
    p.easeFactor = Math.max(
      1.3,
      p.easeFactor + 0.1 - (3 - rating) * 0.08
    );

    // Tính interval mới
    if (p.repetitions === 0) {
      p.intervalDays = 1;
    } else if (p.repetitions === 1) {
      p.intervalDays = 6;
    } else {
      p.intervalDays = Math.round(p.intervalDays * p.easeFactor);
    }

    p.repetitions++;
  }

  return p;
}

/**
 * Tính nhãn thời gian hiển thị dưới nút rating
 * @param {number} intervalDays
 * @returns {string} ví dụ "1 ngày", "6 phút", "< 1 phút"
 */
function formatInterval(intervalDays) {
  if (intervalDays < 1/24/60) return '< 1 phút';
  if (intervalDays <= 1/24)   return `${Math.round(intervalDays * 24 * 60)} phút`;
  if (intervalDays < 1)       return `${Math.round(intervalDays * 24)} giờ`;
  if (intervalDays === 1)     return '1 ngày';
  return `${intervalDays} ngày`;
}

/**
 * Cập nhật nhãn thời gian dưới các nút rating dựa trên thẻ hiện tại
 */
function updateIntervalLabels() {
  if (state.currentIndex >= state.deck.length) return;

  const card = state.deck[state.currentIndex];
  // Tính interval cho từng mức rating
  const ratings = [0, 1, 2, 3];
  const ids = ['interval-again', 'interval-hard', 'interval-good', 'interval-easy'];

  ratings.forEach((rating, i) => {
    const updated = sm2Update(card, rating);
    const label   = formatInterval(updated.intervalDays);
    setTextById(ids[i], label);
  });
}

/* --------------------------------------------------------------------------
   SUBMIT RATING
   -------------------------------------------------------------------------- */

/**
 * Xử lý khi người dùng bấm nút đánh giá SM-2
 * 1. Lưu kết quả vào state
 * 2. Gọi API ghi nhận (POST /api/flashcard/review)
 * 3. Chuyển sang thẻ tiếp theo
 * @param {0|1|2|3} rating
 */
async function submitRating(rating) {
  if (!state.isFlipped) {
    // Người dùng chưa lật thẻ — nhắc lật trước
    flipCard();
    return;
  }

  const card = state.deck[state.currentIndex];

  // Cập nhật thống kê phiên
  const ratingKeys = ['again', 'hard', 'good', 'easy'];
  state.sessionStats[ratingKeys[rating]]++;

  // Lưu kết quả
  state.results.set(card.id, rating);

  // Cập nhật progress của thẻ theo SM-2
  const updated = sm2Update(card, rating);
  state.deck[state.currentIndex] = { ...card, ...updated };

  // Gọi API (bất đồng bộ, không block UI)
  postReview(card.id, rating).catch(err =>
    console.warn('[Flashcard] Lỗi ghi review:', err)
  );

  // Visual feedback ngắn rồi chuyển thẻ tiếp
  await delay(250);
  nextCard();
}

/**
 * Gửi kết quả đánh giá thẻ lên server
 * @param {number} cardId
 * @param {number} rating
 */
async function postReview(cardId, rating) {
  const token = localStorage.getItem('access_token');
  // TODO: Bỏ comment khi backend sẵn sàng
  // await fetch('/api/flashcard/review', {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //     'Authorization': `Bearer ${token}`,
  //   },
  //   body: JSON.stringify({ itemId: cardId, itemType: 'vocabulary', rating }),
  // });
}

/* --------------------------------------------------------------------------
   NAVIGATION (Next / Prev)
   -------------------------------------------------------------------------- */

/** Chuyển sang thẻ tiếp theo */
function nextCard() {
  state.currentIndex++;
  renderCurrentCard();
  updateProgress();
}

/** Quay lại thẻ trước */
function prevCard() {
  if (state.currentIndex <= 0) {
    showToast('Đây là thẻ đầu tiên.', 'info');
    return;
  }
  state.currentIndex--;
  renderCurrentCard();
  updateProgress();
}

/* --------------------------------------------------------------------------
   PROGRESS
   -------------------------------------------------------------------------- */

/** Cập nhật progress bar và counter */
function updateProgress() {
  const total   = state.deck.length;
  const current = Math.min(state.currentIndex + 1, total);
  const percent = Math.round((state.currentIndex / total) * 100);

  // Counter text
  setTextById('fc-counter', `${current} / ${total}`);

  // Progress bar width
  const bar = document.getElementById('fc-progress-bar');
  if (bar) {
    bar.style.width = `${percent}%`;
    bar.setAttribute('aria-valuenow', percent);
  }
}

/* --------------------------------------------------------------------------
   SHOW/HIDE RATING SECTION
   -------------------------------------------------------------------------- */

function showRatingSection() {
  const section = document.getElementById('rating-section');
  if (!section) return;
  section.classList.remove('is-hidden');
  section.classList.add('is-visible');
}

function hideRatingSection() {
  const section = document.getElementById('rating-section');
  if (!section) return;
  section.classList.add('is-hidden');
  section.classList.remove('is-visible');
}

/* --------------------------------------------------------------------------
   SESSION COMPLETE
   -------------------------------------------------------------------------- */

/**
 * Hiển thị màn hình hoàn thành phiên học
 */
function showSessionComplete() {
  // Ẩn flashcard chính
  document.querySelector('.flashcard-scene')?.setAttribute('style', 'display:none');
  document.getElementById('rating-section')?.setAttribute('style', 'display:none');

  // Hiện banner complete
  const banner = document.getElementById('session-complete');
  if (banner) {
    banner.style.display = 'flex';

    const total = state.deck.length;
    const { again, hard, good, easy } = state.sessionStats;
    banner.querySelector('#session-complete-desc').textContent =
      `Bạn đã ôn tập ${total} thẻ: ${easy} dễ, ${good} được, ${hard} khó, ${again} quên.`;
  }
}

/** Bắt đầu lại phiên học từ đầu */
function restartSession() {
  state.currentIndex = 0;
  state.isFlipped    = false;
  state.results.clear();
  state.sessionStats = { again: 0, hard: 0, good: 0, easy: 0 };

  document.querySelector('.flashcard-scene')?.removeAttribute('style');
  document.getElementById('rating-section')?.removeAttribute('style');
  document.getElementById('session-complete').style.display = 'none';

  initFlashcard();
}

/* --------------------------------------------------------------------------
   MODAL HELPERS
   -------------------------------------------------------------------------- */

/** Mở modal theo id */
function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;

  // Nếu là modal thống kê → render data trước
  if (id === 'modal-session-stats') renderSessionStats();

  el.hidden = false;
  document.body.classList.add('modal-open');
  el.querySelector('.modal')?.focus();
}

/** Đóng modal theo id */
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.hidden = true;
  document.body.classList.remove('modal-open');
}

/** Đóng modal khi click overlay (nền tối) */
function closeModalOnOverlay(event, id) {
  if (event.target.classList.contains('overlay')) {
    closeModal(id);
  }
}

/**
 * Render nội dung thống kê phiên học vào modal
 */
function renderSessionStats() {
  const body = document.getElementById('session-stats-body');
  if (!body) return;

  const { again, hard, good, easy } = state.sessionStats;
  const total   = again + hard + good + easy;
  const accuracy = total > 0 ? Math.round(((good + easy) / total) * 100) : 0;
  const done    = state.currentIndex;
  const remain  = Math.max(0, state.deck.length - done);

  body.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px">
      <div style="text-align:center;padding:12px;background:var(--color-surface-2);border-radius:8px">
        <div style="font-size:1.75rem;font-weight:700;color:var(--color-primary)">${done}</div>
        <div style="font-size:12px;color:var(--color-text-secondary)">Đã ôn</div>
      </div>
      <div style="text-align:center;padding:12px;background:var(--color-surface-2);border-radius:8px">
        <div style="font-size:1.75rem;font-weight:700;color:var(--color-text-secondary)">${remain}</div>
        <div style="font-size:12px;color:var(--color-text-secondary)">Còn lại</div>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;font-size:13px">
      <div style="display:flex;justify-content:space-between">
        <span style="color:var(--color-danger)">Quên</span><strong>${again}</strong>
      </div>
      <div style="display:flex;justify-content:space-between">
        <span style="color:var(--color-warning)">Khó</span><strong>${hard}</strong>
      </div>
      <div style="display:flex;justify-content:space-between">
        <span style="color:var(--color-accent)">Được</span><strong>${good}</strong>
      </div>
      <div style="display:flex;justify-content:space-between">
        <span style="color:var(--color-purple)">Dễ</span><strong>${easy}</strong>
      </div>
      <hr style="border:none;border-top:1px solid var(--color-border);margin:4px 0"/>
      <div style="display:flex;justify-content:space-between;font-size:14px">
        <strong>Độ chính xác</strong>
        <strong style="color:var(--color-primary)">${accuracy}%</strong>
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   KEYBOARD SHORTCUTS
   -------------------------------------------------------------------------- */

/**
 * Xử lý phím tắt khi đang học flashcard
 * Space/Enter: lật thẻ
 * 1-4: đánh giá SM-2 (Again/Hard/Good/Easy)
 * ←/→: thẻ trước/tiếp
 */
function handleKeyboard(e) {
  // Không xử lý khi đang trong input
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

  switch (e.key) {
    case ' ':
    case 'Enter':
      e.preventDefault();
      flipCard();
      break;
    case '1': submitRating(0); break;  // Quên
    case '2': submitRating(1); break;  // Khó
    case '3': submitRating(2); break;  // Được
    case '4': submitRating(3); break;  // Dễ
    case 'ArrowLeft':  prevCard(); break;
    case 'ArrowRight':
      if (!state.isFlipped) flipCard();
      break;
  }
}

/* --------------------------------------------------------------------------
   UTILITIES
   -------------------------------------------------------------------------- */

/** Set nội dung text của element theo id */
function setTextById(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

/** Promise delay */
const delay = (ms) => new Promise(r => setTimeout(r, ms));

/**
 * Hiển thị toast notification
 * @param {string} message
 * @param {'success'|'error'|'info'} type
 */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <span class="toast__icon">${icons[type]}</span>
    <span class="toast__text">${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastSlideOut 0.3s ease-in forwards';
    toast.addEventListener('animationend', () => toast.remove());
  }, 3500);
}
