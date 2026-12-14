// ==========================================
// KT RENT CAR - Customer View Logic
// ==========================================

let carsList = [...defaultCarsData];
let bookingsData = [];
let selectedCarId = carsList[0] ? carsList[0].car_id : '';
let viewDate = new Date(currentYear, currentMonth, 1);
let selectedStartDate = null;
let selectedEndDate = null;
let rentalMode = 'daily'; // 'daily' | 'weekly' | 'monthly'
let isSubmitting = false;

function addDaysToDateStr(dateStr, deltaDays) {
    const d = new Date(dateStr + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + deltaDays);
    return d.toISOString().split('T')[0];
}

function updateRentalModeUI() {
    const activeCls = 'px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all border bg-gradient-to-r from-red-600 to-red-700 text-white border-amber-400/70 shadow-md flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5';
    const inactiveCls = 'px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all border bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400/50 hover:text-white flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5';

    ['daily', 'weekly', 'monthly'].forEach(mode => {
        const btn = document.getElementById(`btn-mode-${mode}`);
        if (btn) btn.className = rentalMode === mode ? activeCls : inactiveCls;
    });

    const hintEl = document.getElementById('rental-mode-hint');
    if (hintEl) {
        hintEl.textContent = t(`customer.mode_hint_${rentalMode}`);
    }
}

function setRentalMode(mode) {
    if (!['daily', 'weekly', 'monthly'].includes(mode)) return;
    rentalMode = mode;
    updateRentalModeUI();
    clearDateSelection();
}

// ==========================================
// 1. โหลดข้อมูลรถและคิวจองจาก API
// ==========================================
function updateSyncBadge(state) {
    const syncBadge = document.getElementById('sync-status-badge');
    if (!syncBadge) return;
    if (state === 'loading') {
        syncBadge.innerHTML = `<i class="fa-solid fa-rotate fa-spin text-amber-400"></i> ${t('sync.loading')}`;
    } else if (state === 'error') {
        syncBadge.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-red-400"></i> ${t('sync.error')}`;
    } else {
        syncBadge.innerHTML = BookingAPI.isCloudEnabled()
            ? `<i class="fa-solid fa-cloud-check text-emerald-400"></i> ${t('sync.live')}`
            : `<i class="fa-solid fa-flask text-amber-300"></i> ${t('sync.demo')}`;
    }
}

async function loadPublicData(showFeedback = false) {
    updateSyncBadge('loading');

    try {
        const result = await BookingAPI.fetchPublicData();
        carsList = result.cars || [];
        bookingsData = result.bookings || [];

        if (!carsList.some(c => c.car_id === selectedCarId)) {
            selectedCarId = carsList[0] ? carsList[0].car_id : '';
            clearDateSelection();
        }

        renderCarTabs();
        renderPosterCalendar();
        updateSyncBadge('ready');

        if (showFeedback) {
            showToast(t('sync.refreshed'), 'success');
        }
    } catch (err) {
        updateSyncBadge('error');
        showToast(err.message || t('sync.error'), 'error');
    }
}

// ==========================================
// 2. แสดงแท็บเลือกรุ่นรถด้านบน
// ==========================================
function renderCarTabs() {
    const container = document.getElementById('car-selector-tabs');
    if (carsList.length === 0) {
        container.innerHTML = `<div class="text-sm text-amber-300 py-2">${t('customer.no_cars_tab')}</div>`;
        return;
    }

    container.innerHTML = carsList.map(car => {
        const isSelected = car.car_id === selectedCarId;
        return `
            <button onclick="selectCar('${escapeHtml(car.car_id)}')"
                class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all flex items-center gap-2 border ${
                    isSelected
                    ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 border-amber-300 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400/50 hover:text-white'
                }">
                <i class="fa-solid fa-car-side ${isSelected ? 'text-slate-950' : 'text-amber-400'}"></i>
                <span>${escapeHtml(car.model_name)}</span>
            </button>
        `;
    }).join('');
}

function selectCar(carId) {
    selectedCarId = carId;
    clearDateSelection();
    renderCarTabs();
    renderPosterCalendar();
}

