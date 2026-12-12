// ==========================================
// KT RENT CAR - Configuration
// ==========================================

const APP_CONFIG = {
    /**
     * วาง Web App URL ที่ได้จากการ Deploy Google Apps Script (ลงท้ายด้วย /exec)
     * หากเว้นว่างไว้ ('') ระบบจะทำงานในโหมดทดสอบ (Demo) โดยเก็บข้อมูลลง localStorage ในเครื่องนี้แทน
     */
    APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbwMS6SHUs80-4hkgzdHMrr6bCVm6o_Jdoi7QAaMhkjkPhGcK8h9QtSw1V203xCghfoB/exec',

    /**
     * รหัส PIN เริ่มต้นสำหรับโหมดทดสอบ (เมื่อยังไม่ได้เชื่อม Google Apps Script)
     * หากเชื่อม Google Apps Script แล้ว ระบบจะตรวจสอบรหัสจากตัวแปร ADMIN_PIN ใน Code.gs แทน
     */
    DEMO_ADMIN_PIN: '1234',

    /**
     * ชื่อ key สำหรับเก็บข้อมูลใน localStorage (โหมดทดสอบ)
     */
    LOCAL_STORAGE_KEY: 'kt_rent_car_bookings_v1'
};
