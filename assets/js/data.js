// ==========================================
// ข้อมูลรถเช่าและข้อมูลตัวอย่างการจองเริ่มต้น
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

// รายการรถเช่าในร้าน
const carsData = [
    {
        id: 'car-xpander',
        brand: 'Mitsubishi',
        name: 'Mitsubishi Xpander 2021',
        pricePerDay: 1300,
        image: 'https://placehold.co/600x360/f8fafc/0f172a?text=Mitsubishi+Xpander+2021'
    },
    {
        id: 'car-yaris',
        brand: 'Toyota',
        name: 'Toyota Yaris Ativ 2024',
        pricePerDay: 900,
        image: 'https://placehold.co/600x360/e2e8f0/0f172a?text=Toyota+Yaris+Ativ+2024'
    },
    {
        id: 'car-city',
        brand: 'Honda',
        name: 'Honda City Hatchback RS',
        pricePerDay: 1000,
        image: 'https://placehold.co/600x360/dbeafe/1e3a8a?text=Honda+City+RS'
    },
    {
        id: 'car-fortuner',
        brand: 'Toyota',
        name: 'Toyota Fortuner Leader',
        pricePerDay: 2200,
        image: 'https://placehold.co/600x360/fef3c7/78350f?text=Toyota+Fortuner'
    }
];

const now = new Date();
const currentYear = now.getFullYear();
const currentMonth = now.getMonth();

// ข้อมูลการจองตัวอย่างในเดือนปัจจุบัน
const initialBookingsData = [
    {
        id: 'BK-101',
        carId: 'car-xpander',
        customerName: 'คุณวิชัย (จองเต็มช่วงสิ้นเดือน)',
        customerPhone: '0891234567',
        startDate: formatDateYMD(currentYear, currentMonth, 26),
        endDate: formatDateYMD(currentYear, currentMonth, 31),
        status: 'ยืนยันคิวแล้ว'
    },
    {
        id: 'BK-102',
        carId: 'car-yaris',
        customerName: 'คุณพลอย',
        customerPhone: '0869876543',
        startDate: formatDateYMD(currentYear, currentMonth, 15),
        endDate: formatDateYMD(currentYear, currentMonth, 17),
        status: 'ยืนยันคิวแล้ว'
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
