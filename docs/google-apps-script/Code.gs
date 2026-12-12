/**
 * KT RENT CAR - Google Apps Script Backend
 * วิธีใช้งาน:
 * 1. เปิด Google Sheets ที่ต้องการใช้เก็บคิวจองรถ
 * 2. ไปที่เมนู Extensions (ส่วนขยาย) > Apps Script
 * 3. ลบโค้ดเดิมทั้งหมด แล้ววางโค้ดนี้ลงไป
 * 4. แก้ไขค่า ADMIN_PIN ด้านล่างให้เป็นรหัสผ่านของคุณ
 * 5. กด Deploy > New deployment > เลือกประเภท Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. คัดลอก Web app URL ไปใส่ในไฟล์ assets/js/config.js
 */

const SHEET_NAME = 'Bookings';
const ADMIN_PIN = '1234'; // <-- เปลี่ยนรหัสผ่านหลังบ้านตรงนี้ก่อน Deploy
/**
 * กรณีสร้างโปรเจกต์ที่ script.google.com โดยตรง (ไม่ได้เปิดผ่านเมนู Extensions > Apps Script ใน Google Sheets)
 * ให้นำ ID จาก URL ของ Google Sheets (ส่วนที่อยู่ระหว่าง /d/ และ /edit) มาวางในเครื่องหมายคำพูดด้านล่าง
 * ตัวอย่าง: '1AbCdEfGhIjKlMnOpQrStUvWxYz1234567890'
 * หากสร้างจากในไฟล์ Google Sheets โดยตรง สามารถเว้นว่าง '' ไว้ได้
 */
const SPREADSHEET_ID = '';

/**
 * เตรียมชีต Bookings และหัวตารางอัตโนมัติหากยังไม่มี
 */
function getOrCreateSheet_() {
  const sheetId = String(SPREADSHEET_ID || '').trim();
  const ss = sheetId
    ? SpreadsheetApp.openById(sheetId)
    : SpreadsheetApp.getActiveSpreadsheet();

  if (!ss) {
    throw new Error(
      'ไม่พบ Google Sheets (กรุณาเปิด Apps Script จากเมนู Extensions > Apps Script ในไฟล์ชีต หรือใส่ SPREADSHEET_ID ใน Code.gs แล้ว Deploy ใหม่)'
    );
  }

  let sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow([
      'id',
      'carId',
      'customerName',
      'customerPhone',
      'startDate',
      'endDate',
      'status',
      'createdAt'
    ]);
    sheet.setFrozenRows(1);
  }

  return sheet;
}

/**
 * แปลงค่าวันที่จาก Google Sheets ให้เป็นรูปแบบ YYYY-MM-DD เสมอ
 */
