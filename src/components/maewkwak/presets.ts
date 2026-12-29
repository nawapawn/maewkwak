import type { AppState, PresetName } from './types';

export const STORAGE_KEY = 'maewkwak_local_v2';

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
    settings: { dailyBudget: 0, essentialsBudget: 0, startingReserve: 0 },
    bills: [],
    paidBillsByMonth: {},
    transactions: [],
    reminders: [
      { id: 'rem-1', time: '09:00', label: 'เช็กงบวันนี้', enabled: true },
      { id: 'rem-2', time: '19:00', label: 'จดรายจ่ายวันนี้', enabled: true },
    ],
  };

  if (presetName === 'student') {
    return {
      ...base,
      incomes: [
        { id: 'inc-1', name: 'ค่าขนมรายวัน', amount: 150, freq: 'daily_all' },
        { id: 'inc-2', name: 'เงินรายเดือน', amount: 3000, freq: 'monthly' },
      ],
      settings: { dailyBudget: 120, essentialsBudget: 500, startingReserve: 0 },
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
    settings: { dailyBudget: 250, essentialsBudget: 1500, startingReserve: 0 },
    bills: [
      { id: 'bill-1', name: 'ค่าที่พัก', amount: 4500, type: 'ongoing', totalMonths: 0, paidBeforeBase: 0 },
      { id: 'bill-2', name: 'ค่าน้ำ-ไฟ-เน็ต', amount: 1200, type: 'ongoing', totalMonths: 0, paidBeforeBase: 0 },
      { id: 'bill-3', name: 'ผ่อนชำระ', amount: 1500, type: 'installment', totalMonths: 6, paidBeforeBase: 0 },
    ],
  };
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
        .map((x, idx) => ({
          id: typeof x.id === 'string' ? x.id : `tx-${idx}`,
          monthKey: typeof x.monthKey === 'string' ? x.monthKey : `${base.baseYear}-${String(base.baseMonth + 1).padStart(2, '0')}`,
          envelope: (['essentials', 'reserve', 'daily', 'extra_income'].includes(String(x.envelope))
            ? x.envelope
            : 'essentials') as AppState['transactions'][number]['envelope'],
          title: String(x.title || ''),
          amount: num(x.amount, 0),
          date: typeof x.date === 'string' ? x.date : '',
        }))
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
      dailyBudget: num(rawSettings.dailyBudget, base.settings.dailyBudget),
      essentialsBudget: num(rawSettings.essentialsBudget, base.settings.essentialsBudget),
      startingReserve: num(rawSettings.startingReserve, base.settings.startingReserve),
    },
    bills,
    paidBillsByMonth:
      r.paidBillsByMonth && typeof r.paidBillsByMonth === 'object'
        ? (r.paidBillsByMonth as Record<string, Record<string, boolean>>)
        : {},
    transactions,
    reminders,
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
