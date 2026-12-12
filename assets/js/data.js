// ==========================================
// KT RENT CAR - Shared Data & Utilities
// ==========================================

/**
 * แปลงวันที่เป็นรูปแบบ YYYY-MM-DD
 * @param {number} year
 * @param {number} monthZeroIndexed
 * @param {number} day
 * @returns {string}
 */
function formatDateYMD(year, monthZeroIndexed, day) {
    return `${year}-${String(monthZeroIndexed + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// ข้อมูลรถเริ่มต้น (ใช้เป็นค่าเริ่มต้นในโหมดทดสอบ หรือขณะรอโหลดข้อมูล)
const defaultCarsData = [
    {
        car_id: 'car-xpander',
        brand: 'Mitsubishi',
        model_name: 'Mitsubishi Xpander 2021',
        plate_number: 'กข 1234',
        price_per_day: 1300,
        image_url: 'https://placehold.co/600x360/f8fafc/0f172a?text=Mitsubishi+Xpander+2021',
        status: 'พร้อมให้เช่า'
    },
    {
        car_id: 'car-yaris',
        brand: 'Toyota',
        model_name: 'Toyota Yaris Ativ 2024',
        plate_number: 'ขค 5678',
        price_per_day: 900,
        image_url: 'https://placehold.co/600x360/e2e8f0/0f172a?text=Toyota+Yaris+Ativ+2024',
        status: 'พร้อมให้เช่า'
    },
    {
        car_id: 'car-city',
        brand: 'Honda',
        model_name: 'Honda City Hatchback RS',
        plate_number: 'คง 9012',
        price_per_day: 1000,
        image_url: 'https://placehold.co/600x360/dbeafe/1e3a8a?text=Honda+City+RS',
        status: 'พร้อมให้เช่า'
    },
    {
        car_id: 'car-fortuner',
        brand: 'Toyota',
        model_name: 'Toyota Fortuner Leader',
        plate_number: 'งจ 3456',
        price_per_day: 2200,
        image_url: 'https://placehold.co/600x360/fef3c7/78350f?text=Toyota+Fortuner',
        status: 'พร้อมให้เช่า'
    }
];

const now = new Date();
const currentYear = now.getFullYear();
const currentMonth = now.getMonth();

// ข้อมูลการจองตัวอย่าง (ใช้เฉพาะในโหมดทดสอบ localStorage)
const initialBookingsData = [
    {
        booking_id: 'BK-1001',
        car_id: 'car-xpander',
        customer_name: 'คุณวิชัย (จองเต็มช่วงสิ้นเดือน)',
        customer_phone: '0891234567',
        start_date: formatDateYMD(currentYear, currentMonth, 26),
        end_date: formatDateYMD(currentYear, currentMonth, 31),
        total_days: 6,
        total_price: 7800,
        status: 'Confirmed',
        created_at: formatDateYMD(currentYear, currentMonth, now.getDate()) + ' 10:00:00'
    },
    {
        booking_id: 'BK-1002',
        car_id: 'car-yaris',
        customer_name: 'คุณพลอย',
        customer_phone: '0869876543',
        start_date: formatDateYMD(currentYear, currentMonth, 15),
        end_date: formatDateYMD(currentYear, currentMonth, 17),
        total_days: 3,
        total_price: 2700,
        status: 'Pending',
        created_at: formatDateYMD(currentYear, currentMonth, now.getDate()) + ' 11:30:00'
    }
];

const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

const engMonths = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
];

const engMonthsShort = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

/**
 * แปลง YYYY-MM-DD เป็นวันที่ตามภาษาที่เลือก (TH / EN)
 * @param {string} dateStr
 * @returns {string}
 */
function formatThaiDateShort(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    const lang = typeof getCurrentLang === 'function' ? getCurrentLang() : 'th';
    if (lang === 'en') {
        return `${parseInt(d, 10)} ${engMonthsShort[parseInt(m, 10) - 1]} ${parseInt(y, 10)}`;
    }
    if (lang === 'zh') {
        return `${parseInt(y, 10)}年${parseInt(m, 10)}月${parseInt(d, 10)}日`;
    }
    return `${parseInt(d, 10)} ${thaiMonths[parseInt(m, 10) - 1]} ${parseInt(y, 10) + 543}`;
}

/**
 * คำนวณจำนวนวันเช่า (รวมวันรับและวันคืน)
 * @param {string} startStr
 * @param {string} endStr
 * @returns {number}
 */
function calculateDays(startStr, endStr) {
    const s = new Date(startStr + 'T00:00:00Z');
    const e = new Date(endStr + 'T00:00:00Z');
    return Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

/**
 * ป้องกัน XSS เมื่อนำข้อความจากผู้ใช้มาแสดงใน HTML
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * แปลงสถานะคิวเป็นป้ายภาษาไทย
 * @param {string} status
 * @returns {{label: string, badgeClass: string}}
 */
function getBookingStatusMeta(status) {
    const lang = typeof getCurrentLang === 'function' ? getCurrentLang() : 'th';
    if (status === 'Confirmed') {
        return {
            label: lang === 'en' ? 'Confirmed' : (lang === 'zh' ? '已确认 (Confirmed)' : 'Confirmed • ยืนยันคิวแล้ว'),
            badgeClass: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
        };
    }
    if (status === 'Cancelled') {
        return {
            label: lang === 'en' ? 'Cancelled' : (lang === 'zh' ? '已取消 (Cancelled)' : 'Cancelled • ยกเลิกแล้ว'),
            badgeClass: 'bg-slate-700/60 text-slate-400 border border-slate-600'
        };
    }
    return {
        label: lang === 'en' ? 'Pending' : (lang === 'zh' ? '待确认 (Pending)' : 'Pending • รอยืนยัน/มัดจำ'),
        badgeClass: 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
    };
}

let toastTimer = null;
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast-box');
    const icon = document.getElementById('toast-icon');
    const msg = document.getElementById('toast-message');
    if (!toast || !icon || !msg) return;

    msg.textContent = message;
    icon.className = type === 'success'
        ? 'fa-solid fa-circle-check text-emerald-400 text-lg'
        : 'fa-solid fa-circle-exclamation text-red-400 text-lg';

    toast.classList.remove('-translate-y-10', 'opacity-0');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.add('-translate-y-10', 'opacity-0');
    }, 3500);
}
