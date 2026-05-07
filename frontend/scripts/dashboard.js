/* ==========================================================================
   NIHONGO WEB — dashboard.js
   Logic cho trang Dashboard (Trang chủ sau đăng nhập)

   Chức năng:
   - Lời chào động theo giờ thực
   - Render 6 progress bars (N5/N4/N3 Từ vựng + Kanji)
   - Render activity feed
   - Helper: showToast, navigateTo
   ==========================================================================  */

'use strict';

/* --------------------------------------------------------------------------
   DỮ LIỆU MẪU (Mock Data)
   Trong production: thay bằng fetch('/api/flashcard/stats') và fetch('/api/user/me')
   -------------------------------------------------------------------------- */

/** Dữ liệu tiến độ học theo cấp độ và loại nội dung */
const PROGRESS_DATA = [
  { label: 'N5 (Từ vựng)', percent: 96, color: 'accent'   },
  { label: 'N4 (Từ vựng)', percent: 84, color: 'primary'  },
  { label: 'N3 (Từ vựng)', percent: 47, color: 'primary'  },
  { label: 'N5 (Kanji)',   percent: 100, color: 'accent'  },
  { label: 'N4 (Kanji)',   percent: 72, color: 'purple'   },
  { label: 'N3 (Kanji)',   percent: 31, color: 'warning'  },
];

/** Dữ liệu hoạt động gần đây */
const ACTIVITY_DATA = [
  { text: 'Hoàn thành 30 flashcard N3',     time: '1h trước',    dot: 'primary' },
  { text: 'Quiz từ vựng N3 đạt 82%',        time: 'Hôm qua',     dot: 'accent'  },
  { text: 'Thi thử N3 2022: 74/120',        time: '3 ngày trước', dot: 'warning' },
  { text: 'Học ngữ pháp ～ても',            time: '3 ngày trước', dot: 'purple'  },
  { text: 'Hoàn thành 45 flashcard N4',     time: '4 ngày trước', dot: 'primary' },
  { text: 'Quiz Kanji N4 đạt 90%',          time: '5 ngày trước', dot: 'accent'  },
];

/* --------------------------------------------------------------------------
   INIT — Hàm khởi tạo dashboard, gọi sau DOMContentLoaded
   -------------------------------------------------------------------------- */

/**
 * Khởi tạo toàn bộ dashboard:
 * 1. Hiển thị lời chào động
 * 2. Render progress bars
 * 3. Render activity feed
 * 4. (TODO) Fetch dữ liệu thực từ API
 */
function initDashboard() {
  renderGreeting();
  renderProgressBars();
  renderActivity();
  // TODO: fetchDashboardData() khi backend sẵn sàng
}

/* --------------------------------------------------------------------------
   1. GREETING — Lời chào theo giờ thực tế
   -------------------------------------------------------------------------- */

/**
 * Tạo lời chào dựa trên giờ hiện tại và tên người dùng
 * Sáng: 5-11h, Chiều: 12-17h, Tối: 18-4h
 */
function renderGreeting() {
  const hour = new Date().getHours();
  let greeting;

  if (hour >= 5 && hour < 12) {
    greeting = 'Chào buổi sáng';
  } else if (hour >= 12 && hour < 18) {
    greeting = 'Chào buổi chiều';
  } else {
    greeting = 'Chào buổi tối';
  }

  // Lấy tên người dùng từ localStorage (fallback: 'bạn')
  const userName = localStorage.getItem('user_name') || 'Tuấn';

  const titleEl = document.getElementById('greeting-title');
  if (titleEl) {
    titleEl.textContent = `${greeting}, ${userName}!`;
  }

  // Số thẻ cần ôn hôm nay (TODO: fetch từ /api/flashcard/due)
  const dueCount = localStorage.getItem('due_count') || '24';
  const dueEl = document.getElementById('due-count');
  if (dueEl) {
    dueEl.textContent = `${dueCount} thẻ`;
  }
}

/* --------------------------------------------------------------------------
   2. PROGRESS BARS — Tiến độ học theo cấp độ
   -------------------------------------------------------------------------- */

