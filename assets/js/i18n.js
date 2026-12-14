// ==========================================
// KT RENT CAR - Internationalization (TH / EN)
// ==========================================

const I18N_STORAGE_KEY = 'kt_rent_car_lang';

const I18N_DICT = {
    th: {
        // Common
        'nav.customer_subtitle': 'DRIVE YOUR WAY • เช็กคิวรถว่างออนไลน์',
        'nav.refresh': 'รีเฟรชคิว',
        'nav.admin_subtitle': 'ระบบหลังบ้านจัดการคิวจองและรถเช่า',
        'nav.customer_view': 'ดูหน้าปฏิทินลูกค้า',
        'nav.logout': 'ออกจากระบบ',
        'sync.loading': 'กำลังเช็กคิวล่าสุด...',
        'sync.live': 'อัปเดตคิวเรียลไทม์',
        'sync.demo': 'โหมดทดสอบ (ในเครื่อง)',
        'sync.error': 'โหลดคิวไม่สำเร็จ',
        'sync.refreshed': 'อัปเดตตารางคิวล่าสุดแล้ว',

        // Customer Page
        'customer.select_car_title': '1. เลือกรุ่นรถที่ต้องการเช็กคิว:',
        'customer.select_car_hint': 'คลิกเลือกรถเพื่อดูตารางปฏิทินรายเดือน',
        'customer.select_mode_title': '2. เลือกรูปแบบการเช่า:',
        'customer.mode_daily': 'รายวัน',
        'customer.mode_weekly': 'รายอาทิตย์ (7 วัน)',
        'customer.mode_monthly': 'รายเดือน (คุยราคา)',
        'customer.mode_hint_daily': 'คลิกวันรับรถและวันคืนรถได้อิสระ (กี่วันก็ได้ ไม่จำกัด)',
        'customer.mode_hint_weekly': 'คลิกเลือก "วันรับรถ" วันเดียว ระบบจะเลือกให้ครบ 7 วันอัตโนมัติ',
        'customer.mode_hint_monthly': 'คลิกเลือก "วันรับรถ" ระบบจะเลือก 30 วัน พร้อมติดต่อคุยราคาพิเศษกับทางร้าน',
        'customer.monthly_price_label': 'ติดต่อคุยราคาพิเศษ',
        'modal.monthly_note': 'เช่ารายเดือนมีราคาพิเศษ กรอกเบอร์จองคิวไว้ก่อนแล้วทางร้านจะติดต่อกลับเพื่อแจ้งราคาพิเศษครับ',
        'customer.no_cars_tab': 'ขณะนี้ยังไม่มีรถที่เปิดให้เช่า',
        'customer.no_cars_title': 'ไม่มีรถพร้อมให้เช่า',
        'customer.no_cars_grid': 'ขณะนี้รถทุกคันปิดรับจองชั่วคราว กรุณาติดต่อสอบถามทางร้าน',
        'customer.price_prefix': 'วันละ',
        'customer.price_suffix': '',
        'customer.guide_html': 'คลิกที่ <strong>ช่องวันที่ว่าง (สีขาว)</strong> เพื่อเลือกวันรับ-คืนรถ และกรอกเบอร์โทรจองได้ทันที',
        'customer.legend_free': 'ว่าง (กดจองได้)',
        'customer.legend_pending_badge': 'รอยืนยัน',
        'customer.legend_pending_text': 'ล็อกคิวชั่วคราว',
        'customer.legend_booked_badge': 'จองแล้ว',
        'customer.legend_booked_text': 'ยืนยันแล้ว',
        'customer.cell_free_cta': 'ว่าง • กดจอง',
        'customer.stamp_booked_top': 'จองแล้ว',
        'customer.stamp_booked_sub': 'Booked',
        'customer.stamp_pending_top': 'รอยืนยัน',
        'customer.stamp_pending_sub': 'Pending',
        'customer.bar_selected_label': 'วันที่คุณเลือกจอง:',
        'customer.bar_total_prefix': 'รวม',
        'customer.bar_days_unit': 'วัน',
        'customer.bar_clear': 'ล้างวันที่',
        'customer.bar_book_btn': 'กรอกเบอร์โทรเพื่อจองคิว',
        'customer.overlap_error': 'ช่วงวันที่เลือกมีคิวจองคั่นกลางอยู่ กรุณาเลือกใหม่ครับ',

        // Booking Modal
        'modal.title': 'ยืนยันการจองคิวรถ',
        'modal.car_label': 'รุ่นรถ:',
        'modal.date_label': 'วันรับ - คืนรถ:',
        'modal.to': 'ถึง',
        'modal.total_label': 'ยอดค่าเช่ารวม',
        'modal.name_label': 'ชื่อ-นามสกุล หรือ ชื่อเล่น',
        'modal.name_placeholder': 'เช่น คุณบอย',
        'modal.phone_label': 'เบอร์โทรศัพท์ติดต่อ',
        'modal.phone_placeholder': 'เช่น 0812345678',
        'modal.submit_btn': 'ยืนยันจองคิว (ติดป้ายจองทันที)',
        'modal.submitting': 'กำลังบันทึกคิวจอง...',
        'modal.book_success': 'ส่งคำขอจองสำเร็จ! ล็อกคิวชั่วคราวแล้ว รอแอดมินติดต่อกลับ',

        // Weekdays
        'day.0': 'อาทิตย์',
        'day.1': 'จันทร์',
        'day.2': 'อังคาร',
        'day.3': 'พุธ',
        'day.4': 'พฤหัสบดี',
        'day.5': 'ศุกร์',
        'day.6': 'เสาร์',

        // Admin Login & Dashboard
        'admin.login_title': 'เข้าสู่ระบบหลังบ้าน',
        'admin.login_desc': 'เข้าสู่ระบบด้วยบัญชีผู้ดูแลร้าน (Admins Sheet)',
        'admin.username_label': 'ชื่อผู้ใช้ (Username)',
        'admin.password_label': 'รหัสผ่าน (Password / PIN)',
        'admin.password_placeholder': 'กรอกรหัสผ่าน',
        'admin.login_btn': 'เข้าสู่ระบบหลังบ้าน',
        'admin.tab_bookings': 'จัดการคิวจอง',
        'admin.tab_cars': 'จัดการรถยนต์ (CRUD)',
        'admin.refresh_btn': 'รีเฟรชข้อมูล',
        'admin.stat_total': 'คิวทั้งหมด',
        'admin.stat_pending': 'Pending (รอยืนยัน)',
        'admin.stat_confirmed': 'Confirmed (ยืนยันแล้ว)',
        'admin.stat_cancelled': 'Cancelled (ยกเลิกแล้ว)',
        'admin.search_placeholder': 'ค้นหาเบอร์โทร, ชื่อลูกค้า หรือรหัสจอง...',
        'admin.all_cars': 'รถทุกรุ่น',
        'admin.manual_block_btn': 'ล็อกคิว / เพิ่มคิวหน้าร้าน',
        'admin.filter_all': 'ทั้งหมด',
        'admin.th_car': 'รุ่นรถ / ทะเบียน',
        'admin.th_date': 'วันที่เช่า / ยอดรวม',
        'admin.th_customer': 'ลูกค้า / หมายเหตุ',
        'admin.th_phone': 'เบอร์โทร',
        'admin.th_status': 'สถานะ',
        'admin.th_action': 'จัดการ',
        'admin.cars_title': 'รายการรถยนต์ในระบบ (Cars Sheet)',
        'admin.cars_desc': 'เพิ่มรถใหม่ แก้ไขราคา เปลี่ยนรูป หรือสลับสถานะ "ส่งซ่อม" เพื่อปิดรับจองชั่วคราว',
        'admin.add_car_btn': 'เพิ่มรถคันใหม่',
        'admin.car_th_name': 'รถยนต์',
        'admin.car_th_plate': 'ทะเบียนรถ',
        'admin.car_th_price': 'ราคา/วัน',
        'admin.btn_confirm': 'ยืนยัน',
        'admin.btn_cancel': 'ยกเลิก',
        'admin.btn_edit': 'แก้ไข',
        'admin.btn_delete': 'ลบ',
        'admin.btn_set_maint': 'ตั้งเป็นส่งซ่อม',
        'admin.btn_set_avail': 'เปิดให้เช่า',
        'admin.no_bookings': 'ไม่พบรายการจองที่ตรงกับเงื่อนไข',
        'admin.no_cars': 'ยังไม่มีข้อมูลรถในระบบ',
        'status.available': 'พร้อมให้เช่า',
        'status.maintenance': 'ส่งซ่อม'
    },
    en: {
        // Common
        'nav.customer_subtitle': 'DRIVE YOUR WAY • Online Car Availability',
        'nav.refresh': 'Refresh',
        'nav.admin_subtitle': 'Admin Booking & Fleet Management',
        'nav.customer_view': 'Customer Calendar',
        'nav.logout': 'Logout',
        'sync.loading': 'Checking availability...',
        'sync.live': 'Live Sync',
        'sync.demo': 'Demo Mode (Local)',
        'sync.error': 'Failed to load',
        'sync.refreshed': 'Calendar updated',

        // Customer Page
        'customer.select_car_title': '1. Select a car to check availability:',
        'customer.select_car_hint': 'Choose a model to view its monthly calendar',
        'customer.select_mode_title': '2. Select rental package:',
        'customer.mode_daily': 'Daily',
        'customer.mode_weekly': 'Weekly (7 Days)',
        'customer.mode_monthly': 'Monthly (Negotiate)',
        'customer.mode_hint_daily': 'Click any pickup & return date (no day limit)',
        'customer.mode_hint_weekly': 'Click 1 pickup date to automatically select 7 consecutive days',
        'customer.mode_hint_monthly': 'Click 1 pickup date for 30 days — special monthly rate negotiated directly with shop',
        'customer.monthly_price_label': 'Special Rate (Contact Us)',
        'modal.monthly_note': 'Monthly rentals have a special rate. Submit your phone number to hold the dates and our team will contact you to finalize the price.',
        'customer.no_cars_tab': 'No cars currently available for rent',
        'customer.no_cars_title': 'No Cars Available',
        'customer.no_cars_grid': 'All vehicles are temporarily unavailable. Please contact our staff.',
        'customer.price_prefix': '',
        'customer.price_suffix': '/ day',
        'customer.guide_html': 'Click <strong>available white dates</strong> to pick start &amp; return dates and book instantly',
        'customer.legend_free': 'Available',
        'customer.legend_pending_badge': 'Pending',
        'customer.legend_pending_text': 'Temporarily held',
        'customer.legend_booked_badge': 'Booked',
        'customer.legend_booked_text': 'Confirmed',
        'customer.cell_free_cta': 'Free • Book',
        'customer.stamp_booked_top': 'BOOKED',
        'customer.stamp_booked_sub': 'Confirmed',
        'customer.stamp_pending_top': 'PENDING',
        'customer.stamp_pending_sub': 'On Hold',
        'customer.bar_selected_label': 'Selected dates:',
        'customer.bar_total_prefix': 'Total',
        'customer.bar_days_unit': 'day(s)',
        'customer.bar_clear': 'Clear',
        'customer.bar_book_btn': 'Enter Phone to Book',
        'customer.overlap_error': 'Selected range overlaps an existing booking. Please choose different dates.',

        // Booking Modal
        'modal.title': 'Confirm Car Booking',
        'modal.car_label': 'Car Model:',
        'modal.date_label': 'Pickup - Return:',
        'modal.to': 'to',
        'modal.total_label': 'Total Rental',
        'modal.name_label': 'Full Name or Nickname',
        'modal.name_placeholder': 'e.g. John',
        'modal.phone_label': 'Contact Phone Number',
        'modal.phone_placeholder': 'e.g. 0812345678',
        'modal.submit_btn': 'Confirm Booking',
        'modal.submitting': 'Saving booking...',
        'modal.book_success': 'Booking submitted! Dates are held pending staff confirmation.',

        // Weekdays
        'day.0': 'Sun',
        'day.1': 'Mon',
        'day.2': 'Tue',
        'day.3': 'Wed',
        'day.4': 'Thu',
        'day.5': 'Fri',
        'day.6': 'Sat',

        // Admin Login & Dashboard
        'admin.login_title': 'Admin Sign In',
        'admin.login_desc': 'Sign in with your shop administrator account',
        'admin.username_label': 'Username',
        'admin.password_label': 'Password / PIN',
        'admin.password_placeholder': 'Enter password',
        'admin.login_btn': 'Sign In',
        'admin.tab_bookings': 'Bookings',
        'admin.tab_cars': 'Cars (CRUD)',
        'admin.refresh_btn': 'Refresh',
        'admin.stat_total': 'Total Bookings',
        'admin.stat_pending': 'Pending',
        'admin.stat_confirmed': 'Confirmed',
        'admin.stat_cancelled': 'Cancelled',
        'admin.search_placeholder': 'Search phone, customer name, or booking ID...',
        'admin.all_cars': 'All Cars',
        'admin.manual_block_btn': 'Manual Block / Walk-in',
        'admin.filter_all': 'All',
        'admin.th_car': 'Car / Plate',
        'admin.th_date': 'Dates / Total',
        'admin.th_customer': 'Customer / Note',
        'admin.th_phone': 'Phone',
        'admin.th_status': 'Status',
        'admin.th_action': 'Actions',
        'admin.cars_title': 'Fleet Management (Cars Sheet)',
        'admin.cars_desc': 'Add cars, edit daily rates, upload photos, or mark as maintenance',
        'admin.add_car_btn': 'Add New Car',
        'admin.car_th_name': 'Vehicle',
        'admin.car_th_plate': 'License Plate',
        'admin.car_th_price': 'Rate / Day',
        'admin.btn_confirm': 'Confirm',
        'admin.btn_cancel': 'Cancel',
        'admin.btn_edit': 'Edit',
        'admin.btn_delete': 'Delete',
        'admin.btn_set_maint': 'Set Maintenance',
        'admin.btn_set_avail': 'Set Available',
        'admin.no_bookings': 'No bookings match your filters',
        'admin.no_cars': 'No vehicles in the system yet',
        'status.available': 'Available',
        'status.maintenance': 'Maintenance'
    },
    zh: {
        // Common
        'nav.customer_subtitle': 'DRIVE YOUR WAY • 在线查询空车档期',
        'nav.refresh': '刷新',
        'nav.admin_subtitle': '租车档期与车辆后台管理',
        'nav.customer_view': '客户日历',
        'nav.logout': '退出登录',
        'sync.loading': '正在查询最新档期...',
        'sync.live': '实时同步',
        'sync.demo': '测试模式 (本地)',
        'sync.error': '加载失败',
        'sync.refreshed': '已更新最新档期',

        // Customer Page
        'customer.select_car_title': '1. 选择要查询档期的车型：',
        'customer.select_car_hint': '点击车型查看月度日历',
        'customer.select_mode_title': '2. 选择租车方式：',
        'customer.mode_daily': '日租',
        'customer.mode_weekly': '周租 (7天)',
        'customer.mode_monthly': '月租 (特惠洽谈)',
        'customer.mode_hint_daily': '自由点击取车和还车日期（不限天数）',
        'customer.mode_hint_weekly': '只需点击取车日期，系统自动选择连续 7 天',
        'customer.mode_hint_monthly': '只需点击取车日期选择 30 天，月租享特惠价，门店直接联系洽谈',
        'customer.monthly_price_label': '月租特惠 • 联系洽谈',
        'modal.monthly_note': '月租享有专属优惠价！请先填写电话提交锁单，门店工作人员将直接联系您确认特惠价格。',
        'customer.no_cars_tab': '目前暂无可租车辆',
        'customer.no_cars_title': '暂无可租车辆',
        'customer.no_cars_grid': '目前所有车辆均暂停预订，请联系门店咨询。',
        'customer.price_prefix': '每天',
        'customer.price_suffix': '',
        'customer.guide_html': '点击 <strong>白色空闲日期</strong> 选择取车和还车日期，即可填写电话预订',
        'customer.legend_free': '空闲 (可预订)',
        'customer.legend_pending_badge': '待确认',
        'customer.legend_pending_text': '临时锁单',
        'customer.legend_booked_badge': '已预订',
        'customer.legend_booked_text': '已确认',
        'customer.cell_free_cta': '空闲 • 预订',
        'customer.stamp_booked_top': '已预订',
        'customer.stamp_booked_sub': 'Booked',
        'customer.stamp_pending_top': '待确认',
        'customer.stamp_pending_sub': 'Pending',
        'customer.bar_selected_label': '已选租车日期：',
        'customer.bar_total_prefix': '共',
        'customer.bar_days_unit': '天',
        'customer.bar_clear': '清除',
        'customer.bar_book_btn': '填写电话预订',
        'customer.overlap_error': '所选日期包含已预订档期，请重新选择。',

        // Booking Modal
        'modal.title': '确认租车预订',
        'modal.car_label': '车型：',
        'modal.date_label': '取车 - 还车：',
        'modal.to': '至',
        'modal.total_label': '租金总计',
        'modal.name_label': '姓名或昵称',
        'modal.name_placeholder': '例如：张先生',
        'modal.phone_label': '联系电话',
        'modal.phone_placeholder': '例如：0812345678',
        'modal.submit_btn': '确认预订 (立即锁单)',
        'modal.submitting': '正在保存预订...',
        'modal.book_success': '预订提交成功！已为您临时锁单，请等待客服联系确认',

        // Weekdays
        'day.0': '周日',
        'day.1': '周一',
        'day.2': '周二',
        'day.3': '周三',
        'day.4': '周四',
        'day.5': '周五',
        'day.6': '周六',

        // Admin Login & Dashboard
        'admin.login_title': '后台管理登录',
        'admin.login_desc': '请使用管理员账号登录 (Admins Sheet)',
        'admin.username_label': '用户名 (Username)',
        'admin.password_label': '密码 / PIN',
        'admin.password_placeholder': '请输入密码',
        'admin.login_btn': '登录后台',
        'admin.tab_bookings': '预订管理',
        'admin.tab_cars': '车辆管理 (CRUD)',
        'admin.refresh_btn': '刷新数据',
        'admin.stat_total': '全部订单',
        'admin.stat_pending': '待确认 (Pending)',
        'admin.stat_confirmed': '已确认 (Confirmed)',
        'admin.stat_cancelled': '已取消 (Cancelled)',
        'admin.search_placeholder': '搜索电话、客户姓名或订单号...',
        'admin.all_cars': '全部车型',
        'admin.manual_block_btn': '手动锁单 / 线下预订',
        'admin.filter_all': '全部',
        'admin.th_car': '车型 / 车牌',
        'admin.th_date': '租期 / 总价',
        'admin.th_customer': '客户 / 备注',
        'admin.th_phone': '联系电话',
        'admin.th_status': '状态',
        'admin.th_action': '操作',
        'admin.cars_title': '车辆列表 (Cars Sheet)',
        'admin.cars_desc': '新增车辆、修改日租金、上传照片或切换“维修中”暂停预订',
        'admin.add_car_btn': '新增车辆',
        'admin.car_th_name': '车辆',
        'admin.car_th_plate': '车牌号',
        'admin.car_th_price': '日租金',
        'admin.btn_confirm': '确认',
        'admin.btn_cancel': '取消',
        'admin.btn_edit': '编辑',
        'admin.btn_delete': '删除',
        'admin.btn_set_maint': '设为维修中',
        'admin.btn_set_avail': '设为可租',
        'admin.no_bookings': '没有符合条件的预订记录',
        'admin.no_cars': '系统中暂无车辆',
        'status.available': '可租',
        'status.maintenance': '维修中'
    }
};