// ==========================================
// 3. วาดโปสเตอร์ปฏิทินตารางรถเช่า
// ==========================================
function renderPosterCalendar() {
    const car = carsList.find(c => c.car_id === selectedCarId);
    const grid = document.getElementById('poster-calendar-grid');

    if (!car) {
        document.getElementById('poster-car-name').textContent = t('customer.no_cars_title');
        document.getElementById('poster-car-price').textContent = '฿0';
        grid.innerHTML = `<div class="col-span-7 py-12 text-center text-slate-500 bg-white">${t('customer.no_cars_grid')}</div>`;
        return;
    }

    document.getElementById('poster-car-image').src = car.image_url;
    document.getElementById('poster-car-image').alt = car.model_name;
    document.getElementById('poster-car-name').textContent = car.model_name;
    document.getElementById('poster-car-price').textContent = `฿${Number(car.price_per_day).toLocaleString()}`;

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const lang = getCurrentLang();
    if (lang === 'en') {
        document.getElementById('poster-month-th').innerHTML = `${engMonths[month]} <span class="text-amber-400">${year}</span>`;
        document.getElementById('poster-month-en').textContent = `${thaiMonths[month]} ${year + 543}`;
    } else if (lang === 'zh') {
        document.getElementById('poster-month-th').innerHTML = `<span class="text-amber-400">${year}年</span> ${month + 1}月`;
        document.getElementById('poster-month-en').textContent = `${engMonths[month]} ${year}`;
    } else {
        document.getElementById('poster-month-th').innerHTML = `${thaiMonths[month]} <span class="text-amber-400">${year + 543}</span>`;
        document.getElementById('poster-month-en').textContent = `${engMonths[month]} ${year}`;
    }

    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((firstDayIndex + daysInMonth) / 7) * 7;

    const todayStr = formatDateYMD(now.getFullYear(), now.getMonth(), now.getDate());
    let cellsHtml = '';

    for (let i = 0; i < totalCells; i++) {
        const dayNumber = i - firstDayIndex + 1;
        const dayOfWeek = i % 7;

        if (dayNumber < 1 || dayNumber > daysInMonth) {
            cellsHtml += '<div class="bg-slate-50 min-h-[72px] sm:min-h-[96px]"></div>';
            continue;
        }

        const dateStr = formatDateYMD(year, month, dayNumber);
        const bookingOnDate = getBookingForDate(car.car_id, dateStr);
        const isBooked = Boolean(bookingOnDate);
        const isConfirmed = bookingOnDate && bookingOnDate.status === 'Confirmed';
        const isPast = dateStr < todayStr;
        const isSelected = (dateStr === selectedStartDate) || (dateStr === selectedEndDate) ||
                           (selectedStartDate && selectedEndDate && dateStr > selectedStartDate && dateStr < selectedEndDate);

        let numColorClass = 'text-slate-900';
        if (dayOfWeek === 0) numColorClass = 'text-red-600';
        if (dayOfWeek === 6) numColorClass = 'text-blue-700';

        let cellBgClass = 'bg-white hover:bg-amber-50 cursor-pointer';
        if (isBooked) {
            cellBgClass = isConfirmed ? 'bg-red-50/40 cursor-not-allowed' : 'bg-amber-50/70 cursor-not-allowed';
        } else if (isPast) {
            cellBgClass = 'bg-slate-100/80 cursor-not-allowed opacity-60';
        } else if (isSelected) {
            cellBgClass = 'bg-amber-200 ring-2 ring-inset ring-amber-500 cursor-pointer';
        }

        let stampHtml = '';
        if (isBooked) {
            if (isConfirmed) {
                stampHtml = `
                    <div class="mt-auto mb-1 sm:mb-2 flex justify-center">
                        <div class="booked-stamp bg-gradient-to-b from-red-500 to-red-700 border-2 border-amber-300 text-white px-1.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-center leading-tight select-none">
                            <div class="font-display font-bold text-[10px] sm:text-sm tracking-tight drop-shadow">${t('customer.stamp_booked_top')}</div>
                            <div class="text-[8px] sm:text-[10px] font-semibold italic text-amber-200 -mt-0.5">${t('customer.stamp_booked_sub')}</div>
                        </div>
                    </div>
                `;
            } else {
                stampHtml = `
                    <div class="mt-auto mb-1 sm:mb-2 flex justify-center">
                        <div class="booked-stamp bg-gradient-to-b from-amber-500 to-orange-600 border-2 border-yellow-200 text-white px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-center leading-tight select-none">
                            <div class="font-display font-bold text-[10px] sm:text-xs tracking-tight drop-shadow">${t('customer.stamp_pending_top')}</div>
                            <div class="text-[8px] sm:text-[10px] font-semibold italic text-yellow-100 -mt-0.5">${t('customer.stamp_pending_sub')}</div>
                        </div>
                    </div>
                `;
            }
        } else if (!isPast) {
            stampHtml = `
                <div class="mt-auto mb-1 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span class="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">${t('customer.cell_free_cta')}</span>
                </div>
            `;
        }

        const clickAttr = (!isBooked && !isPast) ? `onclick="handleCalendarCellClick('${dateStr}')"` : '';

        cellsHtml += `
            <div ${clickAttr} class="group relative min-h-[76px] sm:min-h-[100px] p-1.5 sm:p-2 flex flex-col justify-between transition-colors ${cellBgClass}">
                <div class="flex items-start justify-between">
                    <span class="font-display font-bold text-sm sm:text-xl leading-none ${numColorClass}">
                        ${dayNumber}
                    </span>
                    ${isSelected ? '<span class="w-2 h-2 rounded-full bg-red-600"></span>' : ''}
                </div>
                ${stampHtml}
            </div>
        `;
    }

    grid.innerHTML = cellsHtml;
}

