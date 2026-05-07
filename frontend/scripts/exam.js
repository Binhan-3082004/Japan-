/* ==========================================================================
   NIHONGO WEB — exam.js
   Logic toàn bộ chức năng Thi Thử JLPT

   Chức năng:
   - Đồng hồ đếm ngược (lưu localStorage, đổi màu đỏ khi < 5 phút)
   - Quản lý bài thi: load câu hỏi, điều hướng prev/next
   - Chọn đáp án: toggle .is-selected, ghi vào state.answers
   - Navigation panel: render 35 ô, tô màu theo trạng thái
   - Flag (đánh dấu) câu hỏi để xem lại
   - Auto-save đáp án mỗi 30 giây (PUT /api/submissions/{id}/save)
   - Debounce lưu khi chọn đáp án
   - Xác nhận nộp bài + hiển thị kết quả
   - Tự động nộp khi hết giờ
   ========================================================================== */

'use strict';

/* --------------------------------------------------------------------------
   DỮ LIỆU MẪU — Mock exam data
   Trong production: fetch từ GET /api/exams/{id}
   -------------------------------------------------------------------------- */

/** @typedef {{ id:number, content:string, context?:string, translation?:string, options:{1:string,2:string,3:string,4:string}, correct:number, category:string }} Question */

/** @type {Question[]} */
const MOCK_QUESTIONS = Array.from({ length: 35 }, (_, i) => ({
  id: i + 1,
  content: `つぎの文の（　　）に入れるのに最もよいものを、1・2・3・4から一つえらんでください。`,
  context: [
    '毎朝、駅まで（　　）で通勤しています。雨の日でも便利です。',
    '昨日、友達と（　　）でご飯を食べました。',
    '先生は（　　）を使って説明してくれました。',
    'この店は（　　）が安くて、おいしいです。',
    '旅行の（　　）をインターネットで調べました。',
  ][i % 5],
  translation: [
    'Mỗi sáng tôi đi làm đến ga bằng ______. Ngay cả ngày mưa cũng tiện lợi.',
    'Hôm qua tôi ăn cơm với bạn tại ______.',
    'Thầy giáo đã giải thích bằng cách dùng ______.',
    'Quán này ______ rẻ mà ngon.',
    'Tôi đã tra cứu ______ chuyến đi trên Internet.',
  ][i % 5],
  options: {
    1: ['じてんしゃ（自転車）', 'レストラン（restaurant）', 'ボード（board）', '料理（りょうり）', '情報（じょうほう）'][i % 5],
    2: ['でんしゃ（電車）', 'こうえん（公園）', 'きょうかしょ（教科書）', 'サービス（service）', '計画（けいかく）'][i % 5],
    3: ['ひこうき（飛行機）', 'えいがかん（映画館）', 'えんぴつ（鉛筆）', 'ふんいき（雰囲気）', '時間（じかん）'][i % 5],
    4: ['ふね（船）', 'びょういん（病院）', 'コンピューター（computer）', 'そざい（素材）', '方法（ほうほう）'][i % 5],
  },
  correct: (i % 4) + 1,
  category: ['Từ vựng', 'Ngữ pháp', 'Từ vựng', 'Kanji', 'Đọc hiểu'][i % 5],
}));

/* --------------------------------------------------------------------------
   EXAM CONFIG
   -------------------------------------------------------------------------- */

const EXAM_CONFIG = {
  title:           'Thi thử JLPT N3 — 2023',
  sectionName:     'Phần 1: Ngôn ngữ kiến thức (Từ vựng)',
  totalQuestions:  35,
  durationSeconds: 27 * 60 + 35,   // 27:35 demo (thực tế 110 phút = 6600s)
  warningSeconds:  5 * 60,          // Cảnh báo đỏ khi còn < 5 phút
  autoSaveInterval: 30 * 1000,      // Auto-save mỗi 30s
  submissionId:    'demo-submission-001',
  LOCALSTORAGE_TIMER_KEY: 'exam_timer_remaining',
  LOCALSTORAGE_ANSWERS_KEY: 'exam_answers',
};

/* --------------------------------------------------------------------------
   STATE
   -------------------------------------------------------------------------- */

