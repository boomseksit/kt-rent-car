// ==========================================
// KT RENT CAR - Booking API Layer
// รองรับทั้ง Google Apps Script (ออนไลน์ข้ามเครื่อง) และ localStorage (โหมดทดสอบ)
// ==========================================

const BookingAPI = (() => {
    function isCloudEnabled() {
        return Boolean(APP_CONFIG.APPS_SCRIPT_URL && APP_CONFIG.APPS_SCRIPT_URL.trim());
    }

    function getApiUrl() {
        const url = APP_CONFIG.APPS_SCRIPT_URL.trim();
        if (url.includes('/macros/library/')) {
            throw new Error('ลิงก์ใน config.js เป็นลิงก์ Library กรุณา Deploy เป็น "Web app" แล้วใช้ลิงก์ที่ลงท้ายด้วย /exec');
        }
        if (!url.endsWith('/exec')) {
            throw new Error('ลิงก์ Web App URL ใน config.js ต้องลงท้ายด้วย /exec');
        }
        return url;
    }

    // ---------- LocalStorage Fallback (โหมดทดสอบ) ----------
    function readLocalBookings() {
        try {
            const raw = localStorage.getItem(APP_CONFIG.LOCAL_STORAGE_KEY);
            if (!raw) {
                localStorage.setItem(APP_CONFIG.LOCAL_STORAGE_KEY, JSON.stringify(initialBookingsData));
                return [...initialBookingsData];
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (err) {
            return [...initialBookingsData];
        }
    }

    function writeLocalBookings(list) {
        localStorage.setItem(APP_CONFIG.LOCAL_STORAGE_KEY, JSON.stringify(list));
    }

    function wrapFetchError(err) {
        if (err && err.message === 'Failed to fetch') {
            if (window.location.protocol === 'file:') {
                return new Error('เปิดไฟล์แบบ file:/// โดยตรงอาจถูกเบราว์เซอร์บล็อก CORS กรุณาเปิดผ่าน Local Server (เช่น Live Server) หรือ GitHub Pages');
            }
            return new Error('เชื่อมต่อ Google Apps Script ไม่สำเร็จ (ตรวจสอบ URL หรือลองกด Ctrl+F5 ล้าง Cache)');
        }
        return err;
    }

    // ---------- Google Apps Script HTTP Helpers ----------
    async function postToAppsScript(payload) {
        let res;
        try {
            res = await fetch(getApiUrl(), {
                method: 'POST',
                headers: {
                    'Content-Type': 'text/plain;charset=utf-8'
                },
                body: JSON.stringify(payload)
            });
        } catch (err) {
            throw wrapFetchError(err);
        }

        if (!res.ok) {
            throw new Error(`เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ (HTTP ${res.status})`);
        }

        const data = await res.json();
        if (!data.ok) {
            throw new Error(data.error || 'เกิดข้อผิดพลาดจาก Google Apps Script');
        }
        return data;
    }

    // ---------- Public API (หน้าบ้านลูกค้า) ----------
    async function fetchPublicBookings() {
        if (!isCloudEnabled()) {
            return readLocalBookings().map(b => ({
                id: b.id,
                carId: b.carId,
                startDate: b.startDate,
                endDate: b.endDate,
                status: b.status
            }));
        }

        let res;
        try {
            res = await fetch(getApiUrl(), { method: 'GET' });
        } catch (err) {
            throw wrapFetchError(err);
        }
        if (!res.ok) {
            throw new Error(`โหลดข้อมูลคิวรถไม่สำเร็จ (HTTP ${res.status})`);
        }
        const data = await res.json();
        if (!data.ok) {
            throw new Error(data.error || 'ไม่สามารถอ่านข้อมูลจาก Google Sheets ได้');
        }
        return data.bookings || [];
    }

    async function createBooking({ carId, customerName, customerPhone, startDate, endDate }) {
        if (!isCloudEnabled()) {
            const list = readLocalBookings();
            const overlap = list.some(b =>
                b.carId === carId &&
                startDate <= b.endDate &&
                endDate >= b.startDate
            );
            if (overlap) {
                throw new Error('ช่วงวันที่เลือกมีคิว "จองแล้ว" คั่นกลางอยู่ กรุณาเลือกใหม่ครับ');
            }

            const newBooking = {
                id: 'BK-' + Math.floor(1000 + Math.random() * 9000),
                carId,
                customerName,
                customerPhone,
                startDate,
                endDate,
                status: 'รอยืนยัน/ติดต่อกลับ'
            };
            list.unshift(newBooking);
            writeLocalBookings(list);
            return newBooking;
        }

        const data = await postToAppsScript({
            action: 'create',
            carId,
            customerName,
            customerPhone,
            startDate,
            endDate
        });
        return data.booking;
    }

    // ---------- Admin API (หน้าหลังบ้านเจ้าของร้าน) ----------
    async function fetchAdminBookings(pin) {
        if (!isCloudEnabled()) {
            if (String(pin || '') !== APP_CONFIG.DEMO_ADMIN_PIN) {
                throw new Error('รหัส PIN ไม่ถูกต้อง (โหมดทดสอบใช้รหัส 1234)');
            }
            return readLocalBookings();
        }

        const data = await postToAppsScript({
            action: 'adminList',
            pin
        });
        return data.bookings || [];
    }

    async function confirmBooking(id, pin) {
        if (!isCloudEnabled()) {
            if (String(pin || '') !== APP_CONFIG.DEMO_ADMIN_PIN) {
                throw new Error('รหัส PIN ไม่ถูกต้อง');
            }
            const list = readLocalBookings();
            const target = list.find(b => b.id === id);
            if (target) {
                target.status = 'ยืนยันคิวแล้ว';
                writeLocalBookings(list);
            }
            return true;
        }

        await postToAppsScript({ action: 'confirm', id, pin });
        return true;
    }

    async function deleteBooking(id, pin) {
        if (!isCloudEnabled()) {
            if (String(pin || '') !== APP_CONFIG.DEMO_ADMIN_PIN) {
                throw new Error('รหัส PIN ไม่ถูกต้อง');
            }
            const list = readLocalBookings().filter(b => b.id !== id);
            writeLocalBookings(list);
            return true;
        }

        await postToAppsScript({ action: 'delete', id, pin });
        return true;
    }

    return {
        isCloudEnabled,
        fetchPublicBookings,
        createBooking,
        fetchAdminBookings,
        confirmBooking,
        deleteBooking
    };
})();