function getCurrentLang() {
    const saved = localStorage.getItem(I18N_STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
    return 'th';
}

function t(key) {
    const lang = getCurrentLang();
    if (I18N_DICT[lang] && I18N_DICT[lang][key] !== undefined) {
        return I18N_DICT[lang][key];
    }
    return (I18N_DICT.th && I18N_DICT.th[key]) || key;
}

function applyTranslations() {
    const lang = getCurrentLang();
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;

    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.getAttribute('data-i18n'));
    });

    document.querySelectorAll('[data-i18n-html]').forEach(el => {
        el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
    });

    const activeCls = 'px-2 py-1 rounded-lg text-xs font-bold bg-amber-400 text-slate-950 transition-colors';
    const inactiveCls = 'px-2 py-1 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition-colors';
    ['th', 'en', 'zh'].forEach(code => {
        const btn = document.getElementById(`btn-lang-${code}`);
        if (btn) btn.className = lang === code ? activeCls : inactiveCls;
    });
}

function setLanguage(lang) {
    const normalized = (lang === 'en' || lang === 'zh') ? lang : 'th';
    localStorage.setItem(I18N_STORAGE_KEY, normalized);
    applyTranslations();
    window.dispatchEvent(new CustomEvent('kt:langchange', { detail: { lang: normalized } }));
}

window.addEventListener('DOMContentLoaded', () => {
    applyTranslations();
});
