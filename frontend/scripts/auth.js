/**
 * NIHONGO WEB — auth.js
 * Logic cho trang Đăng nhập / Đăng ký
 * Dựa trên: regis_login.md
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
    initAuth();
});

function initAuth() {
    // Tab switching
    const tabs = document.querySelectorAll('.auth-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.target;
            switchTab(target);
        });
    });

    // Password visibility toggle
    document.querySelectorAll('.toggle-pass').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.parentElement.querySelector('input');
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);
            // Optionally change icon here
        });
    });

    // Real-time validation for registration
    setupValidation();

    // Form Submits
    document.getElementById('login-form')?.addEventListener('submit', handleLogin);
    document.getElementById('register-form')?.addEventListener('submit', handleRegister);
}

/**
 * Switch between Login and Register tabs
 * @param {'login'|'register'} mode 
 */
function switchTab(mode) {
    const tabs = document.querySelectorAll('.auth-tab');
    const loginForm = document.getElementById('login-panel');
    const registerForm = document.getElementById('register-panel');

    tabs.forEach(t => t.classList.remove('active'));
    document.querySelector(`.auth-tab[data-target="${mode}"]`).classList.add('active');

    if (mode === 'login') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        document.title = 'Đăng nhập — NihonGo';
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        document.title = 'Tạo tài khoản — NihonGo';
    }
    
    // Clear any banners
    hideBanners();
}

/**
 * Validates register inputs in real-time
 */
function setupValidation() {
    const regPass = document.getElementById('reg-password');
    const regConfirm = document.getElementById('reg-confirm');
    const regEmail = document.getElementById('reg-email');

    regPass?.addEventListener('input', function() {
        const password = this.value;
        const score = calculatePasswordStrength(password);
        updateStrengthUI(score, password);
    });

    regConfirm?.addEventListener('input', function() {
        if (this.value === regPass.value) {
            this.classList.add('success');
            this.classList.remove('error');
        } else {
            this.classList.add('error');
            this.classList.remove('success');
        }
    });

    regEmail?.addEventListener('input', function() {
        const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.value);
        if (isValid) {
            this.classList.add('success');
            this.classList.remove('error');
        } else {
            this.classList.remove('success');
        }
    });
}

function calculatePasswordStrength(password) {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;
    return score;
}

function updateStrengthUI(score, password) {
    const bar = document.getElementById('strength-bar');
    const text = document.getElementById('strength-text');
    const checks = {
        len: password.length >= 8,
        upper: /[A-Z]/.test(password),
        num: /[0-9]/.test(password),
        sym: /[^a-zA-Z0-9]/.test(password)
    };

    // Update dot indicators
    Object.keys(checks).forEach(key => {
        const item = document.querySelector(`.check-item[data-check="${key}"]`);
        if (checks[key]) item?.classList.add('active');
        else item?.classList.remove('active');
    });

    // Update Bar color and width
    const levels = [
        { color: '#eee', width: '0%', label: '' },
        { color: '#E24B4A', width: '25%', label: 'Rất yếu' },
        { color: '#EF9F27', width: '50%', label: 'Yếu' },
        { color: '#378ADD', width: '75%', label: 'Trung bình' },
        { color: '#1D9E75', width: '100%', label: 'Mạnh' }
    ];

    if (bar) {
        bar.style.width = levels[score].width;
        bar.style.backgroundColor = levels[score].color;
    }
    if (text) {
        text.textContent = levels[score].label;
        text.style.color = score > 0 ? levels[score].color : '#999';
    }
}

/**
 * Login handler
 */
async function handleLogin(e) {
    e.preventDefault();
    const btn = document.getElementById('login-submit');
    const identifier = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    if (!identifier || !password) {
        showGlobalError('Vui lòng nhập tên đăng nhập/email và mật khẩu.', 'login');
        return;
    }

    setLoading(btn, true);
    try {
        const res = await window.api.post('/auth/login', { identifier, password });
        
        // Success logic
        localStorage.setItem('access_token', res.accessToken);
        localStorage.setItem('refresh_token', res.refreshToken);
        localStorage.setItem('user_name', res.user.fullName);
        localStorage.setItem('user_role', res.user.roles[0]); // Take first role

        showBanner('✓ Đăng nhập thành công! Đang chuyển hướng...', 'success', 'login');
        
        setTimeout(() => {
            if (res.user.roles.includes('Admin')) {
                window.location.href = './admin.html'; // Assuming admin route
            } else {
                window.location.href = './dashboard.html';
            }
        }, 1200);

    } catch (err) {
        showGlobalError(err.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại.', 'login');
    } finally {
        setLoading(btn, false);
    }
}

/**
 * Register handler
 */
async function handleRegister(e) {
    e.preventDefault();
    const btn = document.getElementById('register-submit');
    const fullName = document.getElementById('reg-fullname').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;
    const level = document.getElementById('reg-level').value;

    // Local validation
    if (password !== confirm) {
        showGlobalError('Mật khẩu xác nhận không khớp.', 'register');
        return;
    }

    setLoading(btn, true);
    try {
        const userName = document.getElementById('reg-username').value;
        await window.api.post('/auth/register', {
            fullName,
            email,
            userName,
            password,
            jlptLevel: level || 'N5'
        });

        // Register success -> Banner -> Wait 1.8s -> Switch tab
        showBanner('✓ Tạo tài khoản thành công! Vui lòng đăng nhập.', 'success', 'register');
        
        setTimeout(() => {
            switchTab('login');
            // Populate email to login form for convenience
            document.getElementById('login-email').value = email;
        }, 1800);

    } catch (err) {
        showGlobalError(err.message || 'Đăng ký thất bại. Email có thể đã tồn tại.', 'register');
    } finally {
        setLoading(btn, false);
    }
}

function setLoading(btn, isLoading) {
    if (!btn) return;
    btn.disabled = isLoading;
    btn.textContent = isLoading ? 'Đang xử lý...' : btn.dataset.text;
}

function showBanner(message, type, target) {
    const selector = target === 'login' ? '#login-banner' : '#register-banner';
    const banner = document.querySelector(selector);
    if (!banner) return;

    banner.querySelector('.banner-text').textContent = message;
    banner.style.display = 'flex';
}

function showGlobalError(message, target) {
    // For simplicity, reuse the banner logic but with error styling if needed
    // In this premium design, errors are often shown as small text or toast
    // But for this requirement, let's just alert for now or show in banner
    const selector = target === 'login' ? '#login-banner' : '#register-banner';
    const banner = document.querySelector(selector);
    if (!banner) return;
    
    banner.classList.remove('banner-success');
    banner.classList.add('banner-error'); 
    banner.querySelector('.banner-text').textContent = message;
    banner.querySelector('.banner-icon').style.backgroundColor = '#E24B4A';
    banner.querySelector('.banner-icon').textContent = '!';
    banner.style.display = 'flex';
}

function hideBanners() {
    document.querySelectorAll('.banner').forEach(b => b.style.display = 'none');
}
