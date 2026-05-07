/* ==========================================================================
   NIHONGO WEB — quiz.js
   Logic cho trang Quiz (Danh sách + Làm bài quiz)

   Chức năng:
   - Render danh sách quiz theo filter category + level
   - Logic làm bài quiz: chọn đáp án, tính điểm
   - Hiển thị kết quả và giải thích sau khi nộp
   ========================================================================== */

'use strict';

/* --------------------------------------------------------------------------
   DỮ LIỆU MẪU — Quiz Sets
   -------------------------------------------------------------------------- */

/** @type {Array} */
const QUIZ_SETS = [
  {
    id: 1, title: 'Từ vựng N3 — Bài 1: Danh từ thông dụng',
    description: 'Ôn tập 20 danh từ N3 hay gặp trong kỳ thi JLPT',
    category: 'vocabulary', level: 'N3', questionCount: 20,
    bestScore: 85, lastAttempt: '2 ngày trước',
  },
  {
    id: 2, title: 'Ngữ pháp N3 — Mệnh đề điều kiện',
    description: '～たら、～ば、～と、～なら — 8 mẫu ngữ pháp điều kiện',
    category: 'grammar', level: 'N3', questionCount: 20,
    bestScore: null, lastAttempt: null,
  },
  {
    id: 3, title: 'Kanji N4 — Số đếm và thời gian',
    description: 'Kanji liên quan đến số, thời gian, ngày tháng',
    category: 'kanji', level: 'N4', questionCount: 15,
    bestScore: 93, lastAttempt: '1 tuần trước',
  },
  {
    id: 4, title: 'Từ vựng N3 — Bài 2: Động từ đặc biệt',
    description: '動詞 — Các động từ khó hay xuất hiện trong N3',
    category: 'vocabulary', level: 'N3', questionCount: 25,
    bestScore: 72, lastAttempt: '3 ngày trước',
  },
  {
    id: 5, title: 'Ngữ pháp N4 — Thể て và ý nghĩa',
    description: 'Các cấu trúc dùng て-form: ～ている、～てから、～ても',
    category: 'grammar', level: 'N4', questionCount: 18,
    bestScore: null, lastAttempt: null,
  },
  {
    id: 6, title: 'Từ vựng N5 — Cơ bản',
    description: '100 từ vựng cơ bản nhất N5 bạn phải biết',
    category: 'vocabulary', level: 'N5', questionCount: 30,
    bestScore: 100, lastAttempt: '1 tháng trước',
  },
  {
    id: 7, title: 'Đọc hiểu N3 — Đoạn văn ngắn',
    description: 'Luyện đọc hiểu với các đoạn văn 200–400 chữ',
    category: 'reading', level: 'N3', questionCount: 10,
    bestScore: 60, lastAttempt: '5 ngày trước',
  },
  {
    id: 8, title: 'Kanji N3 — Bộ thủ phổ biến',
    description: 'Học Kanji N3 qua bộ thủ: 水、火、木、金、土...',
    category: 'kanji', level: 'N3', questionCount: 20,
    bestScore: null, lastAttempt: null,
  },
];

/* --------------------------------------------------------------------------
   INIT QUIZ LIST
   -------------------------------------------------------------------------- */

/**
 * Khởi tạo trang danh sách quiz
 * Render tất cả quiz set mặc định theo N3
 */
function initQuizList() {
  window.currentCategory = 'all';
  window.currentLevel    = 'N3';
  renderQuizGrid('all', 'N3');
}

/**
 * Render grid quiz cards theo filter
 * @param {string} category - 'all' | 'vocabulary' | 'grammar' | 'kanji' | 'reading'
 * @param {string} level    - 'N5' | 'N4' | 'N3' | 'N2' | 'N1'
 */
