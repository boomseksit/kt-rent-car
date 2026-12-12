// ==========================================
// KT RENT CAR - Admin Dashboard Logic
// ==========================================

const ADMIN_SESSION_KEY = 'kt_rent_car_admin_pin';
let adminBookings = [];
let activeFilter = 'all';
let currentPin = '';

function updateModeBanner() {
    const badge = document.getElementById('admin-mode-badge');
    const demoHint = document.getElementById('demo-pin-hint');

    if (BookingAPI.isCloudEnabled()) {
        if (badge) {
            badge.innerHTML = '<i class="fa-solid fa-cloud-check text-emerald-400"></i> เชื่อมต่อ Google Sheets แล้ว';
        }
        if (demoHint) demoHint.classList.add('hidden');
    } else {
        if (badge) {
            badge.innerHTML = '<i class="fa-solid fa-flask text-amber-300"></i> โหมดทดสอบ (localStorage)';
        }
        if (demoHint) demoHint.classList.remove('hidden');
    }
}

async function handleAdminLogin(event) {
    event.preventDefault();
    const pinInput = document.getElementById('admin-pin-input');
    const pin = pinInput.value.trim();
    const loginBtn = document.getElementById('btn-admin-login');
    const originalHtml = loginBtn.innerHTML;

    loginBtn.disabled = true;
    loginBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังตรวจสอบ...';

    try {
        const list = await BookingAPI.fetchAdminBookings(pin);
        currentPin = pin;
        sessionStorage.setItem(ADMIN_SESSION_KEY, pin);
        adminBookings = list;

        pinInput.value = '';
        showDashboard();
        showToast('เข้าสู่ระบบหลังบ้านสำเร็จ', 'success');
    } catch (err) {
        showToast(err.message || 'รหัส PIN ไม่ถูกต้อง', 'error');
    } finally {
        loginBtn.disabled = false;
        loginBtn.innerHTML = originalHtml;
    }
}

function showDashboard() {
    document.getElementById('admin-login-section').classList.add('hidden');
    document.getElementById('admin-dashboard-section').classList.remove('hidden');
    document.getElementById('btn-admin-logout').classList.remove('hidden');
    renderSummaryCards();
    renderAdminBookings();
}

function logoutAdmin() {
    currentPin = '';
    adminBookings = [];
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    document.getElementById('admin-dashboard-section').classList.add('hidden');
    document.getElementById('admin-login-section').classList.remove('hidden');
    document.getElementById('btn-admin-logout').classList.add('hidden');
    showToast('ออกจากระบบหลังบ้านแล้ว', 'success');
}

async function refreshAdminBookings(showFeedback = true) {
    if (!currentPin) return;
    const refreshBtn = document.getElementById('btn-refresh-admin');
    const originalHtml = refreshBtn.innerHTML;

    refreshBtn.disabled = true;
    refreshBtn.innerHTML = '<i class="fa-solid fa-rotate fa-spin"></i> กำลังโหลด...';

    try {
        adminBookings = await BookingAPI.fetchAdminBookings(currentPin);
        renderSummaryCards();
        renderAdminBookings();
        if (showFeedback) {
            showToast('อัปเดตรายการจองล่าสุดแล้ว', 'success');
        }
    } catch (err) {
        showToast(err.message || 'โหลดข้อมูลไม่สำเร็จ', 'error');
    } finally {
        refreshBtn.disabled = false;
        refreshBtn.innerHTML = originalHtml;
    }
}

function setAdminFilter(filter) {
    activeFilter = filter;
    const buttons = document.querySelectorAll('[data-filter]');
    buttons.forEach(btn => {
        const isCurrent = btn.getAttribute('data-filter') === filter;
        btn.className = isCurrent
            ? 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-slate-950 transition-colors'
            : 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-950 text-slate-300 border border-slate-700 hover:border-amber-400/50 transition-colors';
    });
    renderAdminBookings();
}