/**
 * Render danh sách progress bar vào #progress-list
 * Dùng CSS animation để fill từ 0 → target sau 100ms
 */
function renderProgressBars() {
  const container = document.getElementById('progress-list');
  if (!container) return;

  // Xây dựng HTML cho từng progress item
  const html = PROGRESS_DATA.map((item, i) => `
    <div class="progress-wrap" role="listitem" style="animation-delay:${i * 60}ms">
      <div class="progress-header">
        <span class="progress-label">${item.label}</span>
        <span class="progress-value">${item.percent}%</span>
      </div>
      <div class="progress-track">
        <div
          class="progress-bar progress-bar--${item.color}"
          id="pb-${i}"
          style="width: 0%"
          role="progressbar"
          aria-valuenow="${item.percent}"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="${item.label}: ${item.percent}%"
        ></div>
      </div>
    </div>
  `).join('');

  container.innerHTML = html;

  // Animate progress bars sau khi render (cần delay ngắn để CSS transition hoạt động)
  requestAnimationFrame(() => {
    setTimeout(() => {
      PROGRESS_DATA.forEach((item, i) => {
        const bar = document.getElementById(`pb-${i}`);
        if (bar) bar.style.width = `${item.percent}%`;
      });
    }, 150);
  });
}

/* --------------------------------------------------------------------------
   3. ACTIVITY FEED — Hoạt động gần đây
   -------------------------------------------------------------------------- */

/**
 * Render danh sách hoạt động gần đây vào #activity-list
 */
function renderActivity() {
  const container = document.getElementById('activity-list');
  if (!container) return;

  const html = ACTIVITY_DATA.map((item, i) => `
    <li class="activity-item animate-fadeInUp" style="animation-delay:${i * 50}ms" role="listitem">
      <div class="activity-dot activity-dot--${item.dot}" aria-hidden="true"></div>
      <div class="activity-content">
        <div class="activity-text">${item.text}</div>
        <div class="activity-time">${item.time}</div>
      </div>
    </li>
  `).join('');

  container.innerHTML = html;
}

/* --------------------------------------------------------------------------
   4. FETCH DASHBOARD DATA — Gọi API thực (TODO)
   -------------------------------------------------------------------------- */

/**
 * Fetch dữ liệu dashboard từ backend
 * Bao gồm: thống kê người dùng, flashcard due, tiến độ
 * TODO: Bỏ comment khi backend sẵn sàng
 */
async function fetchDashboardData() {
  try {
    const token = localStorage.getItem('access_token');
    if (!token) {
      // Chưa đăng nhập → redirect về login
      window.location.href = 'login.html';
      return;
    }

    // Fetch thống kê flashcard
    // const statsRes = await fetch('/api/flashcard/stats', {
    //   headers: { 'Authorization': `Bearer ${token}` }
    // });
    // const stats = await statsRes.json();
    // updateStats(stats);

    // Fetch danh sách thẻ cần ôn hôm nay
    // const dueRes = await fetch('/api/flashcard/due', {
    //   headers: { 'Authorization': `Bearer ${token}` }
    // });
    // const dueData = await dueRes.json();
    // document.getElementById('due-count').textContent = `${dueData.length} thẻ`;

  } catch (err) {
    console.error('[Dashboard] Lỗi fetch data:', err);
    showToast('Không thể tải dữ liệu. Kiểm tra kết nối mạng.', 'error');
  }
}

/* --------------------------------------------------------------------------
   5. UI HELPERS
   -------------------------------------------------------------------------- */

/**
 * Hiển thị toast notification
 * @param {string} message - Nội dung thông báo
 * @param {'success'|'error'|'info'} type - Loại thông báo
 */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <span class="toast__icon">${icons[type] || 'ℹ️'}</span>
    <span class="toast__text">${message}</span>
  `;
  container.appendChild(toast);

  // Tự xóa sau 3.5s
  setTimeout(() => {
    toast.style.animation = 'toastSlideOut 0.3s ease-in forwards';
    toast.addEventListener('animationend', () => toast.remove());
  }, 3500);
}