const examState = {
  /** Câu hỏi hiện tại (1-indexed) */
  currentQuestion: 12,

  /** Đáp án đã chọn: { questionId → selectedOption } */
  answers: {},

  /** Câu đã đánh dấu: Set<questionId> */
  flagged: new Set(),

  /** Thời gian còn lại (giây) */
  timeRemaining: EXAM_CONFIG.durationSeconds,

  /** ID interval của đồng hồ */
  timerIntervalId: null,

  /** ID timeout của debounce auto-save */
  saveDebounceId: null,

  /** ID interval của auto-save */
  autoSaveIntervalId: null,

  /** Đã nộp bài chưa */
  isSubmitted: false,
};

/* --------------------------------------------------------------------------
   INIT
   -------------------------------------------------------------------------- */

/**
 * Khởi tạo toàn bộ giao diện thi thử
 * 1. Khôi phục timer từ localStorage (nếu reload)
 * 2. Khôi phục đáp án từ localStorage
 * 3. Render câu hỏi hiện tại
 * 4. Render navigation panel
 * 5. Bắt đầu đồng hồ đếm ngược
 * 6. Bắt đầu auto-save
 */
function initExam() {
  // Khôi phục timer từ localStorage
  const savedTime = localStorage.getItem(EXAM_CONFIG.LOCALSTORAGE_TIMER_KEY);
  if (savedTime && parseInt(savedTime) > 0) {
    examState.timeRemaining = parseInt(savedTime);
  }

  // Khôi phục đáp án từ localStorage
  const savedAnswers = localStorage.getItem(EXAM_CONFIG.LOCALSTORAGE_ANSWERS_KEY);
  if (savedAnswers) {
    try {
      examState.answers = JSON.parse(savedAnswers);
    } catch {
      examState.answers = {};
    }
  }

  // Demo: câu 12 đang làm, câu 2 đã đánh dấu
  examState.flagged.add(9);  // câu 9 đã đánh dấu

  // Pre-fill một số đáp án demo
  for (let i = 1; i <= 11; i++) {
    examState.answers[i] = (i % 4) + 1;
  }
  examState.answers[12] = 2; // câu hiện tại đang chọn đáp án 2

  // Render
  renderQuestion(examState.currentQuestion);
  renderNavGrid();
  updateHeaderPosition();

  // Bắt đầu đồng hồ
  startTimer();

  // Bắt đầu auto-save
  startAutoSave();
}

/* --------------------------------------------------------------------------
   TIMER — Đồng hồ đếm ngược
   -------------------------------------------------------------------------- */

/** Bắt đầu đồng hồ đếm ngược */
function startTimer() {
  updateTimerDisplay();

  examState.timerIntervalId = setInterval(() => {
    examState.timeRemaining--;

    // Lưu vào localStorage mỗi giây (backup khi reload)
    localStorage.setItem(EXAM_CONFIG.LOCALSTORAGE_TIMER_KEY, examState.timeRemaining);

    updateTimerDisplay();

    // Hết giờ → tự động nộp bài
    if (examState.timeRemaining <= 0) {
      clearInterval(examState.timerIntervalId);
      showToast('⏱ Hết giờ! Đang tự động nộp bài...', 'error');
      setTimeout(submitExam, 1500);
    }
  }, 1000);
}

/**
 * Cập nhật display đồng hồ
 * Format: MM:SS
 * Đổi màu đỏ khi còn < warningSeconds
 */
function updateTimerDisplay() {
  const secs    = examState.timeRemaining;
  const minutes = Math.floor(Math.max(0, secs) / 60);
  const seconds = Math.max(0, secs) % 60;
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const timerEl  = document.getElementById('timer-display');
  const timerWrap = document.getElementById('exam-timer');

  if (timerEl)   timerEl.textContent = display;

  // Thêm class cảnh báo khi gần hết giờ
  if (timerWrap) {
    if (secs <= EXAM_CONFIG.warningSeconds) {
      timerWrap.classList.add('is-critical');
    } else {
      timerWrap.classList.remove('is-critical');
    }
  }
}

/* --------------------------------------------------------------------------
   RENDER QUESTION
   -------------------------------------------------------------------------- */

/**
 * Render câu hỏi số `questionNum` lên giao diện
 * @param {number} questionNum - 1-indexed
 */
