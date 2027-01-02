export type Lang = 'th' | 'en';
export type TabId = 'overview' | 'bills' | 'projection' | 'settings';
export type TxType = 'expense' | 'income';
export type TxSource = 'manual' | 'notification' | 'slip';

export type ExpenseCategoryId = 'food' | 'transport' | 'shopping' | 'bills' | 'health' | 'other';
export type IncomeCategoryId = 'salary' | 'freelance' | 'bonus';
export type CategoryId = ExpenseCategoryId | IncomeCategoryId;

export type IncomeFreq = 'monthly' | 'daily_all' | 'daily_weekdays';
export type BillType = 'ongoing' | 'installment';
export type PresetName = 'worker' | 'student' | 'blank';
export type TxSortMode = 'date_desc' | 'date_asc' | 'amount_desc';
export type ManekiPose = 'beckon' | 'cheer' | 'think' | 'mini';

export interface CategoryMeta {
  id: CategoryId;
  type: TxType;
  labelTh: string;
  labelEn: string;
  color: string;
  bg: string;
}

export interface IncomeItem {
  id: string;
  name: string;
  amount: number;
  freq: IncomeFreq;
}

export interface BillItem {
  id: string;
  name: string;
  amount: number;
  type: BillType;
  totalMonths: number;
  paidBeforeBase: number;
}

export interface TransactionItem {
  id: string;
  monthKey: string;
  type: TxType;
  category: CategoryId;
  title: string;
  amount: number;
  date: string;
  timestamp?: number;
  source?: TxSource;
  slipHash?: string;
  counterparty?: string;
}

export interface ReminderItem {
  id: string;
  time: string;
  label: string;
  enabled: boolean;
}

export interface AppSettings {
  dailyBudget: number;
  monthlyBudget: number;
  autoSaveSlip?: boolean;
}

export interface AppState {
  lang: Lang;
  privacyMode: boolean;
  onboardingDone: boolean;
  firstOpenAlertShown: boolean;
  baseYear: number;
  baseMonth: number;
  viewYear: number;
  viewMonth: number;
  horizon: 6 | 12;
  incomes: IncomeItem[];
  settings: AppSettings;
  bills: BillItem[];
  paidBillsByMonth: Record<string, Record<string, boolean>>;
  transactions: TransactionItem[];
  reminders: ReminderItem[];
  merchantCategories?: Record<string, CategoryId>;
}

export interface ToastMessage {
  id: string;
  text: string;
  undoSnapshot?: string;
}
