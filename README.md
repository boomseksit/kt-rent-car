# KT Rent Car - ระบบเช็กคิวและจองรถเช่าออนไลน์

เว็บแอปพลิเคชันเช็กคิวรถเช่ารายเดือน แยกหน้าสำหรับ **ลูกค้า (`index.html`)** และ **เจ้าของร้าน (`admin.html`)** เชื่อมต่อ **Google Sheets + Google Apps Script** พร้อมฐานข้อมูล 3 ตาราง, ป้องกันจองซ้อนฝั่ง Server, สถานะ 3 ระดับ, จัดการรถ (CRUD) และแจ้งเตือนผ่าน Telegram / LINE

## โครงสร้างฐานข้อมูล (Google Sheets 3 ตารางหลัก)

ระบบใน [`docs/google-apps-script/Code.gs`](docs/google-apps-script/Code.gs) จะสร้างทั้ง 3 ชีตให้อัตโนมัติเมื่อมีการเรียกใช้งานครั้งแรก:

1. **`Cars`**: `car_id`, `brand`, `model_name`, `plate_number`, `price_per_day`, `image_url`, `status` (`พร้อมให้เช่า` / `ส่งซ่อม`)
2. **`Bookings`**: `booking_id`, `car_id`, `customer_name`, `customer_phone`, `start_date`, `end_date`, `total_days`, `total_price`, `status` (`Pending` / `Confirmed` / `Cancelled`), `created_at`
3. **`Admins`**: `username`, `password`, `display_name`, `role` (บัญชีเริ่มต้น: `admin` / `11111111`)

## ฟีเจอร์หลัก

- **ป้องกันคิวซ้อนฝั่ง Server**: ใช้ `LockService` และตรวจสอบช่วงวันทับซ้อนกับคิวที่สถานะเป็น `Pending` หรือ `Confirmed`
- **สถานะคิว 3 ระดับ**:
  - `Pending`: ล็อกวันชั่วคราวทันทีเมื่อลูกค้ากรอกจอง (ป้าย "รอยืนยัน / Pending")
  - `Confirmed`: แอดมินยืนยันแล้ว (ป้าย "จองแล้ว / Booked")
  - `Cancelled`: ยกเลิกคิวและคืนสถานะวันนั้นให้กลับมาว่างอัตโนมัติ
- **ระบบหลังบ้าน (`admin.html`)**:
  - ล็อกอินด้วย `Username` และ `Password` จากชีต `Admins`
  - **จัดการคิวจอง**: ค้นหาจากชื่อ/เบอร์โทร/รหัสจอง, กรองตามรุ่นรถและสถานะ, ยืนยัน/ยกเลิก/ลบ และ **ล็อกคิวหน้าร้าน / ปิดคิวซ่อมบำรุง (Manual Block)**
  - **จัดการรถยนต์ (CRUD Cars)**: เพิ่มรถใหม่, แก้ไขราคา/ทะเบียน/รูปภาพ, สลับสถานะ `พร้อมให้เช่า` / `ส่งซ่อม`
- **แจ้งเตือนอัตโนมัติ**: รองรับ **Telegram Bot** และ **LINE Messaging API** เมื่อมีลูกค้าจองคิวใหม่

## โครงสร้างไฟล์

```text
KT-RENT-CAR/
├── .github/workflows/deploy-pages.yml
├── assets/
│   ├── css/styles.css
│   ├── images/.gitkeep
│   └── js/
│       ├── config.js       # ตั้งค่า Web App URL ของ Google Apps Script
│       ├── data.js         # ข้อมูลเริ่มต้นและฟังก์ชันกลาง
│       ├── api.js          # เชื่อมต่อ Google Apps Script + โหมดทดสอบ localStorage
│       ├── customer.js     # หน้าบ้านสำหรับลูกค้า
│       └── admin.js        # หน้าหลังบ้านสำหรับเจ้าของร้าน
├── docs/google-apps-script/
│   └── Code.gs             # โค้ด Google Apps Script Backend
├── index.html              # หน้าปฏิทินลูกค้า (ซ่อนเมนูหลังบ้าน)
├── admin.html              # หน้าจัดการหลังบ้าน
└── README.md
```

## วิธีติดตั้งและอัปเดต Google Apps Script

1. เปิด Google Sheets แล้วเข้า **Extensions > Apps Script** *(หรือสร้างที่ `script.google.com` แล้วนำ Spreadsheet ID มาใส่ใน `SPREADSHEET_ID`)*
2. นำโค้ดทั้งหมดจาก [`docs/google-apps-script/Code.gs`](docs/google-apps-script/Code.gs) ไปวางทับ
3. *(ทางเลือก)* ใส่ Token สำหรับแจ้งเตือนใน `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` หรือ `LINE_CHANNEL_ACCESS_TOKEN` / `LINE_TARGET_ID`
4. กด **Save** แล้วไปที่ **Deploy > Manage deployments > Edit (รูปดินสอ) > Version: New version > Deploy**
5. ตรวจสอบว่า Web App URL (ลงท้ายด้วย `/exec`) ตรงกับใน [`assets/js/config.js`](assets/js/config.js)
6. แนะนำให้เปลี่ยนรหัสผ่านในแท็บ `Admins` ของ Google Sheets ทันทีหลังเริ่มใช้งานจริง