function renderQuestion(questionNum) {
  const q = MOCK_QUESTIONS[questionNum - 1];
  if (!q) return;

  // Cập nhật header
  setTextById('q-num-display', questionNum);
  setTextById('q-category', q.category);

  // Badge màu theo loại câu
  const badge = document.getElementById('q-category');
  if (badge) {
    const colors = {
      'Từ vựng': 'primary',
      'Ngữ pháp': 'accent',
      'Kanji':   'purple',
      'Đọc hiểu':'warning',
    };
    badge.style.cssText = `--badge-color: var(--color-${colors[q.category] || 'primary'})`;
  }

  // Nội dung câu hỏi
  setTextById('question-text',        q.content);
  setTextById('question-context',     q.context || '');
  setTextById('question-translation', q.translation || '');

  // Render đáp án
  const selectedAnswer = examState.answers[questionNum] || null;

  for (let i = 1; i <= 4; i++) {
    const btn = document.getElementById(`option-${i}`);
    if (!btn) continue;

    btn.querySelector('span:last-child').textContent = q.options[i];

    // Toggle selected state
    if (selectedAnswer === i) {
      btn.classList.add('is-selected');
      btn.setAttribute('aria-checked', 'true');
    } else {
      btn.classList.remove('is-selected');
      btn.setAttribute('aria-checked', 'false');
    }
  }

  // Cập nhật nút đánh dấu
  updateFlagButton();

  // Animation transition
  const card = document.getElementById('question-card');
  if (card) {
    card.classList.remove('animate-fadeInUp');
    void card.offsetWidth; // reflow
    card.classList.add('animate-fadeInUp');
  }
}

/* --------------------------------------------------------------------------
   ANSWER SELECTION
   -------------------------------------------------------------------------- */

/**
 * Xử lý khi người dùng chọn đáp án
 * @param {number} optionNum - 1-4
 * @param {HTMLElement} clickedBtn
 */
function selectAnswer(optionNum, clickedBtn) {
  const qNum = examState.currentQuestion;

  // Bỏ chọn tất cả các option
  for (let i = 1; i <= 4; i++) {
    const btn = document.getElementById(`option-${i}`);
    if (btn) {
      btn.classList.remove('is-selected');
      btn.setAttribute('aria-checked', 'false');
    }
  }

  // Chọn đáp án mới
  if (clickedBtn) {
    clickedBtn.classList.add('is-selected');
    clickedBtn.setAttribute('aria-checked', 'true');
  }

  // Lưu vào state
  examState.answers[qNum] = optionNum;

  // Lưu vào localStorage (debounce 500ms)
  scheduleSave();

  // Cập nhật navigation panel
  renderNavGrid();
}

/**
 * Chọn đáp án bằng phím số (keyboard shortcut)
 * @param {number} num - 1-4
 */
function selectAnswerByNum(num) {
  const btn = document.getElementById(`option-${num}`);
  if (btn) selectAnswer(num, btn);
}

/* --------------------------------------------------------------------------
   NAVIGATION
   -------------------------------------------------------------------------- */

/** Đến câu tiếp theo */
function nextQuestion() {
  const next = examState.currentQuestion + 1;
  if (next > MOCK_QUESTIONS.length) {
    showToast('Đây là câu cuối cùng.', 'info');
    return;
  }
  goToQuestion(next);
}

/** Về câu trước */
function prevQuestion() {
  const prev = examState.currentQuestion - 1;
  if (prev < 1) {
    showToast('Đây là câu đầu tiên.', 'info');
    return;
  }
  goToQuestion(prev);
}

/**
 * Nhảy đến câu hỏi cụ thể
 * @param {number} questionNum - 1-indexed
 */
function goToQuestion(questionNum) {
  examState.currentQuestion = questionNum;
  renderQuestion(questionNum);
  updateHeaderPosition();
  renderNavGrid(); // cập nhật highlight current
}

/** Cập nhật số câu hiện tại trên header */
function updateHeaderPosition() {
  setTextById('current-q-num', examState.currentQuestion);
  setTextById('total-q-num',   EXAM_CONFIG.totalQuestions);
}

/* --------------------------------------------------------------------------
   FLAG (ĐÁNH DẤU)
   -------------------------------------------------------------------------- */

/** Toggle flag câu hiện tại */
function toggleFlag() {
  const qNum = examState.currentQuestion;

  if (examState.flagged.has(qNum)) {
    examState.flagged.delete(qNum);
    showToast(`Đã bỏ đánh dấu câu ${qNum}.`, 'info');
  } else {
    examState.flagged.add(qNum);
    showToast(`Đã đánh dấu câu ${qNum} để xem lại.`, 'info');
  }

  updateFlagButton();
  renderNavGrid();
}