function changeMonth(delta) {
    viewDate.setMonth(viewDate.getMonth() + delta);
    renderPosterCalendar();
}

function getBookingForDate(carId, dateStr) {
    return bookingsData.find(b =>
        b.car_id === carId &&
        (b.status === 'Pending' || b.status === 'Confirmed') &&
        dateStr >= b.start_date &&
        dateStr <= b.end_date
    );
}

function hasBookingInRange(carId, startStr, endStr) {
    const curr = new Date(startStr + 'T00:00:00Z');
    const end = new Date(endStr + 'T00:00:00Z');
    while (curr <= end) {
        const str = curr.toISOString().split('T')[0];
        if (getBookingForDate(carId, str)) return true;
        curr.setUTCDate(curr.getUTCDate() + 1);
    }
    return false;
}

// ==========================================
// 4. การเลือกวันบนตาราง & แถบยืนยันด้านล่าง
// ==========================================
function handleCalendarCellClick(dateStr) {
    if (rentalMode === 'weekly' || rentalMode === 'monthly') {
        const spanDays = rentalMode === 'weekly' ? 6 : 29; // รวมวันเริ่มเป็น 7 หรือ 30 วัน
        const autoEnd = addDaysToDateStr(dateStr, spanDays);
        if (hasBookingInRange(selectedCarId, dateStr, autoEnd)) {
            showToast(t('customer.overlap_error'), 'error');
            return;
        }
        selectedStartDate = dateStr;
        selectedEndDate = autoEnd;
    } else {
        if (!selectedStartDate || (selectedStartDate && selectedEndDate)) {
            selectedStartDate = dateStr;
            selectedEndDate = null;
        } else if (dateStr < selectedStartDate) {
            selectedStartDate = dateStr;
        } else {
            if (hasBookingInRange(selectedCarId, selectedStartDate, dateStr)) {
                showToast(t('customer.overlap_error'), 'error');
                return;
            }
            selectedEndDate = dateStr;
        }
    }
    renderPosterCalendar();
    updateFloatingBar();
}

function clearDateSelection() {
    selectedStartDate = null;
    selectedEndDate = null;
    renderPosterCalendar();
    updateFloatingBar();
}