function renderQuizGrid(category, level) {
  window.currentCategory = category;
  window.currentLevel    = level;

  const grid = document.getElementById('quiz-grid');
  if (!grid) return;

  // Lọc danh sách
  const filtered = QUIZ_SETS.filter(q => {
    const matchCat   = category === 'all' || q.category === category;
    const matchLevel = q.level === level;
    return matchCat && matchLevel;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-state__icon">📭</div>
        <div class="empty-state__title">Không có quiz nào</div>
        <div class="empty-state__desc">Thử chọn cấp độ hoặc chủ đề khác</div>
      </div>
    `;
    return;
  }

  // Màu icon theo category
  const catColors = {
    vocabulary: { icon: '📝', color: 'primary'  },
    grammar:    { icon: '📐', color: 'accent'   },
    kanji:      { icon: '漢', color: 'purple'   },
    reading:    { icon: '📖', color: 'warning'  },
  };

  const html = filtered.map((quiz, i) => {
    const cat   = catColors[quiz.category] || { icon: '📝', color: 'primary' };
    const hasAttempt = quiz.bestScore !== null;

    return `
      <article
        class="quiz-card animate-fadeInUp"
        style="animation-delay:${i * 60}ms"
        role="listitem"
        onclick="startQuiz(${quiz.id})"
        aria-label="${quiz.title}"
        tabindex="0"
        onkeydown="if(event.key==='Enter')startQuiz(${quiz.id})"
      >
        <!-- Header: icon + level badge -->
        <div class="quiz-card__header">
          <div style="display:flex;align-items:center;gap:10px">
            <div style="
              width:40px;height:40px;border-radius:10px;
              background:var(--color-${cat.color}-50,var(--color-primary-50));
              display:flex;align-items:center;justify-content:center;
              font-size:1.25rem;flex-shrink:0
            ">${cat.icon}</div>
            <div>
              <div style="font-size:11px;color:var(--color-text-tertiary);text-transform:uppercase;letter-spacing:.05em">${quiz.category}</div>
              <span class="badge badge-${cat.color}">${quiz.level}</span>
            </div>
          </div>
        </div>

        <!-- Tiêu đề + mô tả -->
        <div class="quiz-card__title">${quiz.title}</div>
        <div class="quiz-card__desc">${quiz.description}</div>

        <!-- Footer: số câu + điểm -->
        <div class="quiz-card__footer">
          <div class="quiz-card__meta">
            <span>📋 ${quiz.questionCount} câu</span>
          </div>

          ${hasAttempt
            ? `<div class="quiz-score">
                Điểm tốt nhất: <strong>${quiz.bestScore}%</strong>
                <div style="font-size:10px;color:var(--color-text-tertiary)">${quiz.lastAttempt}</div>
               </div>`
            : `<span class="no-attempt">Chưa làm</span>`
          }

          <button
            class="btn btn-primary btn-sm"
            onclick="event.stopPropagation();startQuiz(${quiz.id})"
            aria-label="Làm bài ${quiz.title}"
          >
            ${hasAttempt ? 'Làm lại' : 'Làm bài'}
          </button>
        </div>
      </article>
    `;
  }).join('');

  grid.innerHTML = html;
}

/**
 * Bắt đầu làm quiz
 * @param {number} quizId
 */
function startQuiz(quizId) {
  // Lưu quizId vào sessionStorage để quiz-play.html biết cần load quiz nào
  sessionStorage.setItem('current_quiz_id', quizId);
  window.location.href = 'quiz-play.html';
}

/* --------------------------------------------------------------------------
   QUIZ PLAY LOGIC (quiz-play.html)
   -------------------------------------------------------------------------- */

/** Trạng thái làm bài quiz */
const quizPlayState = {
  questions: [],
  currentIndex: 0,
  answers: {},       // { questionIndex → selectedOption }
  isSubmitted: false,
  startTime: null,
};

/**
 * Khởi tạo trang làm bài quiz
 * Gọi trong quiz-play.html: DOMContentLoaded → initQuizPlay()
 */
function initQuizPlay() {
  // Load quiz từ sessionStorage
  const quizId = parseInt(sessionStorage.getItem('current_quiz_id') || '1');
  const quizSet = QUIZ_SETS.find(q => q.id === quizId) || QUIZ_SETS[0];

  // Mock: tạo câu hỏi cho bài quiz
  quizPlayState.questions = generateMockQuestions(quizSet.questionCount, quizSet.category, quizSet.level);
  quizPlayState.startTime = Date.now();

  // Cập nhật tiêu đề
  const titleEl = document.getElementById('quiz-title');
  if (titleEl) titleEl.textContent = quizSet.title;

  const totalEl = document.getElementById('quiz-total');
  if (totalEl) totalEl.textContent = quizPlayState.questions.length;

  renderQuizQuestion(0);
}

/**
 * Tạo câu hỏi mock cho quiz
 * @param {number} count
 * @param {string} category
 * @param {string} level
 * @returns {Question[]}
 */
function generateMockQuestions(count, category, level) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    content: `（${i + 1}）＿＿＿＿に入る最も適切な言葉を選んでください。`,
    context:  `この問題は${category}のテストです。問題の内容は (　　) です。`,
    translation: `Đây là câu ${i + 1} — chọn từ phù hợp nhất điền vào chỗ trống.`,
    options: { 1: '選択肢A', 2: '選択肢B', 3: '選択肢C', 4: '選択肢D' },
    correct: (i % 4) + 1,
    explanation: `Đáp án đúng là ${['A','B','C','D'][i % 4]} vì đây là câu hỏi về ${category}.`,
    category,
  }));
}

/**
 * Render câu hỏi quiz theo index
 * @param {number} index - 0-indexed
 */
function renderQuizQuestion(index) {
  quizPlayState.currentIndex = index;
  const q = quizPlayState.questions[index];
  if (!q) return;

  // Cập nhật counter
  setTextById('quiz-current', index + 1);
  setTextById('quiz-category', q.category);

  // Nội dung
  setTextById('quiz-question-text',    q.content);
  setTextById('quiz-question-context', q.context || '');
  setTextById('quiz-translation',      q.translation || '');

  // Đáp án đã chọn
  const selectedAnswer = quizPlayState.answers[index] || null;

  for (let i = 1; i <= 4; i++) {
    const btn = document.getElementById(`quiz-option-${i}`);
    if (!btn) continue;

    const span = btn.querySelector('.opt-text');
    if (span) span.textContent = q.options[i];

    // Reset state
    btn.classList.remove('is-selected', 'is-correct', 'is-wrong');
    btn.disabled = quizPlayState.isSubmitted;

    if (quizPlayState.isSubmitted) {
      // Sau khi nộp: tô màu đúng/sai
      if (i === q.correct) btn.classList.add('is-correct');
      else if (i === selectedAnswer && selectedAnswer !== q.correct) btn.classList.add('is-wrong');
    } else if (selectedAnswer === i) {
      btn.classList.add('is-selected');
    }
  }

  // Cập nhật progress
  const percent = Math.round((index / quizPlayState.questions.length) * 100);
  const bar = document.getElementById('quiz-progress-bar');
  if (bar) bar.style.width = `${percent}%`;

  // Cập nhật nút prev/next
  const btnPrev = document.getElementById('quiz-btn-prev');
  const btnNext = document.getElementById('quiz-btn-next');
  if (btnPrev) btnPrev.disabled = index === 0;
  if (btnNext) {
    const isLast = index === quizPlayState.questions.length - 1;
    btnNext.textContent = isLast ? 'Nộp bài' : 'Tiếp →';
    btnNext.onclick     = isLast ? submitQuiz : () => renderQuizQuestion(index + 1);
  }
}

/**
 * Chọn đáp án trong quiz play
 * @param {number} optionNum - 1-4
 * @param {HTMLElement} btn
 */
function selectQuizAnswer(optionNum, btn) {
  if (quizPlayState.isSubmitted) return;

  const index = quizPlayState.currentIndex;

  // Bỏ chọn tất cả
  for (let i = 1; i <= 4; i++) {
    const b = document.getElementById(`quiz-option-${i}`);
    if (b) { b.classList.remove('is-selected'); b.setAttribute('aria-checked', 'false'); }
  }

  // Chọn đáp án mới
  if (btn) { btn.classList.add('is-selected'); btn.setAttribute('aria-checked', 'true'); }
  quizPlayState.answers[index] = optionNum;
}

/**
 * Nộp bài quiz và hiện kết quả
 */
function submitQuiz() {
  quizPlayState.isSubmitted = true;

  const questions = quizPlayState.questions;
  let correct = 0;

  questions.forEach((q, i) => {
    if (quizPlayState.answers[i] === q.correct) correct++;
  });

  const total     = questions.length;
  const score     = Math.round((correct / total) * 100);
  const timeTaken = Math.round((Date.now() - quizPlayState.startTime) / 1000);
  const mins      = Math.floor(timeTaken / 60);
  const secs      = timeTaken % 60;

  // Refresh UI để show đúng/sai
  renderQuizQuestion(quizPlayState.currentIndex);

  // Hiện kết quả
  const resultEl = document.getElementById('quiz-result-banner');
  if (resultEl) {
    resultEl.hidden = false;
    resultEl.innerHTML = `
      <div style="text-align:center;padding:24px;background:var(--color-surface);border:1px solid var(--color-border);border-radius:12px;margin-top:16px">
        <div style="font-size:2.5rem;font-weight:800;color:${score >= 70 ? 'var(--color-accent)' : 'var(--color-warning)'}">
          ${score}%
        </div>
        <div style="font-size:14px;color:var(--color-text-secondary);margin:4px 0">
          Đúng ${correct}/${total} câu · ${mins}m${secs}s
        </div>
        <div style="display:flex;gap:12px;justify-content:center;margin-top:16px">
          <a href="quiz.html" class="btn btn-secondary btn-sm">← Danh sách Quiz</a>
          <button class="btn btn-primary btn-sm" onclick="location.reload()">Làm lại</button>
        </div>
      </div>
    `;
  }
}

/* --------------------------------------------------------------------------
   SHARED UTILITIES
   -------------------------------------------------------------------------- */

function setTextById(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `<span class="toast__icon">${icons[type]}</span><span class="toast__text">${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastSlideOut 0.3s ease-in forwards';
    toast.addEventListener('animationend', () => toast.remove());
  }, 3500);
}