/** Cập nhật trạng thái nút đánh dấu */
function updateFlagButton() {
  const btn = document.getElementById('btn-flag');
  if (!btn) return;

  const isFlagged = examState.flagged.has(examState.currentQuestion);
  btn.textContent = isFlagged ? '🚩 Bỏ đánh dấu' : '🚩 Đánh dấu xem lại';
  btn.classList.toggle('btn-warning', isFlagged);
}

/* --------------------------------------------------------------------------
   NAVIGATION PANEL — Render 35 ô câu hỏi
   -------------------------------------------------------------------------- */

/**
 * Render grid ô câu hỏi trong panel điều hướng bên phải
 * Màu theo trạng thái: answered / current / flagged / unanswered
 */
function renderNavGrid() {
  const grid = document.getElementById('nav-grid-1');
  if (!grid) return;

  const cells = MOCK_QUESTIONS.map((q, i) => {
    const num       = i + 1;
    const isCurrent  = num === examState.currentQuestion;
    const isAnswered = num in examState.answers;
    const isFlagged  = examState.flagged.has(num);

    // Xác định class trạng thái (ưu tiên: current > flagged > answered)
    let statusClass = '';
    if (isCurrent)       statusClass = 'is-current';
    else if (isFlagged)  statusClass = 'is-flagged';
    else if (isAnswered) statusClass = 'is-answered';

    return `
      <div
        class="question-cell ${statusClass}"
        role="listitem"
        aria-label="Câu ${num}: ${isCurrent ? 'đang làm' : isAnswered ? 'đã trả lời' : isFlagged ? 'đã đánh dấu' : 'chưa làm'}"
        tabindex="0"
        onclick="goToQuestion(${num})"
        onkeydown="if(event.key==='Enter')goToQuestion(${num})"
      >${num}</div>
    `;
  }).join('');

  grid.innerHTML = cells;

  // Update autosave text
  const now = new Date();
  setTextById('autosave-text', `Đã lưu lúc ${now.getHours()}:${String(now.getMinutes()).padStart(2,'0')}`);
}

/* --------------------------------------------------------------------------
   AUTO-SAVE
   -------------------------------------------------------------------------- */

/** Khởi động auto-save mỗi 30 giây */
function startAutoSave() {
  examState.autoSaveIntervalId = setInterval(saveAnswers, EXAM_CONFIG.autoSaveInterval);
}

/** Lên lịch save sau debounce 500ms (khi chọn đáp án) */
function scheduleSave() {
  clearTimeout(examState.saveDebounceId);
  examState.saveDebounceId = setTimeout(saveAnswers, 500);
}

/**
 * Lưu đáp án hiện tại
 * - Ghi vào localStorage (offline backup)
 * - Gọi PUT /api/submissions/{id}/save
 */
async function saveAnswers() {
  // Lưu vào localStorage
  localStorage.setItem(EXAM_CONFIG.LOCALSTORAGE_ANSWERS_KEY, JSON.stringify(examState.answers));

  // Cập nhật timestamp
  const now = new Date();
  setTextById('autosave-text', `Đã lưu lúc ${now.getHours()}:${String(now.getMinutes()).padStart(2,'0')}`);

  try {
    const token = localStorage.getItem('access_token');
    // TODO: Bỏ comment khi backend sẵn sàng
    // await fetch(`/api/submissions/${EXAM_CONFIG.submissionId}/save`, {
    //   method: 'PUT',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     'Authorization': `Bearer ${token}`,
    //   },
    //   body: JSON.stringify({ answers: examState.answers }),
    // });
  } catch (err) {
    console.warn('[Exam] Auto-save thất bại:', err);
  }
}

/* --------------------------------------------------------------------------
   SUBMIT EXAM — Nộp bài
   -------------------------------------------------------------------------- */

