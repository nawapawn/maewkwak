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
  heroBalanceLabel: string;
  incomeLabel: string;
  expenseLabel: string;
  budgetUsedLabel: string;
  incomeUsedLabel: string;
  unpaidBillsHint: string;
  addExpenseBtn: string;
  addIncomeBtn: string;
  categorySummaryTitle: string;
  categorySummaryEmpty: string;
  recentTitle: string;
  filterAll: string;
  filterExpense: string;
  filterIncome: string;
  editBtn: string;
  delBtn: string;
  billsTitle: string;
  billsSub: string;
  billsAutoNote: string;
  addBillBtn: string;
  billsUnpaid: string;
  billsPaid: string;
  debtLeft: string;
  instSection: string;
  ongoingSection: string;
  summaryTitle: string;
  summarySub: string;
  netSavedLabel: string;
  chartCategoryTitle: string;
  chartTrendTitle: string;
  chartEmpty: string;
  thMonth: string;
  thIn: string;
  thOut: string;
  thBalance: string;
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
  lblDailyBudgetHint: string;
  lblMonthlyBudget: string;
  lblMonthlyBudgetHint: string;
  saveBtn: string;
  dataTitle: string;
  navHome: string;
  navBills: string;
  navSummary: string;
  navSettings: string;
  qlTitle: string;
  editTxTitle: string;
  tabExpense: string;
  tabIncome: string;
  categoryLabel: string;
  noteOptionalPlaceholder: string;
  billModalTitle: string;
  allBillsPaidTitle: string;
  allBillsPaidSub: string;
  appIconTitle: string;
  dlPng: string;
  dlSvg: string;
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
    heroBalanceLabel: 'คงเหลือเดือนนี้',
    incomeLabel: 'รายรับ',
    expenseLabel: 'รายจ่าย',
    budgetUsedLabel: 'ใช้ไปแล้วจากงบเดือนนี้',
    incomeUsedLabel: 'ใช้ไปแล้วจากรายรับ',
    unpaidBillsHint: 'บิลรอจ่าย',
    addExpenseBtn: 'จดรายจ่าย',
    addIncomeBtn: 'จดรายรับ',
    categorySummaryTitle: 'ใช้จ่ายตามหมวดหมู่',
    categorySummaryEmpty: 'ยังไม่มีรายจ่ายเดือนนี้ กดปุ่ม + เพื่อเริ่มจดได้เลย',
    recentTitle: 'รายการล่าสุด',
    filterAll: 'ทั้งหมด',
    filterExpense: 'รายจ่าย',
    filterIncome: 'รายรับ',
    editBtn: 'แก้ไข',
    delBtn: 'ลบ',
    billsTitle: 'บิลและค่าผ่อน',
    billsSub: 'รายการจ่ายประจำทุกเดือน กดติ๊กเมื่อจ่ายแล้ว',
    billsAutoNote: 'เมื่อกด "จ่ายแล้ว" ยอดจะถูกนำไปรวมในรายจ่ายเดือนนี้ให้อัตโนมัติ',
    addBillBtn: 'เพิ่มบิล',
    billsUnpaid: 'รอจ่ายเดือนนี้',
    billsPaid: 'จ่ายแล้วเดือนนี้',
    debtLeft: 'ยอดผ่อนคงเหลือรวม',
    instSection: 'รายการผ่อนชำระ',
    ongoingSection: 'บิลประจำทุกเดือน',
    summaryTitle: 'สรุปรายเดือน',
    summarySub: 'ดูภาพรวมรายรับ-รายจ่าย และหมวดที่ใช้เยอะ',
    netSavedLabel: 'คงเหลือ',
    chartCategoryTitle: 'สัดส่วนรายจ่ายเดือนนี้',
    chartTrendTitle: 'รายรับ vs รายจ่ายรายเดือน',
    chartEmpty: 'ยังไม่มีรายจ่ายในเดือนนี้',
    thMonth: 'เดือน',
    thIn: 'รายรับ',
    thOut: 'รายจ่าย',
    thBalance: 'คงเหลือ',
    settingsTitle: 'ตั้งค่า',
    settingsSub: 'ข้อมูลเก็บในเครื่องนี้เท่านั้น ปลอดภัย 100%',
    newUserCardTitle: 'คู่มือและรีเซ็ต',
    newUserCardSub: 'ดูวิธีใช้งาน หรือล้างข้อมูลเพื่อเริ่มใหม่',
    viewGuideBtn: 'ดูวิธีใช้งาน',
    resetForNewUserBtn: 'ล้างข้อมูลทั้งหมดแล้วเริ่มใหม่',
    presetTitle: 'เลือกชุดข้อมูลเริ่มต้น',
    presetStudent: 'นักศึกษา',
    presetWorker: 'คนทำงาน',
    presetBlank: 'เริ่มเปล่า',
    incomeSourcesTitle: 'รายรับประจำทุกเดือน',
    addShort: 'เพิ่ม',
    budgetConfigTitle: 'งบประมาณ (ต่อวัน / ต่อเดือน)',
    lblDailyBudget: 'งบใช้จ่ายต่อวัน (บาท/วัน)',
    lblDailyBudgetHint: 'กำหนดวงเงินที่ใช้ได้ต่อวัน (ใส่ 0 หากไม่จำกัด)',
    lblMonthlyBudget: 'งบใช้จ่ายต่อเดือน (บาท/เดือน)',
    lblMonthlyBudgetHint: 'ใส่ 0 หากไม่จำกัด (จะคิดจากงบรายวัน × จำนวนวัน หรือเทียบกับรายรับ)',
    saveBtn: 'บันทึก',
    dataTitle: 'สำรองและส่งออกข้อมูล',
    navHome: 'หน้าหลัก',
    navBills: 'บิลประจำ',
    navSummary: 'สรุป',
    navSettings: 'ตั้งค่า',
    qlTitle: 'จดรายการใหม่',
    editTxTitle: 'แก้ไขรายการ',
    tabExpense: 'รายจ่าย',
    tabIncome: 'รายรับ',
    categoryLabel: 'เลือกหมวดหมู่',
    noteOptionalPlaceholder: 'บันทึกเพิ่มเติม (ไม่ใส่ก็ได้)',
    billModalTitle: 'เพิ่ม / แก้ไขบิลประจำ',
    allBillsPaidTitle: 'จ่ายครบทุกบิลเดือนนี้แล้ว!',
    allBillsPaidSub: 'เรียบร้อย ไม่มีบิลค้างจ่ายในเดือนนี้',
    appIconTitle: 'ไอคอนแอป แมวกวัก',
    dlPng: 'โหลด .PNG',
    dlSvg: 'โหลด .SVG',
    itemsUnit: 'รายการ',
    searchEmpty: 'ไม่พบรายการที่ค้นหา',
    toastSaved: 'บันทึกเรียบร้อย',
    toastUpdated: 'แก้ไขรายการแล้ว',
    toastIncomeAdded: 'เพิ่มรายรับประจำแล้ว',
    toastPresetChanged: 'เปลี่ยนชุดข้อมูลเริ่มต้นแล้ว',
    toastNotifOn: 'เปิดการแจ้งเตือนแล้ว',
    toastNotifFallback: 'ใช้ไฟล์ปฏิทิน (.ics) แจ้งเตือนแทนได้',
    toastTestNotif: 'อย่าลืมจดรายจ่ายวันนี้นะ!',
    toastRemAdded: 'เพิ่มเวลาแจ้งเตือนแล้ว',
    toastIcsEmpty: 'เปิดเวลาแจ้งเตือนอย่างน้อย 1 รายการก่อน',
    toastIcsDone: 'ดาวน์โหลดไฟล์ปฏิทินแล้ว',
    toastCsvDone: 'ส่งออกไฟล์ CSV แล้ว',
    toastJsonDone: 'สำรองข้อมูล JSON แล้ว',
    toastJsonInvalid: 'ไฟล์ข้อมูลไม่ถูกต้อง',
    toastJsonImported: 'นำเข้าข้อมูลเรียบร้อย',
    toastJsonErr: 'ไม่สามารถอ่านไฟล์ได้',
    toastToday: 'กลับมาเดือนปัจจุบันแล้ว',
    privacyHidden: 'ซ่อนยอดเงินแล้ว',
    privacyShown: 'แสดงยอดเงินแล้ว',
    addIncomeTitle: 'เพิ่มรายรับประจำ',
    remTitle: 'ตั้งเวลาเตือนจดรายจ่าย',
    allowNotif: 'เปิดแจ้งเตือนเว็บ',
    testNotif: 'ทดสอบเตือน',
    syncIcs: 'เพิ่มลงปฏิทินมือถือ (.ics)',
    installTitle: 'ติดตั้งแอป แมวกวัก',
    pwaInstallNow: 'ติดตั้งลงหน้าจอโฮม',
    resetConfirmTitle: 'ล้างข้อมูลทั้งหมด?',
    resetConfirmSub: 'รายการรับ-จ่าย บิล และการตั้งค่าทั้งหมดในเครื่องนี้จะถูกลบ',
    resetConfirmBtn: 'ล้างข้อมูลและเริ่มใหม่',
    cancelBtn: 'ยกเลิก',
    tourSkip: 'ข้าม',
    tourPrev: 'ย้อนกลับ',
    tourNext: 'ถัดไป',
    tourStart: 'เริ่มใช้งานเลย',
    paidBtn: 'จ่ายแล้ว',
    markPaidBtn: 'ยังไม่จ่าย',
    emptyTx: 'ยังไม่มีรายการในเดือนนี้ กดปุ่ม + ด้านล่างเพื่อเริ่มจด',
    emptyBills: 'ยังไม่มีรายการ',
    noDebt: 'ไม่มีรายการผ่อนค้าง',
    tips: [
      'รายรับ − รายจ่าย = คงเหลือ ดูง่ายในที่เดียว',
      'กด + ด้านล่าง จดรายจ่ายได้ใน 3 วินาที',
      'ข้อมูลเก็บในเครื่อง 100% ไม่ส่งขึ้นเซิร์ฟเวอร์',
      'ติ๊กจ่ายบิลในแท็บ บิลประจำ ยอดตัดให้อัตโนมัติ',
    ],
    tourSteps: [
      {
        title: '1. ดูรายรับ รายจ่าย และเงินคงเหลือ',
        desc: 'หน้าหลักสรุปยอดง่ายๆ แบบ รายรับ − รายจ่าย = คงเหลือ พร้อมแถบเทียบงบเดือนนี้',
      },
      {
        title: '2. กดปุ่ม + จดไวใน 3 วินาที',
        desc: 'เลือก รายจ่าย หรือ รายรับ กดเลือกหมวดหมู่แล้วใส่จำนวนเงิน ไม่ต้องพิมพ์ชื่อก็ได้',
      },
      {
        title: '3. ติ๊กบิลประจำ & ดูสรุปรายเดือน',
        desc: 'จดบิลค่าห้อง ค่าน้ำไฟ หรือค่าผ่อนไว้ในแท็บ บิลประจำ แล้วดูกราฟสรุปได้ในแท็บ สรุป',
      },
    ],
  },
  en: {
    brand: 'MaewKwak',
    installBtn: 'Install',
    heroBalanceLabel: 'Remaining this month',
    incomeLabel: 'Income',
    expenseLabel: 'Expenses',
    budgetUsedLabel: 'Monthly budget used',
    incomeUsedLabel: 'Income spent',
    unpaidBillsHint: 'Unpaid bills',
    addExpenseBtn: 'Add Expense',
    addIncomeBtn: 'Add Income',
    categorySummaryTitle: 'Spending by category',
    categorySummaryEmpty: 'No expenses yet this month. Tap + to log your first entry.',
    recentTitle: 'Recent transactions',
    filterAll: 'All',
    filterExpense: 'Expenses',
    filterIncome: 'Income',
    editBtn: 'Edit',
    delBtn: 'Delete',
    billsTitle: 'Bills & Installments',
    billsSub: 'Monthly recurring bills — check off when paid',
    billsAutoNote: 'Marking a bill as Paid automatically adds it to this month’s expenses.',
    addBillBtn: 'Add bill',
    billsUnpaid: 'Unpaid this month',
    billsPaid: 'Paid this month',
    debtLeft: 'Remaining installments',
    instSection: 'Installments',
    ongoingSection: 'Monthly bills',
    summaryTitle: 'Monthly Summary',
    summarySub: 'See where your money goes and track monthly trends',
    netSavedLabel: 'Remaining',
    chartCategoryTitle: 'Spending breakdown',
    chartTrendTitle: 'Monthly income vs expenses',
    chartEmpty: 'No expenses recorded this month',
    thMonth: 'Month',
    thIn: 'Income',
    thOut: 'Expenses',
    thBalance: 'Balance',
    settingsTitle: 'Settings',
    settingsSub: 'Stored locally on your device, 100% private',
    newUserCardTitle: 'Guide & Reset',
    newUserCardSub: 'View quick guide or clear data to start fresh',
    viewGuideBtn: 'How to use',
    resetForNewUserBtn: 'Clear all data & start fresh',
    presetTitle: 'Starter presets',
    presetStudent: 'Student',
    presetWorker: 'Salaried',
    presetBlank: 'Blank',
    incomeSourcesTitle: 'Recurring monthly income',
    addShort: 'Add',
    budgetConfigTitle: 'Budget (Daily / Monthly)',
    lblDailyBudget: 'Daily spending budget (฿/day)',
    lblDailyBudgetHint: 'Set your daily limit (set to 0 for no daily limit)',
    lblMonthlyBudget: 'Monthly spending budget (฿/mo)',
    lblMonthlyBudgetHint: 'Set to 0 to auto-calculate from daily budget or income',
    saveBtn: 'Save',
    dataTitle: 'Backup & Export',
    navHome: 'Home',
    navBills: 'Bills',
    navSummary: 'Summary',
    navSettings: 'Settings',
    qlTitle: 'New transaction',
    editTxTitle: 'Edit transaction',
    tabExpense: 'Expense',
    tabIncome: 'Income',
    categoryLabel: 'Category',
    noteOptionalPlaceholder: 'Note (optional)',
    billModalTitle: 'Add / Edit bill',
    allBillsPaidTitle: 'All bills paid this month!',
    allBillsPaidSub: 'You have no unpaid bills left for this month.',
    appIconTitle: 'MaewKwak App Icon',
    dlPng: 'Download .PNG',
    dlSvg: 'Download .SVG',
    itemsUnit: 'items',
    searchEmpty: 'No matching entries',
    toastSaved: 'Saved',
    toastUpdated: 'Updated',
    toastIncomeAdded: 'Recurring income added',
    toastPresetChanged: 'Preset applied',
    toastNotifOn: 'Web alerts enabled',
    toastNotifFallback: 'Use calendar sync (.ics) instead',
    toastTestNotif: 'Remember to log your expenses today!',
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
    addIncomeTitle: 'Add recurring income',
    remTitle: 'Daily reminders',
    allowNotif: 'Enable web alerts',
    testNotif: 'Test alert',
    syncIcs: 'Add to phone calendar (.ics)',
    installTitle: 'Install MaewKwak',
    pwaInstallNow: 'Install to Home Screen',
    resetConfirmTitle: 'Clear all data?',
    resetConfirmSub: 'All transactions, bills, and settings on this device will be erased.',
    resetConfirmBtn: 'Clear & start fresh',
    cancelBtn: 'Cancel',
    tourSkip: 'Skip',
    tourPrev: 'Back',
    tourNext: 'Next',
    tourStart: 'Get started',
    paidBtn: 'Paid',
    markPaidBtn: 'Unpaid',
    emptyTx: 'No transactions this month. Tap + below to add one.',
    emptyBills: 'No items yet',
    noDebt: 'No active installments',
    tips: [
      'Income − Expenses = Remaining, crystal clear',
      'Tap + below to log an expense in 3 seconds',
      '100% local on your device, no account needed',
      'Check off bills in Bills tab to include them automatically',
    ],
    tourSteps: [
      {
        title: '1. Clear Income, Expenses & Balance',
        desc: 'See Income − Expenses = Remaining at a glance, with a simple monthly budget bar.',
      },
      {
        title: '2. Tap + to log in 3 seconds',
        desc: 'Choose Expense or Income, pick a category, enter the amount, and save — note is optional.',
      },
      {
        title: '3. Track Bills & Monthly Summary',
        desc: 'Check off recurring bills and installments in Bills, and see spending charts in Summary.',
      },
    ],
  },
};
