import type { AppState, CategoryId, CategoryMeta, PresetName, TxType } from './types';

export const STORAGE_KEY = 'maewkwak_local_v2';

export const EXPENSE_CATEGORIES: CategoryMeta[] = [
  { id: 'food', type: 'expense', labelTh: 'อาหาร', labelEn: 'Food', color: '#FF9501', bg: '#FFF4E0' },
  { id: 'transport', type: 'expense', labelTh: 'เดินทาง', labelEn: 'Transport', color: '#D98A1C', bg: '#FFF7E4' },
  { id: 'shopping', type: 'expense', labelTh: 'ช้อปปิ้ง', labelEn: 'Shopping', color: '#58210A', bg: '#F7EFE6' },
  { id: 'bills', type: 'expense', labelTh: 'บิล/ที่พัก', labelEn: 'Bills', color: '#C70B24', bg: '#FDECEC' },
  { id: 'health', type: 'expense', labelTh: 'สุขภาพ', labelEn: 'Health', color: '#437C37', bg: '#ECF6EA' },
  { id: 'other', type: 'expense', labelTh: 'อื่นๆ', labelEn: 'Other', color: '#6E5A54', bg: '#F2EEE8' },
];

export const INCOME_CATEGORIES: CategoryMeta[] = [
  { id: 'salary', type: 'income', labelTh: 'เงินเดือน', labelEn: 'Salary', color: '#437C37', bg: '#ECF6EA' },
  { id: 'freelance', type: 'income', labelTh: 'รายได้เสริม', labelEn: 'Side Income', color: '#2F7D57', bg: '#E8F7F0' },
  { id: 'bonus', type: 'income', labelTh: 'โบนัส/อื่นๆ', labelEn: 'Bonus', color: '#D98A1C', bg: '#FFF7E4' },
];

export const ALL_CATEGORIES: CategoryMeta[] = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function getCategoryMeta(id: CategoryId): CategoryMeta {
  return ALL_CATEGORIES.find((c) => c.id === id) || EXPENSE_CATEGORIES[5];
}

export function getPresetData(presetName: PresetName = 'worker'): AppState {
  const now = new Date();
  const base: AppState = {
    lang: 'th',
    privacyMode: false,
    onboardingDone: false,
    firstOpenAlertShown: false,
    baseYear: now.getFullYear(),
    baseMonth: now.getMonth(),
    viewYear: now.getFullYear(),
    viewMonth: now.getMonth(),
    horizon: 6,
    incomes: [],
    settings: { dailyBudget: 0, monthlyBudget: 0, autoSaveSlip: true },
    bills: [],
    paidBillsByMonth: {},
    transactions: [],
    reminders: [
      { id: 'rem-1', time: '09:00', label: 'เช็กยอดเงินวันนี้', enabled: true },
      { id: 'rem-2', time: '19:00', label: 'จดรายจ่ายวันนี้', enabled: true },
    ],
    merchantCategories: {},
  };

  if (presetName === 'student') {
    return {
      ...base,
      incomes: [
        { id: 'inc-1', name: 'ค่าขนมรายวัน', amount: 150, freq: 'daily_all' },
        { id: 'inc-2', name: 'เงินรายเดือน', amount: 3000, freq: 'monthly' },
      ],
      settings: { dailyBudget: 150, monthlyBudget: 5000, autoSaveSlip: true },
      bills: [
        { id: 'bill-1', name: 'ค่าเน็ต / มือถือ', amount: 250, type: 'ongoing', totalMonths: 0, paidBeforeBase: 0 },
        { id: 'bill-2', name: 'ผ่อนอุปกรณ์', amount: 700, type: 'installment', totalMonths: 6, paidBeforeBase: 0 },
      ],
    };
  }

  if (presetName === 'blank') {
    return base;
  }

  return {
    ...base,
    incomes: [{ id: 'inc-1', name: 'เงินเดือน', amount: 20000, freq: 'monthly' }],
    settings: { dailyBudget: 250, monthlyBudget: 12000, autoSaveSlip: true },
    bills: [
      { id: 'bill-1', name: 'ค่าที่พัก', amount: 4500, type: 'ongoing', totalMonths: 0, paidBeforeBase: 0 },
      { id: 'bill-2', name: 'ค่าน้ำ-ไฟ-เน็ต', amount: 1200, type: 'ongoing', totalMonths: 0, paidBeforeBase: 0 },
      { id: 'bill-3', name: 'ผ่อนชำระ', amount: 1500, type: 'installment', totalMonths: 6, paidBeforeBase: 0 },
    ],
  };
}

function migrateLegacyTx(x: Record<string, unknown>): { type: TxType; category: CategoryId } {
  const validExp = EXPENSE_CATEGORIES.map((c) => c.id);
  const validInc = INCOME_CATEGORIES.map((c) => c.id);

  if (x.type === 'income' && validInc.includes(x.category as CategoryId)) {
    return { type: 'income', category: x.category as CategoryId };
  }
  if (x.type === 'expense' && validExp.includes(x.category as CategoryId)) {
    return { type: 'expense', category: x.category as CategoryId };
  }

  // Migrate legacy v1/v2 envelope format
  const env = String(x.envelope || '');
  if (env === 'extra_income') return { type: 'income', category: 'freelance' };
  if (env === 'daily') return { type: 'expense', category: 'food' };
  if (env === 'essentials') return { type: 'expense', category: 'shopping' };
  if (env === 'reserve') return { type: 'expense', category: 'other' };

  return { type: 'expense', category: 'other' };
}

