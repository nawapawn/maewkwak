import { EN_MONTHS, THAI_MONTHS } from './i18n';
import { EXPENSE_CATEGORIES } from './presets';
import type { AppState, BillItem, ExpenseCategoryId, Lang } from './types';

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

export function formatShortDateLabel(isoDate: string, viewYear: number, viewMonth: number, lang: Lang): string {
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(isoDate);
  const y = valid ? Number(isoDate.slice(0, 4)) : viewYear;
  const m = valid ? Number(isoDate.slice(5, 7)) - 1 : viewMonth;
  const d = valid ? Number(isoDate.slice(8, 10)) : 1;
  return lang === 'en' ? `${d} ${EN_MONTHS[m] || EN_MONTHS[0]} ${y}` : `${d} ${THAI_MONTHS[m] || THAI_MONTHS[0]} ${y + 543}`;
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
  const totalAmount = total * b.amount;
  const paidAmount = paidTotal * b.amount;
  const remainingAmount = remaining * b.amount;
  return { total, paidTotal, remaining, totalAmount, paidAmount, remainingAmount };
}

export interface CategoryBreakdownItem {
  category: ExpenseCategoryId;
  amount: number;
  count: number;
}

export interface MonthSummary {
  mk: string;
  daysInMonth: number;
  baseIncome: number;
  extraIncome: number;
  totalIncome: number;
  txExpenses: number;
  activeBills: BillItem[];
  billsTotal: number;
  billsPaidAmount: number;
  billsPaidCount: number;
  billsUnpaidAmount: number;
  billsUnpaidCount: number;
  totalExpense: number;
  balance: number;
  dailyBudget: number;
  todaySpent: number;
  dailyRemaining: number;
  dailyPct: number;
  monthlyBudget: number;
  monthlyTarget: number;
  monthlyRemaining: number;
  budgetPct: number;
  categoryBreakdown: CategoryBreakdownItem[];
}

export function computeMonth(state: AppState, y: number, m: number, focusDateIso?: string): MonthSummary {
  const mk = monthKey(y, m);
  const { daysInMonth, weekdays } = getMonthDays(y, m);

  // 1. Recurring Income + Logged Income
  let baseIncome = 0;
  state.incomes.forEach((inc) => {
    if (inc.freq === 'daily_all') baseIncome += inc.amount * daysInMonth;
    else if (inc.freq === 'daily_weekdays') baseIncome += inc.amount * weekdays;
    else baseIncome += inc.amount;
  });

  const txs = state.transactions.filter((tx) => tx.monthKey === mk);
  const extraIncome = txs.filter((tx) => tx.type === 'income').reduce((a, b) => a + b.amount, 0);
  const totalIncome = baseIncome + extraIncome;

  // 2. Logged Expenses + Paid Bills
  const expenseTxs = txs.filter((tx) => tx.type === 'expense');
  const txExpenses = expenseTxs.reduce((a, b) => a + b.amount, 0);

  const activeBills = state.bills.filter((b) => isBillActive(state, b, y, m));
  const billsTotal = activeBills.reduce((a, b) => a + b.amount, 0);
  const paidMap = state.paidBillsByMonth[mk] || {};
  const paidBills = activeBills.filter((b) => paidMap[b.id]);
  const billsPaidAmount = paidBills.reduce((a, b) => a + b.amount, 0);
  const billsPaidCount = paidBills.length;
  const billsUnpaidAmount = Math.max(0, billsTotal - billsPaidAmount);
  const billsUnpaidCount = activeBills.length - billsPaidCount;

  // Simple, crystal-clear math: Income - Expenses = Remaining Balance
  const totalExpense = txExpenses + billsPaidAmount;
  const balance = totalIncome - totalExpense;

  // Daily budget tracking (for selected date or today's date)
  const targetDayIso = focusDateIso && focusDateIso.startsWith(mk) ? focusDateIso : localISO(new Date());
  const todaySpent = expenseTxs.filter((tx) => tx.date === targetDayIso).reduce((a, b) => a + b.amount, 0);
  const dailyBudget = Number(state.settings.dailyBudget) || 0;
  const dailyRemaining = dailyBudget > 0 ? dailyBudget - todaySpent : 0;
  const dailyPct = dailyBudget > 0 ? Math.round((todaySpent / dailyBudget) * 100) : 0;

  // Monthly budget auto-derived from dailyBudget * daysInMonth (or income if dailyBudget is 0)
  const monthlyBudget = dailyBudget > 0 ? dailyBudget * daysInMonth : 0;
  const monthlyTarget = monthlyBudget > 0 ? monthlyBudget : totalIncome;
  const monthlyRemaining = monthlyTarget - totalExpense;
  const budgetPct = monthlyTarget > 0 ? Math.round((totalExpense / monthlyTarget) * 100) : 0;

  // Category breakdown (includes paid bills under 'bills')
  const catMap = new Map<ExpenseCategoryId, { amount: number; count: number }>();
  EXPENSE_CATEGORIES.forEach((c) => catMap.set(c.id as ExpenseCategoryId, { amount: 0, count: 0 }));

  expenseTxs.forEach((tx) => {
    const key = (catMap.has(tx.category as ExpenseCategoryId) ? tx.category : 'other') as ExpenseCategoryId;
    const cur = catMap.get(key)!;
    cur.amount += tx.amount;
    cur.count += 1;
  });

  if (billsPaidAmount > 0) {
    const cur = catMap.get('bills')!;
    cur.amount += billsPaidAmount;
    cur.count += billsPaidCount;
  }

  const categoryBreakdown: CategoryBreakdownItem[] = Array.from(catMap.entries())
    .map(([category, info]) => ({ category, amount: info.amount, count: info.count }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  return {
    mk,
    daysInMonth,
    baseIncome,
    extraIncome,
    totalIncome,
    txExpenses,
    activeBills,
    billsTotal,
    billsPaidAmount,
    billsPaidCount,
    billsUnpaidAmount,
    billsUnpaidCount,
    totalExpense,
    balance,
    dailyBudget,
    todaySpent,
    dailyRemaining,
    dailyPct,
    monthlyBudget,
    monthlyTarget,
    monthlyRemaining,
    budgetPct,
    categoryBreakdown,
  };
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
