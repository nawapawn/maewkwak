import { EN_MONTHS, THAI_MONTHS } from './i18n';
import type { AppState, BillItem, Lang } from './types';

export function monthKey(y: number, m: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}`;
}

export function localISO(d: Date): string {
  return `${monthKey(d.getFullYear(), d.getMonth())}-${String(d.getDate()).padStart(2, '0')}`;
}

export function dateInViewMonth(viewYear: number, viewMonth: number): string {
  const now = new Date();
  const same = now.getFullYear() === viewYear && now.getMonth() === viewMonth;
  return localISO(same ? now : new Date(viewYear, viewMonth, 1));
}

export function formatMonthLabel(y: number, m: number, lang: Lang): string {
  return lang === 'en' ? `${EN_MONTHS[m]} ${y}` : `${THAI_MONTHS[m]} ${y + 543}`;
}

export function formatBaht(num: number): string {
  const n = Number.isFinite(num) ? num : 0;
  const hasDec = Math.abs(n % 1) > 0.004;
  return n.toLocaleString('th-TH', { minimumFractionDigits: hasDec ? 2 : 0, maximumFractionDigits: 2 }) + ' ฿';
}

export function formatMoney(num: number, privacyMode: boolean): string {
  return privacyMode ? '••••• ฿' : formatBaht(num);
}

export function getMonthDays(y: number, m: number): { daysInMonth: number; weekdays: number } {
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  let weekdays = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const dow = new Date(y, m, d).getDay();
    if (dow !== 0 && dow !== 6) weekdays++;
  }
  return { daysInMonth, weekdays };
}

export function monthOffset(state: AppState, y: number, m: number): number {
  return (y - state.baseYear) * 12 + (m - state.baseMonth);
}

export function isBillActive(state: AppState, b: BillItem, y: number, m: number): boolean {
  if (b.type !== 'installment') return true;
  const off = monthOffset(state, y, m);
  const rem = Math.max(0, (b.totalMonths || 0) - (b.paidBeforeBase || 0));
  return off >= 0 && off < rem;
}

export function getInstallmentProgress(state: AppState, b: BillItem) {
  const total = Math.max(1, Number(b.totalMonths) || 1);
  const paidBefore = Math.max(0, Number(b.paidBeforeBase) || 0);
  let paidInApp = 0;
  Object.keys(state.paidBillsByMonth).forEach((mk) => {
    if (state.paidBillsByMonth[mk] && state.paidBillsByMonth[mk][b.id]) paidInApp++;
  });
  const paidTotal = Math.min(total, paidBefore + paidInApp);
  const remaining = Math.max(0, total - paidTotal);
  return { total, paidTotal, remaining, remainingAmount: remaining * b.amount };
}

export interface MonthComputationRaw {
  mk: string;
  daysInMonth: number;
  totalIncome: number;
  dailyBudgetTotal: number;
  dailyExtraSpent: number;
  activeBills: BillItem[];
  billsTotal: number;
  billsPaidAmount: number;
  billsPaidCount: number;
  essentialsBudget: number;
  essentialsSpent: number;
  essentialsRemaining: number;
  reserveAllocated: number;
  reserveSpent: number;
}

export interface MonthComputation extends MonthComputationRaw {
  carry: number;
  reserveRemaining: number;
}

export function computeMonthRaw(state: AppState, y: number, m: number): MonthComputationRaw {
  const s = state.settings;
  const mk = monthKey(y, m);
  const { daysInMonth, weekdays } = getMonthDays(y, m);
  let baseIncome = 0;
  state.incomes.forEach((inc) => {
    if (inc.freq === 'daily_all') baseIncome += inc.amount * daysInMonth;
    else if (inc.freq === 'daily_weekdays') baseIncome += inc.amount * weekdays;
    else baseIncome += inc.amount;
  });
  const txs = state.transactions.filter((tx) => tx.monthKey === mk);
  const extraIncome = txs.filter((tx) => tx.envelope === 'extra_income').reduce((a, b) => a + b.amount, 0);
  const totalIncome = baseIncome + extraIncome;
  const dailyBudgetTotal = (Number(s.dailyBudget) || 0) * daysInMonth;
  const dailyExtraSpent = txs.filter((tx) => tx.envelope === 'daily').reduce((a, b) => a + b.amount, 0);
  const activeBills = state.bills.filter((b) => isBillActive(state, b, y, m));
  const billsTotal = activeBills.reduce((a, b) => a + b.amount, 0);
  const paidMap = state.paidBillsByMonth[mk] || {};
  const billsPaidAmount = activeBills.filter((b) => paidMap[b.id]).reduce((a, b) => a + b.amount, 0);
  const billsPaidCount = activeBills.filter((b) => paidMap[b.id]).length;
  const essentialsBudget = Number(s.essentialsBudget) || 0;
  const essentialsSpent = txs.filter((tx) => tx.envelope === 'essentials').reduce((a, b) => a + b.amount, 0);
  const essentialsRemaining = essentialsBudget - essentialsSpent;
  const reserveAllocated = totalIncome - dailyBudgetTotal - dailyExtraSpent - billsTotal - essentialsBudget;
  const reserveSpent = txs.filter((tx) => tx.envelope === 'reserve').reduce((a, b) => a + b.amount, 0);

  return {
    mk,
    daysInMonth,
    totalIncome,
    dailyBudgetTotal,
    dailyExtraSpent,
    activeBills,
    billsTotal,
    billsPaidAmount,
    billsPaidCount,
    essentialsBudget,
    essentialsSpent,
    essentialsRemaining,
    reserveAllocated,
    reserveSpent,
  };
}

export function computeMonth(state: AppState, y: number, m: number): MonthComputation {
  const s = state.settings;
  const cur = computeMonthRaw(state, y, m);
  const off = monthOffset(state, y, m);
  let carry = 0;
  if (off === 0) {
    carry = Number(s.startingReserve) || 0;
  } else if (off > 0 && off <= 600) {
    carry = Number(s.startingReserve) || 0;
    for (let i = 0; i < off; i++) {
      const d = new Date(state.baseYear, state.baseMonth + i, 1);
      const prev = computeMonthRaw(state, d.getFullYear(), d.getMonth());
      carry += prev.reserveAllocated - prev.reserveSpent;
    }
  }
  const reserveRemaining = carry + cur.reserveAllocated - cur.reserveSpent;
  return { ...cur, carry, reserveRemaining };
}

export function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