function normalizeDateValue_(value) {
  if (!value) return '';
  if (value instanceof Date) {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return String(value).trim().replace(/^'/, '');
}

/**
 * แปลงค่าเบอร์โทรไม่ให้เลข 0 นำหน้าหายไป
 */
function normalizePhoneValue_(value) {
  if (!value) return '';
  return String(value).trim().replace(/^'/, '');
}

/**
 * อ่านรายการจองทั้งหมดจากชีต
 */
function readAllBookings_() {
  const sheet = getOrCreateSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];

  const rows = sheet.getRange(2, 1, lastRow - 1, 8).getValues();
  return rows
    .filter(row => row[0])
    .map(row => ({
      id: String(row[0]),
      carId: String(row[1]),
      customerName: String(row[2]),
      customerPhone: normalizePhoneValue_(row[3]),
      startDate: normalizeDateValue_(row[4]),
      endDate: normalizeDateValue_(row[5]),
      status: String(row[6]),
      createdAt: row[7] ? String(row[7]) : ''
    }))
    .reverse(); // แสดงรายการล่าสุดก่อน
}

/**
 * ส่งผลลัพธ์ JSON กลับไปยังหน้าเว็บ
 */
function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * เช็กว่าช่วงวันที่ซ้อนทับกับคิวที่มีอยู่แล้วหรือไม่
 */
function hasDateOverlap_(carId, startDate, endDate, bookings) {
  return bookings.some(b =>
    b.carId === carId &&
    startDate <= b.endDate &&
    endDate >= b.startDate
  );
}

/**
 * GET: สำหรับหน้าบ้าน (ลูกค้า) ดึงคิวที่ไม่เปิดเผยข้อมูลส่วนตัว (ไม่ส่งชื่อ/เบอร์โทร)
 */
function doGet() {
  try {
    const bookings = readAllBookings_().map(b => ({
      id: b.id,
      carId: b.carId,
      startDate: b.startDate,
      endDate: b.endDate,
      status: b.status
    }));

    return jsonResponse_({
      ok: true,
      bookings: bookings
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err.message
    });
  }
}

/**
 * POST: รองรับการจองจากหน้าบ้าน และคำสั่งจัดการจากหลังบ้าน (ตรวจสอบ PIN)
 * หมายเหตุ: หน้าเว็บส่งด้วย Content-Type: text/plain เพื่อเลี่ยงปัญหา CORS preflight
 */
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const action = body.action;

    if (action === 'create') {
      return handleCreateBooking_(body);
    }

    if (action === 'adminList') {
      if (String(body.pin || '') !== ADMIN_PIN) {
        return jsonResponse_({ ok: false, error: 'รหัสผ่านหลังบ้านไม่ถูกต้อง' });
      }
      return jsonResponse_({
        ok: true,
        bookings: readAllBookings_()
      });
    }

    if (action === 'confirm') {
      if (String(body.pin || '') !== ADMIN_PIN) {
        return jsonResponse_({ ok: false, error: 'รหัสผ่านหลังบ้านไม่ถูกต้อง' });
      }
      return handleConfirmBooking_(body.id);
    }

    if (action === 'delete') {
      if (String(body.pin || '') !== ADMIN_PIN) {
        return jsonResponse_({ ok: false, error: 'รหัสผ่านหลังบ้านไม่ถูกต้อง' });
      }
      return handleDeleteBooking_(body.id);
    }

    return jsonResponse_({ ok: false, error: 'ไม่รู้จักคำสั่ง action: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

function handleCreateBooking_(body) {
  const carId = String(body.carId || '').trim();
  const customerName = String(body.customerName || '').trim();
  const customerPhone = String(body.customerPhone || '').trim();
  const startDate = normalizeDateValue_(body.startDate);
  const endDate = normalizeDateValue_(body.endDate || body.startDate);

  if (!carId || !customerName || !customerPhone || !startDate || !endDate) {
    return jsonResponse_({ ok: false, error: 'กรุณากรอกข้อมูลการจองให้ครบถ้วน' });
  }

  if (endDate < startDate) {
    return jsonResponse_({ ok: false, error: 'วันคืนรถต้องไม่น้อยกว่าวันรับรถ' });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const existing = readAllBookings_();
    if (hasDateOverlap_(carId, startDate, endDate, existing)) {
      return jsonResponse_({
        ok: false,
        error: 'ขออภัย ช่วงวันที่เลือกเพิ่งถูกจองไปแล้ว กรุณาเลือกวันใหม่ครับ'
      });
    }

    const sheet = getOrCreateSheet_();
    const id = 'BK-' + Math.floor(1000 + Math.random() * 9000);
    const createdAt = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');

    sheet.appendRow([
      id,
      carId,
      customerName,
      "'" + customerPhone,
      "'" + startDate,
      "'" + endDate,
      'รอยืนยัน/ติดต่อกลับ',
      createdAt
    ]);

    return jsonResponse_({
      ok: true,
      booking: {
        id: id,
        carId: carId,
        startDate: startDate,
        endDate: endDate,
        status: 'รอยืนยัน/ติดต่อกลับ'
      }
    });
  } finally {
    lock.releaseLock();
  }
}

function handleConfirmBooking_(id) {
  const sheet = getOrCreateSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return jsonResponse_({ ok: false, error: 'ไม่พบรายการจองนี้' });
  }

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) {
      sheet.getRange(i + 2, 7).setValue('ยืนยันคิวแล้ว');
      return jsonResponse_({ ok: true });
    }
  }

  return jsonResponse_({ ok: false, error: 'ไม่พบรายการจองรหัส ' + id });
}

function handleDeleteBooking_(id) {
  const sheet = getOrCreateSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return jsonResponse_({ ok: false, error: 'ไม่พบรายการจองนี้' });
  }

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) {
      sheet.deleteRow(i + 2);
      return jsonResponse_({ ok: true });
    }
  }

  return jsonResponse_({ ok: false, error: 'ไม่พบรายการจองรหัส ' + id });
}
