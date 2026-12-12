// ==========================================
// KT RENT CAR - Booking & Fleet API Layer
// รองรับทั้ง Google Apps Script (3 Sheets) และ localStorage (โหมดทดสอบ)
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

    function wrapFetchError(err) {
        if (err && err.message === 'Failed to fetch') {
            if (window.location.protocol === 'file:') {
                return new Error('เปิดไฟล์แบบ file:/// โดยตรงอาจถูกเบราว์เซอร์บล็อก CORS กรุณาเปิดผ่าน Local Server (เช่น Live Server) หรือ GitHub Pages');
            }
            return new Error('เชื่อมต่อ Google Apps Script ไม่สำเร็จ (ตรวจสอบ URL หรือลองกด Ctrl+F5 ล้าง Cache)');
        }
        return err;
    }

    // ---------- LocalStorage Fallback (โหมดทดสอบ) ----------
    function readLocalCars() {
        try {
            const raw = localStorage.getItem(APP_CONFIG.LOCAL_STORAGE_CARS_KEY);
            if (!raw) {
                localStorage.setItem(APP_CONFIG.LOCAL_STORAGE_CARS_KEY, JSON.stringify(defaultCarsData));
                return [...defaultCarsData];
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [...defaultCarsData];
        } catch (err) {
            return [...defaultCarsData];
        }
    }

    function writeLocalCars(list) {
        localStorage.setItem(APP_CONFIG.LOCAL_STORAGE_CARS_KEY, JSON.stringify(list));
    }

    function readLocalBookings() {
        try {
            const raw = localStorage.getItem(APP_CONFIG.LOCAL_STORAGE_BOOKINGS_KEY);
            if (!raw) {
                localStorage.setItem(APP_CONFIG.LOCAL_STORAGE_BOOKINGS_KEY, JSON.stringify(initialBookingsData));
                return [...initialBookingsData];
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (err) {
            return [...initialBookingsData];
        }
    }

    function writeLocalBookings(list) {
        localStorage.setItem(APP_CONFIG.LOCAL_STORAGE_BOOKINGS_KEY, JSON.stringify(list));
    }

    function verifyDemoAdmin(username, password) {
        if (String(username || '').trim() !== APP_CONFIG.DEMO_ADMIN_USER ||
            String(password || '') !== APP_CONFIG.DEMO_ADMIN_PASS) {
            throw new Error(`ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (โหมดทดสอบ: ${APP_CONFIG.DEMO_ADMIN_USER} / ${APP_CONFIG.DEMO_ADMIN_PASS})`);
        }
        return { username: APP_CONFIG.DEMO_ADMIN_USER, display_name: 'เจ้าของร้าน (Demo)', role: 'owner' };
    }

    // ---------- Google Apps Script HTTP Helper ----------
    async function postToAppsScript(payload) {
        let res;
        try {
            res = await fetch(getApiUrl(), {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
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
    async function fetchPublicData() {
        if (!isCloudEnabled()) {
            const cars = readLocalCars().filter(c => c.status === 'พร้อมให้เช่า');
            const bookings = readLocalBookings()
                .filter(b => b.status === 'Pending' || b.status === 'Confirmed')
                .map(b => ({
                    booking_id: b.booking_id,
                    car_id: b.car_id,
                    start_date: b.start_date,
                    end_date: b.end_date,
                    status: b.status
                }));
            return { cars, bookings };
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
        return {
            cars: data.cars || [],
            bookings: data.bookings || []
        };
    }

    async function createBooking({ car_id, customer_name, customer_phone, start_date, end_date }) {
        if (!isCloudEnabled()) {
            const cars = readLocalCars();
            const car = cars.find(c => c.car_id === car_id);
            if (!car || car.status !== 'พร้อมให้เช่า') {
                throw new Error('รถรุ่นนี้ไม่พร้อมให้เช่าในขณะนี้');
            }

            const list = readLocalBookings();
            const overlap = list.some(b =>
                b.car_id === car_id &&
                (b.status === 'Pending' || b.status === 'Confirmed') &&
                start_date <= b.end_date &&
                end_date >= b.start_date
            );
            if (overlap) {
                throw new Error('ขออภัย ช่วงวันที่เลือกมีคิวจองอยู่แล้ว กรุณาเลือกวันใหม่ครับ');
            }

            const total_days = calculateDays(start_date, end_date);
            const total_price = total_days * car.price_per_day;
            const newBooking = {
                booking_id: 'BK-' + Math.floor(1000 + Math.random() * 9000),
                car_id,
                customer_name,
                customer_phone,
                start_date,
                end_date,
                total_days,
                total_price,
                status: 'Pending',
                created_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
            };
            list.unshift(newBooking);
            writeLocalBookings(list);
            return newBooking;
        }

        const data = await postToAppsScript({
            action: 'create',
            car_id,
            customer_name,
            customer_phone,
            start_date,
            end_date
        });
        return data.booking;
    }

    // ---------- Admin API (หน้าหลังบ้านเจ้าของร้าน) ----------
    async function fetchAdminDashboard(username, password) {
        if (!isCloudEnabled()) {
            const admin = verifyDemoAdmin(username, password);
            return {
                admin,
                cars: readLocalCars(),
                bookings: readLocalBookings()
            };
        }

        const data = await postToAppsScript({
            action: 'adminDashboard',
            username,
            password
        });
        return {
            admin: data.admin,
            cars: data.cars || [],
            bookings: data.bookings || []
        };
    }

    async function adminCreateBooking(auth, bookingPayload) {
        if (!isCloudEnabled()) {
            verifyDemoAdmin(auth.username, auth.password);
            const cars = readLocalCars();
            const car = cars.find(c => c.car_id === bookingPayload.car_id);
            if (!car) throw new Error('ไม่พบรุ่นรถที่เลือก');

            const list = readLocalBookings();
            const overlap = list.some(b =>
                b.car_id === bookingPayload.car_id &&
                (b.status === 'Pending' || b.status === 'Confirmed') &&
                bookingPayload.start_date <= b.end_date &&
                bookingPayload.end_date >= b.start_date
            );
            if (overlap) {
                throw new Error('ช่วงวันที่เลือกมีคิวจองอยู่แล้ว');
            }

            const total_days = calculateDays(bookingPayload.start_date, bookingPayload.end_date);
            const total_price = bookingPayload.total_price !== '' && bookingPayload.total_price !== undefined
                ? Number(bookingPayload.total_price)
                : total_days * car.price_per_day;

            const newBooking = {
                booking_id: 'BK-' + Math.floor(1000 + Math.random() * 9000),
                car_id: bookingPayload.car_id,
                customer_name: bookingPayload.customer_name,
                customer_phone: bookingPayload.customer_phone || '-',
                start_date: bookingPayload.start_date,
                end_date: bookingPayload.end_date,
                total_days,
                total_price,
                status: bookingPayload.status || 'Confirmed',
                created_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
            };
            list.unshift(newBooking);
            writeLocalBookings(list);
            return newBooking;
        }

        const data = await postToAppsScript({
            action: 'adminCreateBooking',
            username: auth.username,
            password: auth.password,
            ...bookingPayload
        });
        return data.booking;
    }

    async function updateBookingStatus(auth, booking_id, status) {
        if (!isCloudEnabled()) {
            verifyDemoAdmin(auth.username, auth.password);
            const list = readLocalBookings();
            const target = list.find(b => b.booking_id === booking_id);
            if (target) {
                target.status = status;
                writeLocalBookings(list);
            }
            return true;
        }

        await postToAppsScript({
            action: 'updateBookingStatus',
            username: auth.username,
            password: auth.password,
            booking_id,
            status
        });
        return true;
    }

    async function deleteBooking(auth, booking_id) {
        if (!isCloudEnabled()) {
            verifyDemoAdmin(auth.username, auth.password);
            const list = readLocalBookings().filter(b => b.booking_id !== booking_id);
            writeLocalBookings(list);
            return true;
        }

        await postToAppsScript({
            action: 'deleteBooking',
            username: auth.username,
            password: auth.password,
            booking_id
        });
        return true;
    }

    async function saveCar(auth, car) {
        if (!isCloudEnabled()) {
            verifyDemoAdmin(auth.username, auth.password);
            const list = readLocalCars();
            const car_id = (car.car_id || '').trim() || ('car-' + Date.now());
            const normalized = {
                car_id,
                brand: car.brand || '',
                model_name: car.model_name,
                plate_number: car.plate_number || '',
                price_per_day: Number(car.price_per_day) || 0,
                image_url: car.image_url || `https://placehold.co/600x360/e2e8f0/0f172a?text=${encodeURIComponent(car.model_name)}`,
                status: car.status === 'ส่งซ่อม' ? 'ส่งซ่อม' : 'พร้อมให้เช่า'
            };

            const idx = list.findIndex(c => c.car_id === car_id);
            if (idx >= 0) {
                list[idx] = normalized;
            } else {
                list.push(normalized);
            }
            writeLocalCars(list);
            return normalized;
        }

        await postToAppsScript({
            action: 'saveCar',
            username: auth.username,
            password: auth.password,
            car
        });
        return true;
    }

    async function deleteCar(auth, car_id) {
        if (!isCloudEnabled()) {
            verifyDemoAdmin(auth.username, auth.password);
            writeLocalCars(readLocalCars().filter(c => c.car_id !== car_id));
            return true;
        }

        await postToAppsScript({
            action: 'deleteCar',
            username: auth.username,
            password: auth.password,
            car_id
        });
        return true;
    }

    return {
        isCloudEnabled,
        fetchPublicData,
        createBooking,
        fetchAdminDashboard,
        adminCreateBooking,
        updateBookingStatus,
        deleteBooking,
        saveCar,
        deleteCar
    };
})();
