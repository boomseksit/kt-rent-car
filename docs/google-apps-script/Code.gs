/**
 * KT RENT CAR - Google Apps Script Backend (3 Sheets + Notifications)
 * ฐานข้อมูล 3 ตารางหลัก:
 * 1. Cars     (car_id, brand, model_name, plate_number, price_per_day, image_url, status)
 * 2. Bookings (booking_id, car_id, customer_name, customer_phone, start_date, end_date, total_days, total_price, status, created_at)
 * 3. Admins   (username, password, display_name, role)
 *
 * วิธีอัปเดตเมื่อแก้โค้ดนี้:
 * 1. ก๊อปโค้ดทั้งหมดไปวางใน Google Apps Script แล้วกด Save
 * 2. กด Deploy > Manage deployments > Edit (รูปดินสอ) > Version: New version > Deploy
 */

const SHEETS = {
  CARS: 'Cars',
  BOOKINGS: 'Bookings',
  ADMINS: 'Admins'
};

// กรณีสร้างสคริปต์แยกที่ script.google.com ให้นำ ID จาก URL ของ Google Sheets มาใส่ตรงนี้
const SPREADSHEET_ID = '';

// รหัสผ่านแอดมินเริ่มต้น (ใช้สร้างบัญชี 'admin' อัตโนมัติในชีต Admins ครั้งแรก)
const DEFAULT_ADMIN_USER = 'admin';
const DEFAULT_ADMIN_PASS = '11111111';

// ==========================================
// ตั้งค่าการแจ้งเตือนอัตโนมัติ (ใส่ค่าเฉพาะช่องทางที่ต้องการใช้)
// ==========================================
// 1) Telegram Bot: สร้างบอทผ่าน @BotFather และหา Chat ID ผ่าน @userinfobot หรือกลุ่ม
const TELEGRAM_BOT_TOKEN = '';
const TELEGRAM_CHAT_ID = '';

// 2) LINE Messaging API (Push Message): ใช้ Channel Access Token และ User/Group ID
const LINE_CHANNEL_ACCESS_TOKEN = '';
const LINE_TARGET_ID = '';

// ==========================================
// การเชื่อมต่อ Google Sheets & สร้างตารางเริ่มต้น
// ==========================================
function getSpreadsheet_() {
  const sheetId = String(SPREADSHEET_ID || '').trim();
  const ss = sheetId
    ? SpreadsheetApp.openById(sheetId)
    : SpreadsheetApp.getActiveSpreadsheet();

  if (!ss) {
    throw new Error(
      'ไม่พบ Google Sheets (กรุณาเปิด Apps Script จาก Extensions > Apps Script ในไฟล์ชีต หรือใส่ SPREADSHEET_ID ใน Code.gs)'
    );
  }
  return ss;
}

function ensureCarsSheet_(ss) {
  let sheet = ss.getSheetByName(SHEETS.CARS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEETS.CARS);
    sheet.appendRow([
      'car_id',
      'brand',
      'model_name',
      'plate_number',
      'price_per_day',
      'image_url',
      'status'
    ]);
    sheet.setFrozenRows(1);

    // ข้อมูลรถเริ่มต้น
    const seedCars = [
      ['car-xpander', 'Mitsubishi', 'Mitsubishi Xpander 2021', 'กข 1234', 1300, 'https://placehold.co/600x360/f8fafc/0f172a?text=Mitsubishi+Xpander+2021', 'พร้อมให้เช่า'],
      ['car-yaris', 'Toyota', 'Toyota Yaris Ativ 2024', 'ขค 5678', 900, 'https://placehold.co/600x360/e2e8f0/0f172a?text=Toyota+Yaris+Ativ+2024', 'พร้อมให้เช่า'],
      ['car-city', 'Honda', 'Honda City Hatchback RS', 'คง 9012', 1000, 'https://placehold.co/600x360/dbeafe/1e3a8a?text=Honda+City+RS', 'พร้อมให้เช่า'],
      ['car-fortuner', 'Toyota', 'Toyota Fortuner Leader', 'งจ 3456', 2200, 'https://placehold.co/600x360/fef3c7/78350f?text=Toyota+Fortuner', 'พร้อมให้เช่า']
    ];
    seedCars.forEach(row => sheet.appendRow(row));
  }
  return sheet;
}

