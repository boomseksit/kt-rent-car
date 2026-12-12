// ==========================================
// KT RENT CAR - Admin Dashboard Logic
// ==========================================

const ADMIN_AUTH_KEY = 'kt_rent_car_admin_auth_v2';
let currentAuth = null; // { username, password, display_name }
let adminCars = [];
let adminBookings = [];
let statusFilter = 'all';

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

// ==========================================
// 1. Authentication (Admins Sheet)
// ==========================================
async function handleAdminLogin(event) {
    event.preventDefault();
    const username = document.getElementById('admin-username-input').value.trim();
    const password = document.getElementById('admin-password-input').value;
    const loginBtn = document.getElementById('btn-admin-login');
    const originalHtml = loginBtn.innerHTML;

    loginBtn.disabled = true;
    loginBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังตรวจสอบ...';

    try {
        const result = await BookingAPI.fetchAdminDashboard(username, password);
        currentAuth = {
            username,
            password,
            display_name: result.admin ? result.admin.display_name : username
        };
        sessionStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify({ username, password }));
        adminCars = result.cars || [];
        adminBookings = result.bookings || [];

        document.getElementById('admin-password-input').value = '';
        showDashboard();
        showToast('เข้าสู่ระบบหลังบ้านสำเร็จ', 'success');
    } catch (err) {
        showToast(err.message || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง', 'error');
    } finally {
        loginBtn.disabled = false;
        loginBtn.innerHTML = originalHtml;
    }
}

function showDashboard() {
    document.getElementById('admin-login-section').classList.add('hidden');
    document.getElementById('admin-dashboard-section').classList.remove('hidden');
    document.getElementById('btn-admin-logout').classList.remove('hidden');
    document.getElementById('admin-header-subtitle').textContent =
        `ผู้ดูแล: ${currentAuth ? currentAuth.display_name : 'Admin'}`;

    populateCarSelects();
    renderSummaryCards();
    renderAdminBookings();
    renderAdminCars();
}

function logoutAdmin() {
    currentAuth = null;
    adminCars = [];
    adminBookings = [];
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    document.getElementById('admin-dashboard-section').classList.add('hidden');
    document.getElementById('admin-login-section').classList.remove('hidden');
    document.getElementById('btn-admin-logout').classList.add('hidden');
    document.getElementById('admin-header-subtitle').textContent = 'ระบบหลังบ้านจัดการคิวจองและรถเช่า';
    showToast('ออกจากระบบหลังบ้านแล้ว', 'success');
}

async function refreshAdminDashboard(showFeedback = true) {
    if (!currentAuth) return;
    const refreshBtn = document.getElementById('btn-refresh-admin');
    const originalHtml = refreshBtn.innerHTML;

    refreshBtn.disabled = true;
    refreshBtn.innerHTML = '<i class="fa-solid fa-rotate fa-spin"></i> กำลังโหลด...';

    try {
        const result = await BookingAPI.fetchAdminDashboard(currentAuth.username, currentAuth.password);
        adminCars = result.cars || [];
        adminBookings = result.bookings || [];
        populateCarSelects();
        renderSummaryCards();
        renderAdminBookings();
        renderAdminCars();
        if (showFeedback) {
            showToast('อัปเดตข้อมูลล่าสุดแล้ว', 'success');
        }
    } catch (err) {
        showToast(err.message || 'โหลดข้อมูลไม่สำเร็จ', 'error');
    } finally {
        refreshBtn.disabled = false;
        refreshBtn.innerHTML = originalHtml;
    }
}

function switchAdminSection(section) {
    const bookingsSec = document.getElementById('section-bookings');
    const carsSec = document.getElementById('section-cars');
    const tabBookings = document.getElementById('admin-tab-bookings');
    const tabCars = document.getElementById('admin-tab-cars');

    if (section === 'bookings') {
        bookingsSec.classList.remove('hidden');
        carsSec.classList.add('hidden');
        tabBookings.className = 'px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-gradient-to-r from-red-600 to-red-700 text-white shadow';
        tabCars.className = 'px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-slate-300 hover:text-white';
    } else {
        bookingsSec.classList.add('hidden');
        carsSec.classList.remove('hidden');
        tabCars.className = 'px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-gradient-to-r from-red-600 to-red-700 text-white shadow';
        tabBookings.className = 'px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-slate-300 hover:text-white';
    }
}

