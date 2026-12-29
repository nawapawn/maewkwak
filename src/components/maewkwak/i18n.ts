import type { Lang } from './types';

export const THAI_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
export const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export interface TourStepCopy {
  title: string;
  desc: string;
}

export interface I18nDict {
  brand: string;
  installBtn: string;
  heroBadge: string;
  incomeLabel: string;
  lockedLabel: string;
  envelopesTitle: string;
  presetBtn: string;
  qaTemplates: string;
  editBtn: string;
  delBtn: string;
  checkTitle: string;
  checkPlaceholder: string;
  saveShort: string;
  recentTitle: string;
  filterAll: string;
  envEssentialsShort: string;
  envReserveShort: string;
  envDailyShort: string;
  envExtraShort: string;
  billsTitle: string;
  billsSub: string;
  addBillBtn: string;
  billsUnpaid: string;
  debtLeft: string;
  instSection: string;
  ongoingSection: string;
  planTitle: string;
  planSub: string;
  chartReserveTitle: string;
  chartFlowTitle: string;
  thMonth: string;
  thIn: string;
  thBills: string;
  thAdd: string;
  thTotal: string;
  settingsTitle: string;
  settingsSub: string;
  newUserCardTitle: string;
  newUserCardSub: string;
  viewGuideBtn: string;
  resetForNewUserBtn: string;
  presetTitle: string;
  presetStudent: string;
  presetWorker: string;
  presetBlank: string;
  incomeSourcesTitle: string;
  addShort: string;
  budgetConfigTitle: string;
  lblDailyBudget: string;
  lblEssBudget: string;
  lblStartReserve: string;
  saveBtn: string;
  dataTitle: string;
  resetBtn: string;
  navHome: string;
  navBills: string;
  navPlan: string;
  navSettings: string;
  qlTitle: string;
  editTxTitle: string;
  billModalTitle: string;
  allBillsPaidTitle: string;
  allBillsPaidSub: string;
  appIconTitle: string;
  dlPng: string;
  dlSvg: string;
  ratioLabel: string;
  itemsUnit: string;
  searchEmpty: string;
  toastSaved: string;
  toastUpdated: string;
  toastIncomeAdded: string;
  toastPresetChanged: string;
  toastNotifOn: string;
  toastNotifFallback: string;
  toastTestNotif: string;
  toastRemAdded: string;
  toastIcsEmpty: string;
  toastIcsDone: string;
  toastCsvDone: string;
  toastJsonDone: string;
  toastJsonInvalid: string;
  toastJsonImported: string;
  toastJsonErr: string;
  toastToday: string;
  privacyHidden: string;
  privacyShown: string;
  addIncomeTitle: string;
  remTitle: string;
  allowNotif: string;
  testNotif: string;
  syncIcs: string;
  installTitle: string;
  pwaInstallNow: string;
  resetConfirmTitle: string;
  resetConfirmSub: string;
  resetConfirmBtn: string;
  cancelBtn: string;
  tourSkip: string;
  tourPrev: string;
  tourNext: string;
  tourStart: string;
  envDaily: string;
  envBills: string;
  envEssentials: string;
  envReserve: string;
  lockedTag: string;
  unpaidTag: string;
  leftTag: string;
  readyTag: string;
  paidBtn: string;
  markPaidBtn: string;
  emptyTx: string;
  emptyBills: string;
  noDebt: string;
  tips: string[];
  tourSteps: TourStepCopy[];
}