function ensureBookingsSheet_(ss) {
  const expectedHeaders = [
    'booking_id',
    'car_id',
    'customer_name',
    'customer_phone',
    'start_date',
    'end_date',
    'total_days',
    'total_price',
    'status',
    'created_at'
  ];

  let sheet = ss.getSheetByName(SHEETS.BOOKINGS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEETS.BOOKINGS);
    sheet.appendRow(expectedHeaders);
    sheet.setFrozenRows(1);
    return sheet;
  }

  // อัปเกรดหัวตารางอัตโนมัติหากชีต Bookings เดิมยังเป็นโครงสร้างเก่าและยังไม่มีข้อมูล
  if (sheet.getLastRow() <= 1) {
    const firstHeader = normalizeText_(sheet.getRange(1, 1).getValue());
    if (firstHeader !== 'booking_id') {
      sheet.getRange(1, 1, 1, expectedHeaders.length).setValues([expectedHeaders]);
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function ensureAdminsSheet_(ss) {
  let sheet = ss.getSheetByName(SHEETS.ADMINS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEETS.ADMINS);
    sheet.appendRow(['username', 'password', 'display_name', 'role']);
    sheet.setFrozenRows(1);
    sheet.appendRow([DEFAULT_ADMIN_USER, "'" + DEFAULT_ADMIN_PASS, 'เจ้าของร้าน', 'owner']);
  }
  return sheet;
}

// ==========================================
// Helper Functions
// ==========================================
function normalizeDate_(value) {
  if (!value) return '';
  if (value instanceof Date) {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return String(value).trim().replace(/^'/, '');
}

function normalizeText_(value) {
  if (value === null || value === undefined) return '';
  return String(value).trim().replace(/^'/, '');
}

function calculateDays_(startStr, endStr) {
  const s = new Date(startStr + 'T00:00:00Z');
  const e = new Date(endStr + 'T00:00:00Z');
  return Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

// ==========================================
// Read Data Functions
// ==========================================
function readCars_(ss) {
  const sheet = ensureCarsSheet_(ss);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];

  const rows = sheet.getRange(2, 1, lastRow - 1, 7).getValues();
  return rows
    .filter(r => r[0])
    .map(r => ({
      car_id: normalizeText_(r[0]),
      brand: normalizeText_(r[1]),
      model_name: normalizeText_(r[2]),
      plate_number: normalizeText_(r[3]),
      price_per_day: Number(r[4]) || 0,
      image_url: normalizeText_(r[5]),
      status: normalizeText_(r[6]) || 'พร้อมให้เช่า'
    }));
}

function readBookings_(ss) {
  const sheet = ensureBookingsSheet_(ss);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];

  const rows = sheet.getRange(2, 1, lastRow - 1, 10).getValues();
  return rows
    .filter(r => r[0])
    .map(r => ({
      booking_id: normalizeText_(r[0]),
      car_id: normalizeText_(r[1]),
      customer_name: normalizeText_(r[2]),
      customer_phone: normalizeText_(r[3]),
      start_date: normalizeDate_(r[4]),
      end_date: normalizeDate_(r[5]),
      total_days: Number(r[6]) || 1,
      total_price: Number(r[7]) || 0,
      status: normalizeText_(r[8]) || 'Pending',
      created_at: r[9] instanceof Date
        ? Utilities.formatDate(r[9], Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')
        : normalizeText_(r[9])
    }))
    .reverse();
}

function verifyAdmin_(ss, username, password) {
  const sheet = ensureAdminsSheet_(ss);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return null;

  const u = normalizeText_(username);
  const p = normalizeText_(password);
  const rows = sheet.getRange(2, 1, lastRow - 1, 4).getValues();

  for (let i = 0; i < rows.length; i++) {
    if (normalizeText_(rows[i][0]) === u && normalizeText_(rows[i][1]) === p) {
      return {
        username: normalizeText_(rows[i][0]),
        display_name: normalizeText_(rows[i][2]) || u,
        role: normalizeText_(rows[i][3]) || 'admin'
      };
    }
  }
  return null;
}

function hasActiveOverlap_(carId, startDate, endDate, bookings) {
  return bookings.some(b =>
    b.car_id === carId &&
    (b.status === 'Pending' || b.status === 'Confirmed') &&
    startDate <= b.end_date &&
    endDate >= b.start_date
  );
}

// ==========================================
// Notifications (Telegram & LINE Messaging API)
// ==========================================
function sendNotifications_(text) {
  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    try {
      UrlFetchApp.fetch('https://api.telegram.org/bot' + TELEGRAM_BOT_TOKEN + '/sendMessage', {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: text
        }),
        muteHttpExceptions: true
      });
    } catch (e) {
      // ไม่ให้การส่งแจ้งเตือนล้มเหลวมาขวางการบันทึกจอง
    }
  }

  if (LINE_CHANNEL_ACCESS_TOKEN && LINE_TARGET_ID) {
    try {
      UrlFetchApp.fetch('https://api.line.me/v2/bot/message/push', {
        method: 'post',
        headers: {
          Authorization: 'Bearer ' + LINE_CHANNEL_ACCESS_TOKEN
        },
        contentType: 'application/json',
        payload: JSON.stringify({
          to: LINE_TARGET_ID,
          messages: [{ type: 'text', text: text }]
        }),
        muteHttpExceptions: true
      });
    } catch (e) {
      // ข้ามหากส่งไม่สำเร็จ
    }
  }
}

// ==========================================
// HTTP Entry Points
// ==========================================
function doGet() {
  try {
    const ss = getSpreadsheet_();
    ensureAdminsSheet_(ss);

    // หน้าบ้านเห็นเฉพาะรถที่ "พร้อมให้เช่า" และไม่เห็นทะเบียนรถ
    const publicCars = readCars_(ss)
      .filter(c => c.status === 'พร้อมให้เช่า')
      .map(c => ({
        car_id: c.car_id,
        brand: c.brand,
        model_name: c.model_name,
        price_per_day: c.price_per_day,
        image_url: c.image_url,
        status: c.status
      }));

    // หน้าบ้านเห็นเฉพาะคิว Pending/Confirmed และไม่เห็นชื่อ-เบอร์โทรลูกค้า
    const publicBookings = readBookings_(ss)
      .filter(b => b.status === 'Pending' || b.status === 'Confirmed')
      .map(b => ({
        booking_id: b.booking_id,
        car_id: b.car_id,
        start_date: b.start_date,
        end_date: b.end_date,
        status: b.status
      }));

    return jsonResponse_({
      ok: true,
      cars: publicCars,
      bookings: publicBookings
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse((e.postData && e.postData.contents) || '{}');
    const action = body.action;
    const ss = getSpreadsheet_();

    // 1) ลูกค้าจองคิวจากหน้าเว็บ
    if (action === 'create') {
      return handleCreateBooking_(ss, body, false);
    }

    // 2) คำสั่งหลังบ้านทั้งหมดต้องผ่านการยืนยันตัวตนจากชีต Admins
    const admin = verifyAdmin_(ss, body.username, body.password);
    if (!admin) {
      return jsonResponse_({ ok: false, error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
    }

    if (action === 'adminDashboard') {
      return jsonResponse_({
        ok: true,
        admin: admin,
        cars: readCars_(ss),
        bookings: readBookings_(ss)
      });
    }

    if (action === 'adminCreateBooking') {
      return handleCreateBooking_(ss, body, true);
    }

    if (action === 'updateBookingStatus') {
      return handleUpdateBookingStatus_(ss, body.booking_id, body.status);
    }

    if (action === 'deleteBooking') {
      return handleDeleteBooking_(ss, body.booking_id);
    }

    if (action === 'saveCar') {
      return handleSaveCar_(ss, body.car);
    }

    if (action === 'deleteCar') {
      return handleDeleteCar_(ss, body.car_id);
    }

    return jsonResponse_({ ok: false, error: 'ไม่รู้จักคำสั่ง action: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

// ==========================================
// Handlers
// ==========================================
function handleCreateBooking_(ss, body, isAdminManual) {
  const carId = normalizeText_(body.car_id);
  const customerName = normalizeText_(body.customer_name);
  const customerPhone = normalizeText_(body.customer_phone) || (isAdminManual ? '-' : '');
  const startDate = normalizeDate_(body.start_date);
  const endDate = normalizeDate_(body.end_date || body.start_date);
  const targetStatus = isAdminManual && (body.status === 'Confirmed' || body.status === 'Pending')
    ? body.status
    : 'Pending';

  if (!carId || !customerName || !customerPhone || !startDate || !endDate) {
    return jsonResponse_({ ok: false, error: 'กรุณากรอกข้อมูลการจองให้ครบถ้วน' });
  }

  if (endDate < startDate) {
    return jsonResponse_({ ok: false, error: 'วันคืนรถต้องไม่น้อยกว่าวันรับรถ' });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const cars = readCars_(ss);
    const car = cars.find(c => c.car_id === carId);
    if (!car) {
      return jsonResponse_({ ok: false, error: 'ไม่พบรุ่นรถที่เลือกในระบบ' });
    }
    if (!isAdminManual && car.status !== 'พร้อมให้เช่า') {
      return jsonResponse_({ ok: false, error: 'รถคันนี้ปิดรับจองชั่วคราว (ส่งซ่อม)' });
    }

    const existing = readBookings_(ss);
    if (hasActiveOverlap_(carId, startDate, endDate, existing)) {
      return jsonResponse_({
        ok: false,
        error: 'ขออภัย ช่วงวันที่เลือกมีคิวจองอยู่แล้ว กรุณาเลือกวันใหม่ครับ'
      });
    }

    const totalDays = calculateDays_(startDate, endDate);
    const totalPrice = isAdminManual && body.total_price !== undefined && body.total_price !== ''
      ? Number(body.total_price)
      : totalDays * car.price_per_day;

    const bookingId = 'BK-' + Math.floor(1000 + Math.random() * 9000);
    const createdAt = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');

    const sheet = ensureBookingsSheet_(ss);
    sheet.appendRow([
      bookingId,
      carId,
      customerName,
      "'" + customerPhone,
      "'" + startDate,
      "'" + endDate,
      totalDays,
      totalPrice,
      targetStatus,
      createdAt
    ]);

    if (!isAdminManual) {
      const notifyText =
        '🚗 มีคิวจองใหม่! (' + bookingId + ')\n' +
        'รุ่นรถ: ' + car.model_name + '\n' +
        'วันที่: ' + startDate + (startDate !== endDate ? ' ถึง ' + endDate : '') + ' (' + totalDays + ' วัน)\n' +
        'ยอดรวม: ฿' + totalPrice.toLocaleString() + '\n' +
        'ลูกค้า: ' + customerName + ' | โทร: ' + customerPhone + '\n' +
        'สถานะ: Pending (รอยืนยัน)';
      sendNotifications_(notifyText);
    }

    return jsonResponse_({
      ok: true,
      booking: {
        booking_id: bookingId,
        car_id: carId,
        start_date: startDate,
        end_date: endDate,
        total_days: totalDays,
        total_price: totalPrice,
        status: targetStatus
      }
    });
  } finally {
    lock.releaseLock();
  }
}

function handleUpdateBookingStatus_(ss, bookingId, newStatus) {
  const allowed = ['Pending', 'Confirmed', 'Cancelled'];
  if (!allowed.includes(newStatus)) {
    return jsonResponse_({ ok: false, error: 'สถานะไม่ถูกต้อง' });
  }

  const sheet = ensureBookingsSheet_(ss);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return jsonResponse_({ ok: false, error: 'ไม่พบรายการจอง' });
  }

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (normalizeText_(ids[i][0]) === normalizeText_(bookingId)) {
      sheet.getRange(i + 2, 9).setValue(newStatus);
      return jsonResponse_({ ok: true });
    }
  }
  return jsonResponse_({ ok: false, error: 'ไม่พบรหัสจอง ' + bookingId });
}

function handleDeleteBooking_(ss, bookingId) {
  const sheet = ensureBookingsSheet_(ss);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return jsonResponse_({ ok: false, error: 'ไม่พบรายการจอง' });
  }

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (normalizeText_(ids[i][0]) === normalizeText_(bookingId)) {
      sheet.deleteRow(i + 2);
      return jsonResponse_({ ok: true });
    }
  }
  return jsonResponse_({ ok: false, error: 'ไม่พบรหัสจอง ' + bookingId });
}

function handleSaveCar_(ss, carPayload) {
  if (!carPayload || !carPayload.model_name) {
    return jsonResponse_({ ok: false, error: 'กรุณาระบุชื่อรุ่นรถ' });
  }

  const sheet = ensureCarsSheet_(ss);
  const carId = normalizeText_(carPayload.car_id) || ('car-' + Date.now());
  const brand = normalizeText_(carPayload.brand);
  const modelName = normalizeText_(carPayload.model_name);
  const plateNumber = normalizeText_(carPayload.plate_number);
  const pricePerDay = Number(carPayload.price_per_day) || 0;
  const imageUrl = normalizeText_(carPayload.image_url) || 'https://placehold.co/600x360/e2e8f0/0f172a?text=' + encodeURIComponent(modelName);
  const status = carPayload.status === 'ส่งซ่อม' ? 'ส่งซ่อม' : 'พร้อมให้เช่า';

  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < ids.length; i++) {
      if (normalizeText_(ids[i][0]) === carId) {
        sheet.getRange(i + 2, 1, 1, 7).setValues([[
          carId, brand, modelName, plateNumber, pricePerDay, imageUrl, status
        ]]);
        return jsonResponse_({ ok: true, car_id: carId });
      }
    }
  }

  sheet.appendRow([carId, brand, modelName, plateNumber, pricePerDay, imageUrl, status]);
  return jsonResponse_({ ok: true, car_id: carId });
}

function handleDeleteCar_(ss, carId) {
  const sheet = ensureCarsSheet_(ss);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return jsonResponse_({ ok: false, error: 'ไม่พบข้อมูลรถ' });
  }

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (normalizeText_(ids[i][0]) === normalizeText_(carId)) {
      sheet.deleteRow(i + 2);
      return jsonResponse_({ ok: true });
    }
  }
  return jsonResponse_({ ok: false, error: 'ไม่พบรหัสรถ ' + carId });
}
