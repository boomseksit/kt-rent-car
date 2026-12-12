# KT Rent Car - ระบบเช็กคิวและจองรถเช่าออนไลน์

เว็บแอปพลิเคชันสำหรับเช็กคิวรถเช่ารายเดือนแบบปฏิทินโปสเตอร์ พร้อมระบบกดเลือกวันจองและหน้าหลังบ้าน (Admin View) สำหรับจัดการคิวรถ

## โครงสร้างโปรเจกต์

```text
KT-RENT-CAR/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml   # GitHub Actions สำหรับ deploy ขึ้น GitHub Pages อัตโนมัติ
├── assets/
│   ├── css/
│   │   └── styles.css         # สไตล์เพิ่มเติมของหน้าเว็บและป้าย "จองแล้ว Booked"
│   ├── images/                # โฟลเดอร์เก็บรูปภาพรถเช่า (ถ้าใช้รูปในเครื่อง)
│   └── js/
│       ├── data.js            # ข้อมูลรุ่นรถ ราคา และข้อมูลจองตัวอย่าง
│       └── app.js             # ลอจิกปฏิทิน การจองคิว และหน้าหลังบ้าน
├── .editorconfig              # ตั้งค่ารูปแบบการเขียนโค้ดให้ตรงกัน
├── .gitignore                 # ไฟล์ที่ไม่ต้องการนำขึ้น Git
├── index.html                 # หน้าหลักของเว็บไซต์
└── README.md                  # เอกสารแนะนำโปรเจกต์
```

## ความสามารถหลัก

- **ตารางคิวรถแบบปฏิทินรายเดือน (Customer View)**:
  - เลือกรุ่นรถเพื่อดูคิวว่างและราคาเช่าต่อวัน
  - แสดงป้ายแสตมป์ **"จองแล้ว Booked"** บนวันที่ถูกจองแล้ว
  - เลือกช่วงวันรับ-คืนรถ พร้อมคำนวณจำนวนวันและยอดรวมอัตโนมัติ
  - ป้องกันการเลือกช่วงวันที่คร่อมคิวที่ถูกจองไปแล้ว
- **หน้าหลังบ้าน (Admin View)**:
  - ดูรายการจองทั้งหมดพร้อมเบอร์โทรลูกค้า
  - กด **ยืนยันคิว** หรือ **ลบคิว** และอัปเดตสถานะบนปฏิทินทันที

## วิธีใช้งานบนเครื่อง (Local)

สามารถเปิดไฟล์ `index.html` ด้วยเบราว์เซอร์ได้ทันที หรือรันผ่าน Local Server เช่น:

```bash
# ใช้ Python
python -m http.server 8080

# หรือใช้ Node.js (npx)
npx serve .
```

## การปรับแต่งข้อมูลรถและเบอร์ติดต่อ

- **เพิ่ม/แก้ไขรุ่นรถและราคา**: แก้ไขตัวแปร `carsData` ในไฟล์ [`assets/js/data.js`](assets/js/data.js)
- **เปลี่ยนรูปภาพรถ**: นำรูปไปวางใน `assets/images/` แล้วแก้ค่า `image` ใน `carsData` (เช่น `'assets/images/xpander.jpg'`)
- **แก้ไขเบอร์โทรติดต่อร้าน**: แก้ไขส่วนท้ายของโปสเตอร์ในไฟล์ [`index.html`](index.html)

## การนำขึ้น GitHub และ GitHub Pages

```bash
git init
git add .
git commit -m "Initial commit: KT Rent Car booking calendar"
git branch -M main
git remote add origin https://github.com/<username>/<repo-name>.git
git push -u origin main
```

หากต้องการเปิดเว็บไซต์ผ่าน GitHub Pages ให้เข้าไปที่ **Settings > Pages** ใน Repository บน GitHub แล้วเลือก Source เป็น **GitHub Actions** (รองรับไฟล์ `.github/workflows/deploy-pages.yml` ที่เตรียมไว้ให้แล้ว)