export function sanitizeState(raw: unknown): AppState {
  const base = getPresetData('worker');
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;
  const num = (v: unknown, fb = 0) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? n : fb;
  };
  const validIntMonth = (v: unknown, fb: number) =>
    Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) <= 11 ? Number(v) : fb;

  const rawSettings = (r.settings && typeof r.settings === 'object' ? r.settings : {}) as Record<string, unknown>;

  const dailyBudget = rawSettings.dailyBudget !== undefined ? num(rawSettings.dailyBudget, 0) : base.settings.dailyBudget;
  let monthlyBudget = base.settings.monthlyBudget;
  if (rawSettings.monthlyBudget !== undefined) {
    monthlyBudget = num(rawSettings.monthlyBudget, 0);
  } else if (rawSettings.dailyBudget !== undefined || rawSettings.essentialsBudget !== undefined) {
    monthlyBudget = Math.round(num(rawSettings.dailyBudget, 0) * 30 + num(rawSettings.essentialsBudget, 0));
  }

  const incomes = Array.isArray(r.incomes)
    ? r.incomes
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
        .map((x, idx) => ({
          id: typeof x.id === 'string' ? x.id : `inc-${idx}`,
          name: String(x.name || ''),
          amount: num(x.amount, 0),
          freq: (x.freq === 'daily_all' || x.freq === 'daily_weekdays' ? x.freq : 'monthly') as AppState['incomes'][number]['freq'],
        }))
    : base.incomes;

  const bills = Array.isArray(r.bills)
    ? r.bills
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
        .map((x, idx) => ({
          id: typeof x.id === 'string' ? x.id : `bill-${idx}`,
          name: String(x.name || ''),
          amount: num(x.amount, 0),
          type: (x.type === 'installment' ? 'installment' : 'ongoing') as AppState['bills'][number]['type'],
          totalMonths: Math.floor(num(x.totalMonths, 0)),
          paidBeforeBase: Math.floor(num(x.paidBeforeBase, 0)),
        }))
    : base.bills;

  const transactions = Array.isArray(r.transactions)
    ? r.transactions
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
        .map((x, idx) => {
          const { type, category } = migrateLegacyTx(x);
          const src = x.source === 'notification' || x.source === 'slip' ? x.source : 'manual';
          return {
            id: typeof x.id === 'string' ? x.id : `tx-${idx}`,
            monthKey: typeof x.monthKey === 'string' ? x.monthKey : `${base.baseYear}-${String(base.baseMonth + 1).padStart(2, '0')}`,
            type,
            category,
            title: String(x.title || ''),
            amount: num(x.amount, 0),
            date: typeof x.date === 'string' ? x.date : '',
            timestamp: typeof x.timestamp === 'number' && Number.isFinite(x.timestamp) ? x.timestamp : undefined,
            source: src as AppState['transactions'][number]['source'],
            slipHash: typeof x.slipHash === 'string' ? x.slipHash : undefined,
            counterparty: typeof x.counterparty === 'string' ? x.counterparty : undefined,
          };
        })
    : [];

  const reminders = Array.isArray(r.reminders)
    ? r.reminders
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
        .map((x, idx) => ({
          id: typeof x.id === 'string' ? x.id : `rem-${idx}`,
          time: typeof x.time === 'string' ? x.time : '20:00',
          label: String(x.label || ''),
          enabled: Boolean(x.enabled),
        }))
    : base.reminders;

  return {
    lang: r.lang === 'en' ? 'en' : 'th',
    privacyMode: Boolean(r.privacyMode),
    onboardingDone: Boolean(r.onboardingDone),
    firstOpenAlertShown: Boolean(r.firstOpenAlertShown),
    baseYear: Number.isInteger(Number(r.baseYear)) ? Number(r.baseYear) : base.baseYear,
    baseMonth: validIntMonth(r.baseMonth, base.baseMonth),
    viewYear: Number.isInteger(Number(r.viewYear)) ? Number(r.viewYear) : base.viewYear,
    viewMonth: validIntMonth(r.viewMonth, base.viewMonth),
    horizon: Number(r.horizon) === 12 ? 12 : 6,
    incomes,
    settings: {
      dailyBudget,
      monthlyBudget,
      autoSaveSlip: rawSettings.autoSaveSlip !== undefined ? Boolean(rawSettings.autoSaveSlip) : true,
    },
    bills,
    paidBillsByMonth:
      r.paidBillsByMonth && typeof r.paidBillsByMonth === 'object'
        ? (r.paidBillsByMonth as Record<string, Record<string, boolean>>)
        : {},
    transactions,
    reminders,
    merchantCategories:
      r.merchantCategories && typeof r.merchantCategories === 'object'
        ? (r.merchantCategories as Record<string, CategoryId>)
        : {},
  };
}

export function loadState(): AppState {
  if (typeof window === 'undefined') return getPresetData('worker');
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('maewkwak_local_v1');
    if (raw) return sanitizeState(JSON.parse(raw));
  } catch {
    // ignore corrupted localStorage
  }
  return getPresetData('worker');
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}