export const I18N: Record<Lang, I18nDict> = {
  th: {
    brand: 'แมวกวัก',
    installBtn: 'ติดตั้ง',
    heroBadge: 'พร้อมใช้',
    incomeLabel: 'รายรับ',
    lockedLabel: 'กันไว้',
    envelopesTitle: 'ซองเงิน',
    presetBtn: 'เปลี่ยนเทมเพลต',
    qaTemplates: 'เทมเพลต',
    editBtn: 'แก้ไข',
    delBtn: 'ลบ',
    checkTitle: 'เช็กก่อนจ่ายก้อนใหญ่',
    checkPlaceholder: 'ลองใส่ยอดเพื่อเช็กเงินสำรอง',
    saveShort: 'หักซอง',
    recentTitle: 'รายการเดือนนี้',
    filterAll: 'ทั้งหมด',
    envEssentialsShort: 'ของใช้',
    envReserveShort: 'สำรอง',
    envDailyShort: 'รายวัน',
    envExtraShort: 'รับเพิ่ม',
    billsTitle: 'บิลและงวดผ่อน',
    billsSub: 'ติ๊กจ่ายประจำเดือนและนับถอยหลังงวด',
    addBillBtn: 'เพิ่ม',
    billsUnpaid: 'ค้างเดือนนี้',
    debtLeft: 'ผ่อนคงเหลือ',
    instSection: 'งวดผ่อน',
    ongoingSection: 'บิลประจำ',
    planTitle: 'ภาพล่วงหน้า',
    planSub: 'ดูเงินสำรองสะสมและวันหมดงวดผ่อน',
    chartReserveTitle: 'เงินสำรองสะสม',
    chartFlowTitle: 'สัดส่วนรายเดือน',
    thMonth: 'เดือน',
    thIn: 'รับ',
    thBills: 'บิล',
    thAdd: 'เข้าสำรอง',
    thTotal: 'สะสม',
    settingsTitle: 'ตั้งค่า',
    settingsSub: 'ข้อมูลเก็บในเครื่องนี้ ไม่ใช้ฐานข้อมูล',
    newUserCardTitle: 'เริ่มใหม่สำหรับผู้ใช้คนอื่น',
    newUserCardSub: 'ล้างข้อมูลเดิมและเปิดคู่มือเริ่มต้นทันที',
    viewGuideBtn: 'ดูคู่มือ',
    resetForNewUserBtn: 'รีเซ็ตข้อมูลเพื่อเริ่มตั้งค่าใหม่',
    presetTitle: 'เริ่มเร็วด้วยเทมเพลต',
    presetStudent: 'นักศึกษา',
    presetWorker: 'คนทำงาน',
    presetBlank: 'เริ่มว่าง',
    incomeSourcesTitle: 'แหล่งรายรับ',
    addShort: 'เพิ่ม',
    budgetConfigTitle: 'งบซองเงิน',
    lblDailyBudget: 'งบใช้รายวัน (บ./วัน)',
    lblEssBudget: 'ซองของใช้ (บ./ด.)',
    lblStartReserve: 'เงินสำรองยกมา (บาท)',
    saveBtn: 'บันทึก',
    dataTitle: 'ข้อมูลในเครื่อง',
    resetBtn: 'ล้างข้อมูล',
    navHome: 'หน้าหลัก',
    navBills: 'บิล',
    navPlan: 'แผน',
    navSettings: 'ตั้งค่า',
    qlTitle: 'จดรายการ',
    editTxTitle: 'แก้ไขรายการ',
    billModalTitle: 'บิล / งวดผ่อน',
    allBillsPaidTitle: 'จ่ายครบทุกบิลเดือนนี้แล้ว!',
    allBillsPaidSub: 'สบายใจได้ เงินส่วนที่เหลือใช้ตามซองได้เลย',
    appIconTitle: 'ไอคอนเว็บ แมวกวัก',
    dlPng: 'โหลด .PNG',
    dlSvg: 'โหลด .SVG',
    ratioLabel: 'สัดส่วนกันไว้จากรายรับ',
    itemsUnit: 'รายการ',
    searchEmpty: 'ไม่พบรายการที่ค้นหา',
    toastSaved: 'บันทึกแล้ว',
    toastUpdated: 'อัปเดตรายการแล้ว',
    toastIncomeAdded: 'เพิ่มรายรับแล้ว',
    toastPresetChanged: 'เปลี่ยนเทมเพลตแล้ว',
    toastNotifOn: 'เปิดแจ้งเตือนแล้ว',
    toastNotifFallback: 'ใช้ซิงก์ปฏิทิน (.ics) แทนได้',
    toastTestNotif: 'ได้เวลาเช็กซองเงินแล้ว',
    toastRemAdded: 'เพิ่มเวลาเตือนแล้ว',
    toastIcsEmpty: 'เปิดเวลาเตือนก่อน',
    toastIcsDone: 'ดาวน์โหลดไฟล์ปฏิทินแล้ว',
    toastCsvDone: 'ส่งออก CSV แล้ว',
    toastJsonDone: 'สำรอง JSON แล้ว',
    toastJsonInvalid: 'ไฟล์ไม่ถูกต้อง',
    toastJsonImported: 'นำเข้าข้อมูลแล้ว',
    toastJsonErr: 'อ่านไฟล์ไม่ได้',
    toastToday: 'กลับมาเดือนปัจจุบันแล้ว',
    privacyHidden: 'ซ่อนยอดเงินแล้ว',
    privacyShown: 'แสดงยอดเงินแล้ว',
    addIncomeTitle: 'เพิ่มรายรับ',
    remTitle: 'แจ้งเตือน (เตือนรอบแรกที่เปิด)',
    allowNotif: 'เปิดแจ้งเตือนเว็บ',
    testNotif: 'ทดสอบเตือน',
    syncIcs: 'ซิงก์ปฏิทินมือถือ (.ics) เตือนแม้ปิดเว็บ',
    installTitle: 'ติดตั้ง แมวกวัก',
    pwaInstallNow: 'ติดตั้งลงหน้าจอโฮม',
    resetConfirmTitle: 'ล้างข้อมูลให้คนใหม่ใช้?',
    resetConfirmSub: 'ข้อมูลทั้งหมดในเครื่องนี้จะถูกล้างและเปิดหน้าสอนใช้งานใหม่',
    resetConfirmBtn: 'รีเซ็ตและเริ่มใหม่',
    cancelBtn: 'ยกเลิก',
    tourSkip: 'ข้าม',
    tourPrev: 'ย้อนกลับ',
    tourNext: 'ถัดไป',
    tourStart: 'เริ่มใช้งานเลย',
    envDaily: 'ซองรายวัน',
    envBills: 'ซองบิลและผ่อน',
    envEssentials: 'ซองของใช้จำเป็น',
    envReserve: 'ซองเงินสำรอง',
    lockedTag: 'กันไว้',
    unpaidTag: 'ค้างจ่าย',
    leftTag: 'คงเหลือ',
    readyTag: 'พร้อมใช้',
    paidBtn: 'จ่ายแล้ว',
    markPaidBtn: 'ติ๊กจ่าย',
    emptyTx: 'ยังไม่มีรายการเดือนนี้',
    emptyBills: 'ยังไม่มีรายการ',
    noDebt: 'ไม่มีงวดผ่อนค้าง',
    tips: [
      'แตะแมวกวักดูสรุปได้',
      'แยกซองแล้ว เงินไม่ปนกัน',
      'ข้อมูลอยู่ในเครื่อง 100%',
      'กด + ด้านล่างจดไวใน 3 วิ',
    ],
    tourSteps: [
      {
        title: '1. ดูเงินพร้อมใช้และ 4 ซองเงิน',
        desc: 'หน้าหลักแยกเงินใช้รายวัน บิลประจำ ของใช้ และเงินสำรองให้อัตโนมัติ ไม่ต้องกลัวเงินปนกัน',
      },
      {
        title: '2. ติ๊กจ่ายบิลเดือนละครั้ง',
        desc: 'ไปที่แท็บ บิล เพื่อติ๊กจ่ายประจำเดือนและนับถอยหลังงวดผ่อน ระบบตัดยอดให้อัตโนมัติ',
      },
      {
        title: '3. กดปุ่ม + จดไวใน 3 วินาที',
        desc: 'จดเฉพาะของใช้ ยา หรือค่าเดินทางก้อนใหญ่ ส่วนค่าใช้รายวันระบบกันงบไว้ให้แล้ว',
      },
      {
        title: '4. เลือกเทมเพลตแล้วเริ่มเลย',
        desc: 'ตั้งเตือนผ่านกระดิ่ง หรือกดรีเซ็ตในหน้าตั้งค่าเพื่อให้คนอื่นใช้ต่อได้ทันที ข้อมูลอยู่ในเครื่องเท่านั้น',
      },
    ],
  },
  en: {
    brand: 'MaewKwak',
    installBtn: 'Install',
    heroBadge: 'Ready to spend',
    incomeLabel: 'Income',
    lockedLabel: 'Reserved',
    envelopesTitle: 'Envelopes',
    presetBtn: 'Templates',
    qaTemplates: 'Presets',
    editBtn: 'Edit',
    delBtn: 'Delete',
    checkTitle: 'Big-spend check',
    checkPlaceholder: 'Enter an amount to check reserve',
    saveShort: 'Spend',
    recentTitle: 'This month',
    filterAll: 'All',
    envEssentialsShort: 'Essentials',
    envReserveShort: 'Reserve',
    envDailyShort: 'Daily',
    envExtraShort: 'Extra',
    billsTitle: 'Bills & Plans',
    billsSub: 'Monthly bills and installment countdown',
    addBillBtn: 'Add',
    billsUnpaid: 'Unpaid',
    debtLeft: 'Remaining',
    instSection: 'Installments',
    ongoingSection: 'Recurring',
    planTitle: 'Forecast',
    planSub: 'Reserve growth and debt-free date',
    chartReserveTitle: 'Reserve growth',
    chartFlowTitle: 'Monthly split',
    thMonth: 'Month',
    thIn: 'In',
    thBills: 'Bills',
    thAdd: 'Saved',
    thTotal: 'Total',
    settingsTitle: 'Settings',
    settingsSub: 'Stored locally on your device, no DB',
    newUserCardTitle: 'Reset for another user',
    newUserCardSub: 'Clear local data and relaunch the setup guide',
    viewGuideBtn: 'Guide',
    resetForNewUserBtn: 'Reset data & start fresh',
    presetTitle: 'Quick templates',
    presetStudent: 'Student',
    presetWorker: 'Salaried',
    presetBlank: 'Blank',
    incomeSourcesTitle: 'Income sources',
    addShort: 'Add',
    budgetConfigTitle: 'Envelopes',
    lblDailyBudget: 'Daily budget',
    lblEssBudget: 'Essentials / mo',
    lblStartReserve: 'Starting reserve',
    saveBtn: 'Save',
    dataTitle: 'Local data',
    resetBtn: 'Reset',
    navHome: 'Home',
    navBills: 'Bills',
    navPlan: 'Plan',
    navSettings: 'Settings',
    qlTitle: 'Quick log',
    editTxTitle: 'Edit entry',
    billModalTitle: 'Bill / Installment',
    allBillsPaidTitle: 'All bills paid this month!',
    allBillsPaidSub: 'You are all set — spend freely from your envelopes.',
    appIconTitle: 'MaewKwak App Icon',
    dlPng: 'Download .PNG',
    dlSvg: 'Download .SVG',
    ratioLabel: 'Reserved of income',
    itemsUnit: 'items',
    searchEmpty: 'No matching entries',
    toastSaved: 'Saved',
    toastUpdated: 'Entry updated',
    toastIncomeAdded: 'Income added',
    toastPresetChanged: 'Template applied',
    toastNotifOn: 'Web alerts enabled',
    toastNotifFallback: 'Use calendar sync (.ics) instead',
    toastTestNotif: 'Time to check your envelopes!',
    toastRemAdded: 'Reminder added',
    toastIcsEmpty: 'Enable at least one reminder first',
    toastIcsDone: 'Calendar file downloaded',
    toastCsvDone: 'Exported CSV',
    toastJsonDone: 'Backup JSON saved',
    toastJsonInvalid: 'Invalid backup file',
    toastJsonImported: 'Data imported',
    toastJsonErr: 'Could not read file',
    toastToday: 'Jumped to current month',
    privacyHidden: 'Balances hidden',
    privacyShown: 'Balances visible',
    addIncomeTitle: 'Add income',
    remTitle: 'Reminders (First-open only)',
    allowNotif: 'Enable web alerts',
    testNotif: 'Test alert',
    syncIcs: 'Sync to calendar (.ics) for offline alerts',
    installTitle: 'Install MaewKwak',
    pwaInstallNow: 'Install to Home Screen',
    resetConfirmTitle: 'Reset for a new user?',
    resetConfirmSub: 'All local data on this device will clear and reopen the guide.',
    resetConfirmBtn: 'Reset & start',
    cancelBtn: 'Cancel',
    tourSkip: 'Skip',
    tourPrev: 'Back',
    tourNext: 'Next',
    tourStart: 'Get started',
    envDaily: 'Daily Living',
    envBills: 'Bills & Plans',
    envEssentials: 'Essentials',
    envReserve: 'Reserve Fund',
    lockedTag: 'Locked',
    unpaidTag: 'Unpaid',
    leftTag: 'Left',
    readyTag: 'Ready',
    paidBtn: 'Paid',
    markPaidBtn: 'Mark paid',
    emptyTx: 'No extra entries this month',
    emptyBills: 'No items yet',
    noDebt: 'Debt-free',
    tips: [
      'Tap the cat for a quick tip',
      'Envelopes keep cash separate',
      'Saved locally, zero database',
      'Tap + below to log fast',
    ],
    tourSteps: [
      {
        title: '1. Hero balance & 4 envelopes',
        desc: 'Daily spending, bills, essentials, and reserve stay separated automatically so money never mixes.',
      },
      {
        title: '2. Mark bills once a month',
        desc: 'Open Bills to check off monthly payments and track installment countdowns automatically.',
      },
      {
        title: '3. Tap + to log in 3 seconds',
        desc: 'Log only essentials, medicine, or big trips — your daily living budget is already reserved.',
      },
      {
        title: '4. Pick a template & start',
        desc: 'Set daily reminders via the bell or reset anytime in Settings for another user. 100% local.',
      },
    ],
  },
};