// ==========================================
// 2. Bookings Management (Filter, Search, Status, Manual Block)
// ==========================================
function populateCarSelects() {
    const filterSelect = document.getElementById('booking-car-filter');
    const prevFilter = filterSelect.value || 'all';
    filterSelect.innerHTML = `<option value="all">${t('admin.all_cars')}</option>` +
        adminCars.map(c => `<option value="${escapeHtml(c.car_id)}">${escapeHtml(c.model_name)}</option>`).join('');
    filterSelect.value = adminCars.some(c => c.car_id === prevFilter) ? prevFilter : 'all';

    const manualSelect = document.getElementById('manual-car-id');
    manualSelect.innerHTML = adminCars.map(c =>
        `<option value="${escapeHtml(c.car_id)}">${escapeHtml(c.model_name)} (฿${Number(c.price_per_day).toLocaleString()}/${t('customer.bar_days_unit')})</option>`
    ).join('');
}

function setBookingStatusFilter(filter) {
    statusFilter = filter;
    document.querySelectorAll('[data-filter]').forEach(btn => {
        const isCurrent = btn.getAttribute('data-filter') === filter;
        btn.className = isCurrent
            ? 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-slate-950 transition-colors'
            : 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-950 text-slate-300 border border-slate-700 hover:border-amber-400/50 transition-colors';
    });
    renderAdminBookings();
}

function renderSummaryCards() {
    const total = adminBookings.length;
    const pending = adminBookings.filter(b => b.status === 'Pending').length;
    const confirmed = adminBookings.filter(b => b.status === 'Confirmed').length;
    const cancelled = adminBookings.filter(b => b.status === 'Cancelled').length;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-pending').textContent = pending;
    document.getElementById('stat-confirmed').textContent = confirmed;
    document.getElementById('stat-cancelled').textContent = cancelled;
}