function updateFloatingBar() {
    const bar = document.getElementById('floating-booking-bar');
    if (!selectedStartDate) {
        bar.classList.add('translate-y-full');
        return;
    }

    const car = carsList.find(c => c.car_id === selectedCarId);
    if (!car) return;

    const end = selectedEndDate || selectedStartDate;
    const days = calculateDays(selectedStartDate, end);
    const totalPrice = days * Number(car.price_per_day);

    const rangeText = selectedStartDate === end
        ? formatThaiDateShort(selectedStartDate)
        : `${formatThaiDateShort(selectedStartDate)} - ${formatThaiDateShort(end)}`;

    document.getElementById('bar-date-range').textContent = rangeText;
    document.getElementById('bar-days').textContent = days;
    document.getElementById('bar-total-price').textContent = rentalMode === 'monthly'
        ? t('customer.monthly_price_label')
        : `฿${totalPrice.toLocaleString()}`;

    bar.classList.remove('translate-y-full');
}

// ==========================================
// 5. หน้าต่างกรอกชื่อและเบอร์โทร (Confirm Modal)
// ==========================================
function openConfirmModal() {
    if (!selectedStartDate) return;
    const car = carsList.find(c => c.car_id === selectedCarId);
    if (!car) return;

    const end = selectedEndDate || selectedStartDate;
    const days = calculateDays(selectedStartDate, end);

    document.getElementById('modal-car-name').textContent = car.model_name;
    document.getElementById('modal-date-range').textContent = selectedStartDate === end
        ? formatThaiDateShort(selectedStartDate)
        : `${formatThaiDateShort(selectedStartDate)} ${t('modal.to')} ${formatThaiDateShort(end)}`;
    document.getElementById('modal-days').textContent = days;
    document.getElementById('modal-total-price').textContent = rentalMode === 'monthly'
        ? t('customer.monthly_price_label')
        : `฿${(days * Number(car.price_per_day)).toLocaleString()}`;

    const monthlyNote = document.getElementById('modal-monthly-note');
    if (monthlyNote) {
        monthlyNote.classList.toggle('hidden', rentalMode !== 'monthly');
    }

    document.getElementById('confirm-modal').classList.remove('hidden');
}

function closeConfirmModal() {
    if (isSubmitting) return;
    document.getElementById('confirm-modal').classList.add('hidden');
}

async function submitBooking(event) {
    event.preventDefault();
    if (isSubmitting || !selectedStartDate) return;

    const rawName = document.getElementById('customer-name').value.trim();
    const modeTag = rentalMode === 'monthly'
        ? ' [เช่ารายเดือน - คุยราคา]'
        : (rentalMode === 'weekly' ? ' [เช่ารายอาทิตย์]' : '');
    const name = rawName + modeTag;
    const phone = document.getElementById('customer-phone').value.trim();
    const end = selectedEndDate || selectedStartDate;
    const submitBtn = document.getElementById('btn-submit-booking');
    const originalBtnHtml = submitBtn.innerHTML;

    isSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${t('modal.submitting')}`;

    try {
        await BookingAPI.createBooking({
            car_id: selectedCarId,
            customer_name: name,
            customer_phone: phone,
            start_date: selectedStartDate,
            end_date: end
        });

        document.getElementById('customer-name').value = '';
        document.getElementById('customer-phone').value = '';
        isSubmitting = false;
        closeConfirmModal();
        clearDateSelection();
        await loadPublicData(false);

        showToast(t('modal.book_success'), 'success');
    } catch (err) {
        showToast(err.message || 'บันทึกการจองไม่สำเร็จ กรุณาลองใหม่อีกครั้ง', 'error');
        await loadPublicData(false);
    } finally {
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
    }
}

window.addEventListener('kt:langchange', () => {
    updateRentalModeUI();
    renderCarTabs();
    renderPosterCalendar();
    updateFloatingBar();
    updateSyncBadge('ready');
});

window.addEventListener('DOMContentLoaded', () => {
    updateRentalModeUI();
    renderCarTabs();
    renderPosterCalendar();
    loadPublicData(false);
});
