import type { CategoryId, TxSource, TxType } from './types';

export interface NativeIngestPayload {
  type?: TxType;
  amount?: number;
  title?: string;
  body?: string;
  date?: string;
  timestamp?: number;
  category?: CategoryId;
  counterparty?: string;
  source?: TxSource;
  slipHash?: string;
  rawText?: string;
}

export interface WidgetSummaryPayload {
  dailyBudget: number;
  todaySpent: number;
  dailyRemaining: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  monthLabel: string;
  updatedAt: number;
}

export interface MaewKwakNativeBridge {
  isNotificationPermissionGranted: () => boolean;
  openNotificationSettings: () => void;
  flushPendingTransactions: () => string;
  syncWidgetSummary?: (json: string) => void;
  pickSlipFolder?: () => void;
  getSlipFolderName?: () => string;
  scanSlipFolderNow?: () => void;
  checkForAppUpdate?: () => void;
  getAppVersion?: () => string;
}

declare global {
  interface Window {
    MaewKwakNative?: MaewKwakNativeBridge;
    __maewkwakIngest?: (payload: NativeIngestPayload | NativeIngestPayload[]) => {
      inserted: number;
      merged: number;
      duplicates: number;
    };
    __maewkwakReceiveSharedImage?: (base64DataUrl: string, filename?: string) => boolean;
  }
}

export function isAndroidNative(): boolean {
  return typeof window !== 'undefined' && Boolean(window.MaewKwakNative);
}

export function hasAndroidNotiPermission(): boolean {
  if (!isAndroidNative()) return false;
  try {
    return Boolean(window.MaewKwakNative?.isNotificationPermissionGranted());
  } catch {
    return false;
  }
}

export function pushWidgetSummaryToNative(summary: WidgetSummaryPayload): void {
  if (!isAndroidNative()) return;
  try {
    window.MaewKwakNative?.syncWidgetSummary?.(JSON.stringify(summary));
  } catch {
    // ignore
  }
}
