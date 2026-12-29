export type Lang = 'th' | 'en';
export type TabId = 'overview' | 'bills' | 'projection' | 'settings';
export type EnvelopeId = 'essentials' | 'reserve' | 'daily' | 'extra_income';
export type IncomeFreq = 'monthly' | 'daily_all' | 'daily_weekdays';
export type BillType = 'ongoing' | 'installment';
export type PresetName = 'worker' | 'student' | 'blank';
export type TxSortMode = 'date_desc' | 'date_asc' | 'amount_desc';
export type ManekiPose = 'beckon' | 'cheer' | 'think' | 'mini';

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
  envelope: EnvelopeId;
  title: string;
  amount: number;
  date: string;
}

export interface ReminderItem {
  id: string;
  time: string;
  label: string;
  enabled: boolean;
}

export interface AppSettings {
  dailyBudget: number;
  essentialsBudget: number;
  startingReserve: number;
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
}

export interface ToastMessage {
  id: string;
  text: string;
  undoSnapshot?: string;
}
