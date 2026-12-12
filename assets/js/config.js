// ==========================================
// KT RENT CAR - Configuration
// ==========================================

const APP_CONFIG = {
    /**
     * Web App URL ที่ได้จากการ Deploy Google Apps Script (ลงท้ายด้วย /exec)
     * หากเว้นว่างไว้ ('') ระบบจะทำงานในโหมดทดสอบ (Demo) โดยเก็บข้อมูลลง localStorage ในเครื่องนี้แทน
     */
    APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbwdsbVKMBKwyBG6yC3NlBdaJo-jYXk2BYSxoV-9vrwe1mp6oATVLj-9vF68FPTQA0_dSA/exec',

    /**
     * บัญชีผู้ดูแลเริ่มต้นสำหรับโหมดทดสอบ (เมื่อยังไม่ได้เชื่อม Google Apps Script)
     * หากเชื่อม Google Apps Script แล้ว ระบบจะตรวจสอบ Username / Password จากชีต Admins
     */
    DEMO_ADMIN_USER: 'admin',
    DEMO_ADMIN_PASS: '11111111',

    /**
     * ชื่อ key สำหรับเก็บข้อมูลใน localStorage (โหมดทดสอบ)
     */
    LOCAL_STORAGE_CARS_KEY: 'kt_rent_car_cars_v2',
    LOCAL_STORAGE_BOOKINGS_KEY: 'kt_rent_car_bookings_v2'
};