function renderAdminBookings() {
    const container = document.getElementById('admin-booking-list');
    const query = (document.getElementById('booking-search-input').value || '').trim().toLowerCase();
    const carFilter = document.getElementById('booking-car-filter').value || 'all';

    const filtered = adminBookings.filter(b => {
        if (statusFilter !== 'all' && b.status !== statusFilter) return false;
        if (carFilter !== 'all' && b.car_id !== carFilter) return false;
        if (query) {
            const haystack = `${b.booking_id} ${b.customer_name} ${b.customer_phone}`.toLowerCase();
            if (!haystack.includes(query)) return false;
        }
        return true;
    });

    if (filtered.length === 0) {
        container.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-500">${t('admin.no_bookings')}</td></tr>`;
        return;
    }

    container.innerHTML = filtered.map(b => {
        const car = adminCars.find(c => c.car_id === b.car_id);
        const carName = car ? car.model_name : b.car_id;
        const plate = car && car.plate_number ? ` • ${car.plate_number}` : '';
        const meta = getBookingStatusMeta(b.status);
        const safeId = escapeHtml(b.booking_id);
        const safePhone = escapeHtml(b.customer_phone);

        return `
            <tr class="hover:bg-slate-800/50 transition-colors">
                <td class="py-3.5 px-4">
                    <div class="font-semibold text-white">${escapeHtml(carName)}</div>
                    <div class="text-xs text-slate-400">รหัส: ${safeId}${escapeHtml(plate)}</div>
                </td>
                <td class="py-3.5 px-4 text-slate-300">
                    <div>${formatThaiDateShort(b.start_date)}${b.start_date !== b.end_date ? ` - ${formatThaiDateShort(b.end_date)}` : ''}</div>
                    <div class="text-xs text-emerald-400 font-medium">${b.total_days || 1} วัน • ฿${Number(b.total_price || 0).toLocaleString()}</div>
                </td>
                <td class="py-3.5 px-4 font-medium text-white">${escapeHtml(b.customer_name)}</td>
                <td class="py-3.5 px-4">
                    ${b.customer_phone && b.customer_phone !== '-'
                        ? `<a href="tel:${safePhone}" class="text-amber-400 hover:underline font-medium"><i class="fa-solid fa-phone text-xs mr-1"></i>${safePhone}</a>`
                        : '<span class="text-slate-500">-</span>'}
                </td>
                <td class="py-3.5 px-4">
                    <span class="px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${meta.badgeClass}">
                        ${meta.label}
                    </span>
                </td>
                <td class="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                    ${b.status !== 'Confirmed' ? `
                        <button onclick="changeBookingStatus('${safeId}', 'Confirmed')" class="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2.5 py-1.5 rounded-lg transition-colors">
                            ${t('admin.btn_confirm')}
                        </button>
                    ` : ''}
                    ${b.status !== 'Cancelled' ? `
                        <button onclick="changeBookingStatus('${safeId}', 'Cancelled')" class="bg-amber-600/20 hover:bg-amber-600/40 text-amber-300 border border-amber-500/40 text-xs px-2.5 py-1.5 rounded-lg transition-colors">
                            ${t('admin.btn_cancel')}
                        </button>
                    ` : ''}
                    <button onclick="removeBookingRow('${safeId}')" title="${t('admin.btn_delete')}" class="bg-red-950 hover:bg-red-800 text-red-300 border border-red-800 text-xs px-2.5 py-1.5 rounded-lg transition-colors">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

async function changeBookingStatus(bookingId, newStatus) {
    try {
        await BookingAPI.updateBookingStatus(currentAuth, bookingId, newStatus);
        await refreshAdminDashboard(false);
        const msg = newStatus === 'Confirmed'
            ? 'ยืนยันคิวเรียบร้อยแล้ว (ป้าย "จองแล้ว" แสดงบนปฏิทิน)'
            : 'ยกเลิกคิวเรียบร้อยแล้ว (วันดังกล่าวกลับมาว่างบนปฏิทิน)';
        showToast(msg, 'success');
    } catch (err) {
        showToast(err.message || 'อัปเดตสถานะไม่สำเร็จ', 'error');
    }
}

async function removeBookingRow(bookingId) {
    if (!window.confirm(`ต้องการลบรายการจอง ${bookingId} ออกจากฐานข้อมูลถาวรใช่หรือไม่?`)) return;
    try {
        await BookingAPI.deleteBooking(currentAuth, bookingId);
        await refreshAdminDashboard(false);
        showToast('ลบรายการจองออกจากฐานข้อมูลแล้ว', 'success');
    } catch (err) {
        showToast(err.message || 'ลบรายการไม่สำเร็จ', 'error');
    }
}

// ---------- Manual Block / Walk-in Booking Modal ----------
function openManualBookingModal() {
    if (adminCars.length === 0) {
        showToast('กรุณาเพิ่มข้อมูลรถก่อนล็อกคิวครับ', 'error');
        return;
    }
    const today = formatDateYMD(now.getFullYear(), now.getMonth(), now.getDate());
    document.getElementById('manual-start-date').value = today;
    document.getElementById('manual-end-date').value = today;
    document.getElementById('manual-customer-name').value = '';
    document.getElementById('manual-customer-phone').value = '';
    document.getElementById('manual-status').value = 'Confirmed';
    recalcManualPrice();
    document.getElementById('manual-booking-modal').classList.remove('hidden');
}

function closeManualBookingModal() {
    document.getElementById('manual-booking-modal').classList.add('hidden');
}

function recalcManualPrice() {
    const carId = document.getElementById('manual-car-id').value;
    const start = document.getElementById('manual-start-date').value;
    const end = document.getElementById('manual-end-date').value || start;
    const car = adminCars.find(c => c.car_id === carId);
    if (!car || !start || end < start) return;

    const days = calculateDays(start, end);
    document.getElementById('manual-total-price').value = days * Number(car.price_per_day);
}

async function submitManualBooking(event) {
    event.preventDefault();
    const btn = document.getElementById('btn-submit-manual');
    const orig = btn.innerHTML;

    const payload = {
        car_id: document.getElementById('manual-car-id').value,
        start_date: document.getElementById('manual-start-date').value,
        end_date: document.getElementById('manual-end-date').value,
        customer_name: document.getElementById('manual-customer-name').value.trim(),
        customer_phone: document.getElementById('manual-customer-phone').value.trim(),
        total_price: document.getElementById('manual-total-price').value,
        status: document.getElementById('manual-status').value
    };

    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังบันทึก...';

    try {
        await BookingAPI.adminCreateBooking(currentAuth, payload);
        closeManualBookingModal();
        await refreshAdminDashboard(false);
        showToast('บันทึกและล็อกคิวบนปฏิทินเรียบร้อยแล้ว', 'success');
    } catch (err) {
        showToast(err.message || 'ไม่สามารถล็อกคิวได้', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = orig;
    }
}

// ==========================================
// 3. CRUD Cars Management
// ==========================================
function renderAdminCars() {
    const container = document.getElementById('admin-car-list');
    if (adminCars.length === 0) {
        container.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-slate-500">${t('admin.no_cars')}</td></tr>`;
        return;
    }

    container.innerHTML = adminCars.map(car => {
        const isAvailable = car.status === 'พร้อมให้เช่า';
        const safeId = escapeHtml(car.car_id);
        return `
            <tr class="hover:bg-slate-800/50 transition-colors">
                <td class="py-3.5 px-4">
                    <div class="flex items-center gap-3">
                        <img src="${escapeHtml(car.image_url)}" alt="${escapeHtml(car.model_name)}" class="w-16 h-11 rounded-lg object-cover border border-slate-700 bg-slate-950">
                        <div>
                            <div class="font-semibold text-white">${escapeHtml(car.model_name)}</div>
                            <div class="text-xs text-slate-400">${escapeHtml(car.brand)} • ${safeId}</div>
                        </div>
                    </div>
                </td>
                <td class="py-3.5 px-4 text-slate-200 font-medium">${escapeHtml(car.plate_number || '-')}</td>
                <td class="py-3.5 px-4 font-bold text-amber-300">฿${Number(car.price_per_day).toLocaleString()}</td>
                <td class="py-3.5 px-4">
                    <span class="px-2.5 py-1 rounded-full text-xs font-medium ${
                        isAvailable
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-red-500/20 text-red-300 border border-red-500/30'
                    }">
                        ${isAvailable ? t('status.available') : t('status.maintenance')}
                    </span>
                </td>
                <td class="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                    <button type="button" onclick="toggleCarStatus('${safeId}')" class="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-2.5 py-1.5 rounded-lg transition-colors">
                        ${isAvailable ? t('admin.btn_set_maint') : t('admin.btn_set_avail')}
                    </button>
                    <button type="button" onclick="openCarModal('${safeId}')" class="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs px-2.5 py-1.5 rounded-lg transition-colors">
                        ${t('admin.btn_edit')}
                    </button>
                    <button type="button" onclick="removeCarRow('${safeId}')" class="bg-red-950 hover:bg-red-800 text-red-300 border border-red-800 text-xs px-2.5 py-1.5 rounded-lg transition-colors">
                        ${t('admin.btn_delete')}
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

let uploadedCarImageData = '';

function updateCarImagePreview(src, statusText = '') {
    const img = document.getElementById('car-image-preview');
    const placeholder = document.getElementById('car-image-placeholder');
    const statusEl = document.getElementById('car-image-status');

    if (img && placeholder) {
        if (src) {
            img.src = src;
            img.classList.remove('hidden');
            placeholder.classList.add('hidden');
        } else {
            img.src = '';
            img.classList.add('hidden');
            placeholder.classList.remove('hidden');
        }
    }
    if (statusEl) {
        statusEl.textContent = statusText;
    }
}

function handleCarImageUrlInput() {
    const urlInput = document.getElementById('car-form-image');
    const fileInput = document.getElementById('car-form-image-file');
    const url = urlInput ? urlInput.value.trim() : '';
    if (url) {
        uploadedCarImageData = '';
        if (fileInput) fileInput.value = '';
        updateCarImagePreview(url, 'ใช้รูปจาก URL');
    } else if (uploadedCarImageData) {
        updateCarImagePreview(uploadedCarImageData, 'ใช้รูปที่อัปโหลดไว้');
    } else {
        updateCarImagePreview('', '');
    }
}

function clearCarImage() {
    uploadedCarImageData = '';
    const urlInput = document.getElementById('car-form-image');
    const fileInput = document.getElementById('car-form-image-file');
    if (urlInput) urlInput.value = '';
    if (fileInput) fileInput.value = '';
    updateCarImagePreview('', 'ลบรูปภาพแล้ว (จะใช้รูปเริ่มต้นหากไม่ใส่รูปใหม่)');
}

/**
 * ย่อและบีบอัดรูปภาพให้ขนาดต่ำกว่าขีดจำกัดเซลล์ของ Google Sheets (50,000 ตัวอักษร)
 * @param {File} file
 * @returns {Promise<string>}
 */
function compressImageForSheets(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('ไฟล์ที่เลือกไม่ใช่รูปภาพที่รองรับ'));
            img.onload = () => {
                const maxWidths = [640, 520, 420, 340];
                const qualities = [0.75, 0.65, 0.55, 0.45, 0.35];
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');

                for (const maxW of maxWidths) {
                    const scale = Math.min(1, maxW / img.width);
                    canvas.width = Math.round(img.width * scale);
                    canvas.height = Math.round(img.height * scale);
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                    for (const q of qualities) {
                        const dataUrl = canvas.toDataURL('image/jpeg', q);
                        if (dataUrl.length <= 45000) {
                            resolve(dataUrl);
                            return;
                        }
                    }
                }
                reject(new Error('รูปภาพมีขนาดใหญ่เกินไป กรุณาเลือกรูปที่เล็กลง'));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

async function handleCarImageFileChange(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        showToast('กรุณาเลือกไฟล์รูปภาพเท่านั้น (.jpg, .png, .webp)', 'error');
        event.target.value = '';
        return;
    }

    const statusEl = document.getElementById('car-image-status');
    statusEl.textContent = 'กำลังย่อและบีบอัดรูปภาพ...';

    try {
        const dataUrl = await compressImageForSheets(file);
        uploadedCarImageData = dataUrl;
        document.getElementById('car-form-image').value = '';
        const sizeKb = Math.round((dataUrl.length * 3) / 4 / 1024);
        updateCarImagePreview(dataUrl, `อัปโหลดรูปพร้อมบันทึกแล้ว (ขนาด ~${sizeKb} KB)`);
    } catch (err) {
        showToast(err.message || 'ไม่สามารถประมวลผลรูปภาพได้', 'error');
        statusEl.textContent = '';
        event.target.value = '';
    }
}

function openCarModal(carId = '') {
    const car = carId ? adminCars.find(c => c.car_id === carId) : null;
    document.getElementById('car-modal-title').innerHTML = car
        ? '<i class="fa-solid fa-pen-to-square"></i> แก้ไขข้อมูลรถ'
        : '<i class="fa-solid fa-car"></i> เพิ่มรถคันใหม่';

    document.getElementById('car-form-id').value = car ? car.car_id : '';
    document.getElementById('car-form-brand').value = car ? car.brand : '';
    document.getElementById('car-form-model').value = car ? car.model_name : '';
    document.getElementById('car-form-plate').value = car ? car.plate_number : '';
    document.getElementById('car-form-price').value = car ? car.price_per_day : '';
    document.getElementById('car-form-status').value = car ? car.status : 'พร้อมให้เช่า';
    const fileInput = document.getElementById('car-form-image-file');
    if (fileInput) fileInput.value = '';

    const existingImg = car ? String(car.image_url || '') : '';
    if (existingImg.startsWith('data:image/')) {
        uploadedCarImageData = existingImg;
        document.getElementById('car-form-image').value = '';
        updateCarImagePreview(existingImg, 'ใช้รูปที่อัปโหลดไว้แล้ว (เลือกรูปใหม่หรือวาง URL เพื่อเปลี่ยน)');
    } else {
        uploadedCarImageData = '';
        document.getElementById('car-form-image').value = existingImg;
        updateCarImagePreview(existingImg, existingImg ? 'ใช้รูปจาก URL ปัจจุบัน' : '');
    }

    document.getElementById('car-modal').classList.remove('hidden');
}

function closeCarModal() {
    document.getElementById('car-modal').classList.add('hidden');
}

async function submitCarForm(event) {
    event.preventDefault();
    const btn = document.getElementById('btn-submit-car');
    const orig = btn.innerHTML;
    const typedUrl = document.getElementById('car-form-image').value.trim();

    const car = {
        car_id: document.getElementById('car-form-id').value.trim(),
        brand: document.getElementById('car-form-brand').value.trim(),
        model_name: document.getElementById('car-form-model').value.trim(),
        plate_number: document.getElementById('car-form-plate').value.trim(),
        price_per_day: Number(document.getElementById('car-form-price').value),
        image_url: typedUrl || uploadedCarImageData,
        status: document.getElementById('car-form-status').value
    };

    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังบันทึก...';

    try {
        await BookingAPI.saveCar(currentAuth, car);
        closeCarModal();
        await refreshAdminDashboard(false);
        showToast('บันทึกข้อมูลรถเรียบร้อยแล้ว', 'success');
    } catch (err) {
        showToast(err.message || 'ไม่สามารถบันทึกข้อมูลรถได้', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = orig;
    }
}

async function toggleCarStatus(carId) {
    const car = adminCars.find(c => c.car_id === carId);
    if (!car) return;

    const updated = {
        ...car,
        status: car.status === 'พร้อมให้เช่า' ? 'ส่งซ่อม' : 'พร้อมให้เช่า'
    };

    try {
        await BookingAPI.saveCar(currentAuth, updated);
        await refreshAdminDashboard(false);
        showToast(`เปลี่ยนสถานะ ${car.model_name} เป็น "${updated.status}" แล้ว`, 'success');
    } catch (err) {
        showToast(err.message || 'ไม่สามารถเปลี่ยนสถานะรถได้', 'error');
    }
}

async function removeCarRow(carId) {
    const car = adminCars.find(c => c.car_id === carId);
    if (!window.confirm(`ต้องการลบรถ "${car ? car.model_name : carId}" ออกจากระบบใช่หรือไม่?`)) return;

    try {
        await BookingAPI.deleteCar(currentAuth, carId);
        await refreshAdminDashboard(false);
        showToast('ลบข้อมูลรถเรียบร้อยแล้ว', 'success');
    } catch (err) {
        showToast(err.message || 'ไม่สามารถลบข้อมูลรถได้', 'error');
    }
}

window.addEventListener('kt:langchange', () => {
    if (currentAuth) {
        populateCarSelects();
        renderAdminBookings();
        renderAdminCars();
    }
});

window.addEventListener('DOMContentLoaded', async () => {
    updateModeBanner();
    const raw = sessionStorage.getItem(ADMIN_AUTH_KEY);
    if (raw) {
        try {
            const saved = JSON.parse(raw);
            if (saved && saved.username && saved.password) {
                const result = await BookingAPI.fetchAdminDashboard(saved.username, saved.password);
                currentAuth = {
                    username: saved.username,
                    password: saved.password,
                    display_name: result.admin ? result.admin.display_name : saved.username
                };
                adminCars = result.cars || [];
                adminBookings = result.bookings || [];
                showDashboard();
            }
        } catch (err) {
            sessionStorage.removeItem(ADMIN_AUTH_KEY);
        }
    }
});
