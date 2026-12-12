// ==========================================
// KT RENT CAR - Main Application Logic
// ==========================================

let bookingsData = [...initialBookingsData];

// ตัวแปรสถานะของหน้าจอ
let selectedCarId = carsData[0].id;
let viewDate = new Date(currentYear, currentMonth, 1);
let selectedStartDate = null;
let selectedEndDate = null;

// ==========================================
// 1. แสดงแท็บเลือกรุ่นรถด้านบน
// ==========================================
function renderCarTabs() {
    const container = document.getElementById('car-selector-tabs');
    container.innerHTML = carsData.map(car => {
        const isSelected = car.id === selectedCarId;
        return `
            <button onclick="selectCar('${car.id}')"
                class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all flex items-center gap-2 border ${
                    isSelected
                    ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 border-amber-300 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400/50 hover:text-white'
                }">
                <i class="fa-solid fa-car-side ${isSelected ? 'text-slate-950' : 'text-amber-400'}"></i>
                <span>${car.name}</span>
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
// 2. วาดโปสเตอร์ปฏิทินตารางรถเช่า
// ==========================================
function renderPosterCalendar() {
    const car = carsData.find(c => c.id === selectedCarId);
    if (!car) return;

    // อัปเดตข้อมูลส่วนหัวโปสเตอร์
    document.getElementById('poster-car-image').src = car.image;
    document.getElementById('poster-car-image').alt = car.name;
    document.getElementById('poster-car-name').textContent = car.name;
    document.getElementById('poster-car-price').textContent = `฿${car.pricePerDay.toLocaleString()}`;

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    document.getElementById('poster-month-th').innerHTML = `${thaiMonths[month]} <span class="text-amber-400">${year + 543}</span>`;
    document.getElementById('poster-month-en').textContent = `${engMonths[month]} ${year}`;

    // คำนวณวันแรกของเดือนและจำนวนวันทั้งหมด
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = อาทิตย์
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((firstDayIndex + daysInMonth) / 7) * 7;

    const todayStr = formatDateYMD(now.getFullYear(), now.getMonth(), now.getDate());
    const grid = document.getElementById('poster-calendar-grid');
    let cellsHtml = '';

    for (let i = 0; i < totalCells; i++) {
        const dayNumber = i - firstDayIndex + 1;
        const dayOfWeek = i % 7; // 0 = อาทิตย์, 6 = เสาร์

        // ช่องว่างก่อนวันที่ 1 หรือหลังวันสุดท้ายของเดือน
        if (dayNumber < 1 || dayNumber > daysInMonth) {
            cellsHtml += `<div class="bg-slate-50 min-h-[72px] sm:min-h-[96px]"></div>`;
            continue;
        }

        const dateStr = formatDateYMD(year, month, dayNumber);
        const isBooked = isDateBooked(car.id, dateStr);
        const isPast = dateStr < todayStr;
        const isSelected = (dateStr === selectedStartDate) || (dateStr === selectedEndDate) ||
                           (selectedStartDate && selectedEndDate && dateStr > selectedStartDate && dateStr < selectedEndDate);

        // สีตัวเลขวันที่ (อาทิตย์=แดง, เสาร์=น้ำเงิน, จันทร์-ศุกร์=ดำ)
        let numColorClass = 'text-slate-900';
        if (dayOfWeek === 0) numColorClass = 'text-red-600';
        if (dayOfWeek === 6) numColorClass = 'text-blue-700';

        // พื้นหลังของช่องตาราง
        let cellBgClass = 'bg-white hover:bg-amber-50 cursor-pointer';
        if (isBooked) {
            cellBgClass = 'bg-red-50/40 cursor-not-allowed';
        } else if (isPast) {
            cellBgClass = 'bg-slate-100/80 cursor-not-allowed opacity-60';
        } else if (isSelected) {
            cellBgClass = 'bg-amber-200 ring-2 ring-inset ring-amber-500 cursor-pointer';
        }

        // ป้ายแสตมป์ "จองแล้ว Booked"
        const stampHtml = isBooked ? `
            <div class="mt-auto mb-1 sm:mb-2 flex justify-center">
                <div class="booked-stamp bg-gradient-to-b from-red-500 to-red-700 border-2 border-amber-300 text-white px-1.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-center leading-tight select-none">
                    <div class="font-display font-bold text-[10px] sm:text-sm tracking-tight drop-shadow">จองแล้ว</div>
                    <div class="text-[8px] sm:text-[10px] font-semibold italic text-amber-200 -mt-0.5">Booked</div>
                </div>
            </div>
        ` : (!isPast ? `
            <div class="mt-auto mb-1 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span class="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">ว่าง • กดจอง</span>
            </div>
        ` : '');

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

// เช็กว่าวันที่นี้รถถูกจองแล้วหรือยัง
function isDateBooked(carId, dateStr) {
    return bookingsData.some(b => b.carId === carId && dateStr >= b.startDate && dateStr <= b.endDate);
}

// เช็กว่ามีวันจองคั่นกลางในช่วงที่เลือกไหม
function hasBookingInRange(carId, startStr, endStr) {
    const curr = new Date(startStr);
    const end = new Date(endStr);
    while (curr <= end) {
        const str = curr.toISOString().split('T')[0];
        if (isDateBooked(carId, str)) return true;
        curr.setDate(curr.getDate() + 1);
    }
    return false;
}

// ==========================================
// 3. การเลือกวันบนตาราง & แถบยืนยันด้านล่าง
// ==========================================
function handleCalendarCellClick(dateStr) {
    if (!selectedStartDate || (selectedStartDate && selectedEndDate)) {
        selectedStartDate = dateStr;
        selectedEndDate = null;
    } else if (dateStr < selectedStartDate) {
        selectedStartDate = dateStr;
    } else {
        if (hasBookingInRange(selectedCarId, selectedStartDate, dateStr)) {
            showToast('ช่วงวันที่เลือกมีคิว "จองแล้ว" คั่นกลางอยู่ กรุณาเลือกใหม่ครับ', 'error');
            return;
        }
        selectedEndDate = dateStr;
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

function formatThaiDateShort(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    return `${parseInt(d, 10)} ${thaiMonths[parseInt(m, 10) - 1]} ${parseInt(y, 10) + 543}`;
}

function calculateDays(startStr, endStr) {
    const diffTime = Math.abs(new Date(endStr) - new Date(startStr));
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

function updateFloatingBar() {
    const bar = document.getElementById('floating-booking-bar');
    if (!selectedStartDate) {
        bar.classList.add('translate-y-full');
        return;
    }

    const car = carsData.find(c => c.id === selectedCarId);
    const end = selectedEndDate || selectedStartDate;
    const days = calculateDays(selectedStartDate, end);
    const totalPrice = days * car.pricePerDay;

    const rangeText = selectedStartDate === end
        ? `${formatThaiDateShort(selectedStartDate)}`
        : `${formatThaiDateShort(selectedStartDate)} - ${formatThaiDateShort(end)}`;

    document.getElementById('bar-date-range').textContent = rangeText;
    document.getElementById('bar-days').textContent = days;
    document.getElementById('bar-total-price').textContent = `฿${totalPrice.toLocaleString()}`;

    bar.classList.remove('translate-y-full');
}

// ==========================================
// 4. หน้าต่างกรอกชื่อและเบอร์โทร (Confirm Modal)
// ==========================================
function openConfirmModal() {
    if (!selectedStartDate) return;
    const car = carsData.find(c => c.id === selectedCarId);
    const end = selectedEndDate || selectedStartDate;
    const days = calculateDays(selectedStartDate, end);

    document.getElementById('modal-car-name').textContent = car.name;
    document.getElementById('modal-date-range').textContent = selectedStartDate === end
        ? formatThaiDateShort(selectedStartDate)
        : `${formatThaiDateShort(selectedStartDate)} ถึง ${formatThaiDateShort(end)}`;
    document.getElementById('modal-days').textContent = days;
    document.getElementById('modal-total-price').textContent = `฿${(days * car.pricePerDay).toLocaleString()}`;

    document.getElementById('confirm-modal').classList.remove('hidden');
}

function closeConfirmModal() {
    document.getElementById('confirm-modal').classList.add('hidden');
}

function submitBooking(event) {
    event.preventDefault();
    const name = document.getElementById('customer-name').value.trim();
    const phone = document.getElementById('customer-phone').value.trim();
    const end = selectedEndDate || selectedStartDate;

    bookingsData.unshift({
        id: 'BK-' + Math.floor(100 + Math.random() * 900),
        carId: selectedCarId,
        customerName: name,
        customerPhone: phone,
        startDate: selectedStartDate,
        endDate: end,
        status: 'รอยืนยัน/ติดต่อกลับ'
    });

    document.getElementById('customer-name').value = '';
    document.getElementById('customer-phone').value = '';
    closeConfirmModal();
    clearDateSelection();
    updateBookingBadge();
    renderAdminBookings();

    showToast('จองคิวสำเร็จ! ป้าย "จองแล้ว" ถูกแปะลงในตารางเรียบร้อย', 'success');
}

// ==========================================
// 5. ระบบหลังบ้าน (Admin Dashboard)
// ==========================================
function renderAdminBookings() {
    const container = document.getElementById('admin-booking-list');
    if (bookingsData.length === 0) {
        container.innerHTML = '<tr><td colspan="6" class="py-8 text-center text-slate-500">ยังไม่มีรายการจองคิวในระบบ</td></tr>';
        return;
    }

    container.innerHTML = bookingsData.map(b => {
        const car = carsData.find(c => c.id === b.carId);
        const isConfirmed = b.status === 'ยืนยันคิวแล้ว';

        return `
            <tr class="hover:bg-slate-800/50 transition-colors">
                <td class="py-3.5 px-4">
                    <div class="font-semibold text-white">${car ? car.name : 'ไม่ระบุรุ่น'}</div>
                    <div class="text-xs text-slate-500">รหัส: ${b.id}</div>
                </td>
                <td class="py-3.5 px-4 text-slate-300">
                    ${formatThaiDateShort(b.startDate)}
                    ${b.startDate !== b.endDate ? `<br><span class="text-xs text-slate-400">ถึง ${formatThaiDateShort(b.endDate)}</span>` : ''}
                </td>
                <td class="py-3.5 px-4 font-medium text-white">${b.customerName}</td>
                <td class="py-3.5 px-4">
                    <a href="tel:${b.customerPhone}" class="text-amber-400 hover:underline font-medium">
                        <i class="fa-solid fa-phone text-xs mr-1"></i>${b.customerPhone}
                    </a>
                </td>
                <td class="py-3.5 px-4">
                    <span class="px-2.5 py-1 rounded-full text-xs font-medium ${
                        isConfirmed ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }">
                        ${b.status}
                    </span>
                </td>
                <td class="py-3.5 px-4 text-right space-x-1.5">
                    ${!isConfirmed ? `
                        <button onclick="confirmBooking('${b.id}')" class="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3 py-1.5 rounded-lg transition-colors">
                            ยืนยันคิว
                        </button>
                    ` : ''}
                    <button onclick="cancelBooking('${b.id}')" class="bg-red-950 hover:bg-red-800 text-red-300 border border-red-800 text-xs px-3 py-1.5 rounded-lg transition-colors">
                        ลบคิว
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function confirmBooking(id) {
    const target = bookingsData.find(b => b.id === id);
    if (target) {
        target.status = 'ยืนยันคิวแล้ว';
        renderAdminBookings();
        showToast('ยืนยันคิวเรียบร้อยแล้ว', 'success');
    }
}

function cancelBooking(id) {
    bookingsData = bookingsData.filter(b => b.id !== id);
    updateBookingBadge();
    renderAdminBookings();
    renderPosterCalendar();
    showToast('ลบคิวจองและนำป้าย "จองแล้ว" ออกจากปฏิทินเรียบร้อย', 'success');
}

function updateBookingBadge() {
    document.getElementById('booking-badge').textContent = bookingsData.length;
}

function switchTab(tab) {
    const customerView = document.getElementById('view-customer');
    const adminView = document.getElementById('view-admin');
    const btnCustomer = document.getElementById('btn-tab-customer');
    const btnAdmin = document.getElementById('btn-tab-admin');

    if (tab === 'customer') {
        customerView.classList.remove('hidden');
        adminView.classList.add('hidden');
        btnCustomer.className = 'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all bg-gradient-to-r from-red-600 to-red-700 text-white shadow-sm';
        btnAdmin.className = 'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all text-slate-300 hover:text-white flex items-center gap-1.5';
    } else {
        customerView.classList.add('hidden');
        adminView.classList.remove('hidden');
        btnAdmin.className = 'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all bg-gradient-to-r from-red-600 to-red-700 text-white shadow-sm flex items-center gap-1.5';
        btnCustomer.className = 'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all text-slate-300 hover:text-white';
        renderAdminBookings();
    }
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast-box');
    const icon = document.getElementById('toast-icon');
    const msg = document.getElementById('toast-message');

    msg.textContent = message;
    icon.className = type === 'success'
        ? 'fa-solid fa-circle-check text-emerald-400 text-lg'
        : 'fa-solid fa-circle-exclamation text-red-400 text-lg';

    toast.classList.remove('-translate-y-10', 'opacity-0');
    setTimeout(() => {
        toast.classList.add('-translate-y-10', 'opacity-0');
    }, 3500);
}

// เริ่มต้นทำงานเมื่อโหลด DOM เสร็จ
window.addEventListener('DOMContentLoaded', () => {
    renderCarTabs();
    renderPosterCalendar();
    renderAdminBookings();
    updateBookingBadge();
});
