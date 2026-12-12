# KT Rent Car - ระบบเช็กคิวและจองรถเช่าออนไลน์

เว็บแอปพลิเคชันสำหรับเช็กคิวรถเช่ารายเดือนแบบปฏิทินโปสเตอร์ แยกหน้าสำหรับ **ลูกค้า (Frontend)** และ **เจ้าของร้าน (Admin)** ออกจากกันอย่างชัดเจน พร้อมรองรับการเชื่อมต่อ **Google Sheets (ผ่าน Google Apps Script)** ฟรีเพื่อซิงก์คิวข้ามเครื่อง

## โครงสร้างโปรเจกต์

```text
KT-RENT-CAR/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml         # GitHub Actions สำหรับ deploy ขึ้น GitHub Pages
├── assets/
│   ├── css/
│   │   └── styles.css               # สไตล์เพิ่มเติมของหน้าเว็บ
│   ├── images/                      # โฟลเดอร์เก็บรูปภาพรถเช่า
│   └── js/
│       ├── config.js                # ตั้งค่า Web App URL ของ Google Apps Script
│       ├── data.js                  # ข้อมูลรุ่นรถ ราคา และฟังก์ชันกลาง
│       ├── api.js                   # ตัวกลางเชื่อมต่อ Google Apps Script + โหมดทดสอบ localStorage
│       ├── customer.js              # ลอจิกหน้าบ้านสำหรับลูกค้า
│       └── admin.js                 # ลอจิกหน้าหลังบ้านสำหรับเจ้าของร้าน
├── docs/
│   └── google-apps-script/
│       └── Code.gs                  # โค้ด Backend สำหรับนำไปวางใน Google Apps Script
├── .editorconfig                    # ตั้งค่ารูปแบบการเขียนโค้ดให้ตรงกัน
├── .gitignore                       # ไฟล์ที่ไม่ต้องการนำขึ้น Git
├── index.html                       # หน้าบ้านสำหรับลูกค้า (ซ่อนปุ่มหลังบ้าน)
├── admin.html                       # หน้าหลังบ้านสำหรับเจ้าของร้าน (ล็อกอินด้วย PIN)
└── README.md                        # เอกสารแนะนำโปรเจกต์
```

## การแยกส่วนหน้าบ้านและหลังบ้าน

- **หน้าบ้าน (`index.html` + `assets/js/customer.js`)**:
  - แสดงปฏิทินเช็กคิวรถรายเดือนและฟอร์มจองสำหรับลูกค้า
  - ไม่มีปุ่มเข้าหลังบ้านให้ลูกค้าเห็น และดึงข้อมูลเฉพาะช่วงวันที่จองแล้วโดยไม่เปิดเผยชื่อ/เบอร์โทรลูกค้ารายอื่น
- **หลังบ้าน (`admin.html` + `assets/js/admin.js`)**:
  - เข้าใช้งานผ่านลิงก์ `/admin.html` โดยตรง พร้อมระบบกรอกรหัส PIN
  - ดูรายชื่อ/เบอร์โทรลูกค้า กด **ยืนยันคิว** หรือ **ลบคิว** และดูสรุปจำนวนคิว

## วิธีเชื่อมต่อ Google Sheets (ฟรี เพื่อซิงก์คิวข้ามเครื่อง)

1. สร้างไฟล์ **Google Sheets** ใหม่ใน Google Drive ของคุณ
2. เข้าเมนู **Extensions (ส่วนขยาย) > Apps Script** จากในไฟล์ Google Sheets นั้นโดยตรง *(หากสร้างสคริปต์ที่ `script.google.com` โดยตรง ให้นำ Spreadsheet ID จาก URL มาใส่ในตัวแปร `SPREADSHEET_ID` ใน `Code.gs`)*
3. ลบโค้ดเดิมทั้งหมด แล้วนำโค้ดจากไฟล์ [`docs/google-apps-script/Code.gs`](docs/google-apps-script/Code.gs) ไปวาง
4. แก้ค่า `ADMIN_PIN` ใน `Code.gs` จาก `'1234'` เป็นรหัสผ่านหลังบ้านที่ต้องการ แล้วกดบันทึก (Save)
5. กด **Deploy > New deployment**:
   - **Select type**: `Web app`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
   - กด **Deploy** แล้วอนุญาตสิทธิ์การเข้าถึง Google Sheets
6. คัดลอก **Web app URL** (ลงท้ายด้วย `/exec`) มาวางในไฟล์ [`assets/js/config.js`](assets/js/config.js) ตรง `APPS_SCRIPT_URL`
7. หากยังไม่ใส่ `APPS_SCRIPT_URL` ระบบจะทำงานใน **โหมดทดสอบ (`localStorage`)** ให้อัตโนมัติ (PIN เริ่มต้น `1234`)

## วิธีรันทดสอบบนเครื่อง (Local)

```bash
# ใช้ Python
python -m http.server 8080

# หรือใช้ Node.js
npx serve .
```

- หน้าลูกค้า: `http://localhost:8080/index.html`
- หน้าหลังบ้าน: `http://localhost:8080/admin.html`

## การอัปเดตโค้ดขึ้น GitHub

```bash
git add .
git commit -m "Split customer and admin views with Google Sheets integration"
git push
```