/** Mở modal xác nhận nộp bài */
function confirmSubmit() {
  // Tính tóm tắt trạng thái
  const answered   = Object.keys(examState.answers).length;
  const flagged    = examState.flagged.size;
  const unanswered = EXAM_CONFIG.totalQuestions - answered;

  const summary = document.getElementById('submit-summary');
  if (summary) {
    summary.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:8px;font-size:13px">
        <div style="display:flex;justify-content:space-between">
          <span style="color:var(--color-accent)">✅ Đã trả lời</span>
          <strong>${answered} câu</strong>
        </div>
        <div style="display:flex;justify-content:space-between">
          <span style="color:var(--color-warning)">🚩 Đã đánh dấu</span>
          <strong>${flagged} câu</strong>
        </div>
        <div style="display:flex;justify-content:space-between">
          <span style="color:var(--color-text-tertiary)">⬜ Chưa làm</span>
          <strong>${unanswered} câu</strong>
        </div>
      </div>
    `;
  }

  openModal('modal-submit');
}

/**
 * Thực hiện nộp bài
 * 1. Dừng đồng hồ và auto-save
 * 2. Gọi POST /api/submissions/{id}/submit
 * 3. Hiển thị kết quả
 */
async function submitExam() {
  if (examState.isSubmitted) return;
  examState.isSubmitted = true;

  // Dừng đồng hồ và auto-save
  clearInterval(examState.timerIntervalId);
  clearInterval(examState.autoSaveIntervalId);
  clearTimeout(examState.saveDebounceId);

  // Xóa localStorage timer
  localStorage.removeItem(EXAM_CONFIG.LOCALSTORAGE_TIMER_KEY);

  closeModal('modal-submit');
  showToast('Đang chấm bài...', 'info');

  // Tính điểm (mock)
  await delay(1200);
  const result = calculateScore();
  displayResult(result);
}

/**
 * Tính điểm mock dựa trên đáp án
 * @returns {{ score:number, total:number, correct:number, byCategory:Object }}
 */
function calculateScore() {
  let correct = 0;

  MOCK_QUESTIONS.forEach(q => {
    if (examState.answers[q.id] === q.correct) correct++;
  });

  const total = MOCK_QUESTIONS.length;
  const score = Math.round((correct / total) * 120); // Mock: tổng 120 điểm

  // Điểm theo loại câu
  const byCategory = {};
  MOCK_QUESTIONS.forEach(q => {
    if (!byCategory[q.category]) byCategory[q.category] = { correct: 0, total: 0 };
    byCategory[q.category].total++;
    if (examState.answers[q.id] === q.correct) byCategory[q.category].correct++;
  });

  return { score, total: 120, correct, totalQ: total, byCategory };
}

/**
 * Hiển thị modal kết quả sau khi chấm
 * @param {{ score:number, total:number, correct:number }} result
 */
function displayResult(result) {
  const passScore = 95; // N3 cần 95/180
  const isPassed  = result.score >= passScore;

  const body = document.getElementById('result-body');
  if (body) {
    const categoryHtml = Object.entries(result.byCategory).map(([cat, data]) => `
      <div style="display:flex;justify-content:space-between;font-size:13px">
        <span>${cat}</span>
        <span>${data.correct}/${data.total}</span>
      </div>
    `).join('');

    body.innerHTML = `
      <div style="text-align:center;margin-bottom:20px">
        <div style="font-size:3rem;font-weight:800;color:${isPassed ? 'var(--color-accent)' : 'var(--color-danger)'}">
          ${result.score}<span style="font-size:1.25rem;font-weight:600;color:var(--color-text-secondary)">/120</span>
        </div>
        <div style="font-size:14px;color:${isPassed ? 'var(--color-accent)' : 'var(--color-danger)'}">
          ${isPassed ? '🎉 Đạt yêu cầu!' : '❌ Chưa đạt — cần ôn thêm'}
        </div>
        <div style="font-size:12px;color:var(--color-text-tertiary);margin-top:4px">
          Đúng ${result.correct}/${result.totalQ} câu
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;padding:16px;background:var(--color-surface-2);border-radius:8px">
        <div style="font-size:12px;font-weight:600;color:var(--color-text-secondary);text-transform:uppercase;letter-spacing:.05em">Chi tiết theo loại</div>
        ${categoryHtml}
      </div>
    `;
  }

  openModal('modal-result');
}

/* --------------------------------------------------------------------------
   MODAL HELPERS
   -------------------------------------------------------------------------- */

function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.hidden = false; document.body.classList.add('modal-open'); }
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) { el.hidden = true; document.body.classList.remove('modal-open'); }
}

/* --------------------------------------------------------------------------
   UTILITIES
   -------------------------------------------------------------------------- */

function setTextById(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

const delay = (ms) => new Promise(r => setTimeout(r, ms));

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