function renderSummaryCards() {
    const total = adminBookings.length;
    const confirmed = adminBookings.filter(b => b.status === 'ยืนยันคิวแล้ว').length;
    const pending = total - confirmed;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-pending').textContent = pending;
    document.getElementById('stat-confirmed').textContent = confirmed;
}

function renderAdminBookings() {
    const container = document.getElementById('admin-booking-list');
    const filtered = adminBookings.filter(b => {
        const isConfirmed = b.status === 'ยืนยันคิวแล้ว';
        if (activeFilter === 'pending') return !isConfirmed;
        if (activeFilter === 'confirmed') return isConfirmed;
        return true;
    });

    if (filtered.length === 0) {
        container.innerHTML = '<tr><td colspan="6" class="py-8 text-center text-slate-500">ไม่มีรายการจองคิวในหมวดนี้</td></tr>';
        return;
    }

    container.innerHTML = filtered.map(b => {
        const car = carsData.find(c => c.id === b.carId);
        const carName = car ? car.name : 'ไม่ระบุรุ่น';
        const isConfirmed = b.status === 'ยืนยันคิวแล้ว';
        const safeId = escapeHtml(b.id);
        const safePhone = escapeHtml(b.customerPhone);
        const safeName = escapeHtml(b.customerName);
        const safeStatus = escapeHtml(b.status);

        return `
            <tr class="hover:bg-slate-800/50 transition-colors">
                <td class="py-3.5 px-4">
                    <div class="font-semibold text-white">${escapeHtml(carName)}</div>
                    <div class="text-xs text-slate-500">รหัส: ${safeId}</div>
                </td>
                <td class="py-3.5 px-4 text-slate-300">
                    ${formatThaiDateShort(b.startDate)}
                    ${b.startDate !== b.endDate ? `<br><span class="text-xs text-slate-400">ถึง ${formatThaiDateShort(b.endDate)}</span>` : ''}
                </td>
                <td class="py-3.5 px-4 font-medium text-white">${safeName}</td>
                <td class="py-3.5 px-4">
                    <a href="tel:${safePhone}" class="text-amber-400 hover:underline font-medium">
                        <i class="fa-solid fa-phone text-xs mr-1"></i>${safePhone}
                    </a>
                </td>
                <td class="py-3.5 px-4">
                    <span class="px-2.5 py-1 rounded-full text-xs font-medium ${
                        isConfirmed
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }">
                        ${safeStatus}
                    </span>
                </td>
                <td class="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                    ${!isConfirmed ? `
                        <button onclick="confirmBooking('${safeId}')" class="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3 py-1.5 rounded-lg transition-colors">
                            ยืนยันคิว
                        </button>
                    ` : ''}
                    <button onclick="cancelBooking('${safeId}')" class="bg-red-950 hover:bg-red-800 text-red-300 border border-red-800 text-xs px-3 py-1.5 rounded-lg transition-colors">
                        ลบคิว
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

async function confirmBooking(id) {
    try {
        await BookingAPI.confirmBooking(id, currentPin);
        await refreshAdminBookings(false);
        showToast('ยืนยันคิวเรียบร้อยแล้ว', 'success');
    } catch (err) {
        showToast(err.message || 'ไม่สามารถยืนยันคิวได้', 'error');
    }
}

async function cancelBooking(id) {
    if (!window.confirm(`ต้องการลบคิวจองรหัส ${id} ออกจากปฏิทินใช่หรือไม่?`)) {
        return;
    }

    try {
        await BookingAPI.deleteBooking(id, currentPin);
        await refreshAdminBookings(false);
        showToast('ลบคิวจองและนำป้าย "จองแล้ว" ออกจากปฏิทินเรียบร้อย', 'success');
    } catch (err) {
        showToast(err.message || 'ไม่สามารถลบคิวได้', 'error');
    }
}

window.addEventListener('DOMContentLoaded', async () => {
    updateModeBanner();
    const savedPin = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (savedPin) {
        try {
            adminBookings = await BookingAPI.fetchAdminBookings(savedPin);
            currentPin = savedPin;
            showDashboard();
        } catch (err) {
            sessionStorage.removeItem(ADMIN_SESSION_KEY);
        }
    }
});
