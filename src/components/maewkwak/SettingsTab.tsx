import React, { useEffect, useState } from 'react';
import { formatMoney } from './calculations';
import { isFolderWatcherSupported } from './folderWatcher';
import type { I18nDict } from './i18n';
import { hasAndroidNotiPermission, isAndroidNative } from './nativeBridge';
import type { AppSettings, AppState, Lang } from './types';
import { NumberStepper } from './ui';

interface SettingsTabProps {
  state: AppState;
  t: I18nDict;
  onOpenAddIncome: () => void;
  onEditIncome: (id: string) => void;
  onDeleteIncome: (id: string) => void;
  onSaveSettings: (settings: AppSettings) => void;
  onChangeLang: (lang: Lang) => void;
  onOpenSlipScan: () => void;
  watchedFolderName: string | null;
  onPickSlipFolder: () => void;
  onScanFolderNow: () => void;
  onClearSlipFolder: () => void;
  onExportCsv: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onReplayTour: () => void;
  onOpenReset: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  state,
  t,
  onOpenAddIncome,
  onEditIncome,
  onDeleteIncome,
  onSaveSettings,
  onChangeLang,
  onOpenSlipScan,
  watchedFolderName,
  onPickSlipFolder,
  onScanFolderNow,
  onClearSlipFolder,
  onExportCsv,
  onExportJson,
  onImportJson,
  onReplayTour,
  onOpenReset,
}) => {
  const [dailyBudget, setDailyBudget] = useState(state.settings.dailyBudget);

  useEffect(() => {
    setDailyBudget(state.settings.dailyBudget);
  }, [state.settings]);

  const freqLabel =
    state.lang === 'en'
      ? { monthly: '/mo', daily_all: '/day', daily_weekdays: '/wkday' }
      : { monthly: '/เดือน', daily_all: '/วัน', daily_weekdays: '/จ.-ศ.' };

  return (
    <section id="tab-settings" className="space-y-5 page-enter">
      {/* Recurring Income Sources */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h3 className="section-heading p-0">{t.incomeSourcesTitle}</h3>
          <button
            type="button"
            onClick={onOpenAddIncome}
            className="min-h-[34px] px-2.5 -mr-1.5 rounded-xl text-xs font-extrabold text-orange hover:bg-orange/10 active:scale-95 transition"
          >
            + {t.addShort}
          </button>
        </div>
        <div className="flat-group divide-y divide-sand/30">
          {state.incomes.length === 0 ? (
            <div className="text-xs text-chestnut/55 p-4">{t.emptyBills}</div>
          ) : (
            state.incomes.map((inc) => (
              <div key={inc.id} className="px-4 py-3.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onEditIncome(inc.id)}
                  className="min-w-0 flex-1 text-left group"
                >
                  <div className="text-sm font-extrabold text-espresso truncate group-hover:text-orange transition">{inc.name}</div>
                  <div className="text-xs text-chestnut/65 tabular-nums">
                    {formatMoney(inc.amount, state.privacyMode)}
                    {freqLabel[inc.freq] || ''}
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditIncome(inc.id)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-chestnut/55 hover:text-orange hover:bg-orange/10 transition"
                    aria-label={t.editBtn}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteIncome(inc.id)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-chestnut/45 hover:text-crimson hover:bg-crimson/10 transition"
                    aria-label={t.delBtn}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Daily Budget */}
      <div className="space-y-2">
        <h3 className="section-heading">{state.lang === 'en' ? 'Daily Budget' : 'งบใช้จ่ายต่อวัน'}</h3>
        <div className="flat-group p-4 space-y-3.5">
          <div>
            <label htmlFor="set-daily-budget" className="block text-xs font-bold text-chestnut/75 mb-1.5">
              {t.lblDailyBudget}
            </label>
            <NumberStepper id="set-daily-budget" value={dailyBudget} onChange={setDailyBudget} min={0} step={10} />
            <p className="text-[11px] text-chestnut/65 mt-1.5">{t.lblDailyBudgetHint}</p>
          </div>
          <button
            type="button"
            onClick={() => onSaveSettings({ ...state.settings, dailyBudget: Math.max(0, dailyBudget), monthlyBudget: 0 })}
            className="w-full py-3.5 rounded-2xl bg-espresso text-white text-sm font-extrabold active:scale-[0.98] transition"
          >
            {t.saveBtn}
          </button>
        </div>
      </div>

      {/* Auto-Logging (Slip OCR & Android Bank Notification) */}
      <div className="space-y-2">
        <h3 className="section-heading">{state.lang === 'en' ? 'Auto-Logging (Slip & Bank Noti)' : 'จดอัตโนมัติ (สลิป & แจ้งเตือนธนาคาร)'}</h3>
        <div className="flat-group divide-y divide-sand/30">
          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-bold text-espresso">
                {state.lang === 'en' ? 'Auto-save scanned slips' : 'บันทึกสลิปอัตโนมัติทันที'}
              </div>
              <div className="text-xs text-chestnut/65">
                {state.lang === 'en' ? 'Save immediately when amount is detected' : 'เมื่ออ่านยอดเงินได้ จะบันทึกลงรายการให้อัตโนมัติ'}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.settings.autoSaveSlip !== false}
              aria-label={state.lang === 'en' ? 'Toggle auto-save scanned slips' : 'สลับบันทึกสลิปอัตโนมัติ'}
              onClick={() => onSaveSettings({ ...state.settings, autoSaveSlip: state.settings.autoSaveSlip === false })}
              className={`w-12 h-8 rounded-full p-1 transition-colors shrink-0 flex items-center ${
                state.settings.autoSaveSlip !== false ? 'bg-orange justify-end' : 'bg-sand/60 justify-start'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-white shadow-sm block" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (isAndroidNative()) {
                window.MaewKwakNative?.openNotificationSettings();
              } else {
                onOpenSlipScan();
              }
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF7F0] transition"
          >
            <div className="min-w-0">
              <div className="text-sm font-bold text-espresso flex items-center gap-2">
                <span>{state.lang === 'en' ? 'Bank Notification Auto-Log' : 'อ่านแจ้งเตือนธนาคารอัตโนมัติ'}</span>
                {isAndroidNative() && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${hasAndroidNotiPermission() ? 'bg-matcha/15 text-matcha' : 'bg-orange/15 text-orange'}`}>
                    {hasAndroidNotiPermission() ? 'ON' : 'OFF'}
                  </span>
                )}
              </div>
              <div className="text-xs text-chestnut/65">
                {isAndroidNative()
                  ? state.lang === 'en'
                    ? 'Tap to grant Notification Access for Thai banks'
                    : 'แตะเพื่อเปิดสิทธิ์อ่านแจ้งเตือน K PLUS, SCB, KTB, TrueMoney'
                  : state.lang === 'en'
                    ? 'Auto-runs on Android APK · Tap to scan slip or test bank noti'
                    : 'ทำงานเบื้องหลังบนแอป Android APK · แตะเพื่อสแกนสลิปหรือทดสอบแจ้งเตือน'}
              </div>
            </div>
            <svg className="w-4 h-4 text-chestnut/50 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          {/* Slip Folder Watcher (Web FileSystem Access + Android DocumentsContract) */}
          <div className="px-4 py-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-bold text-espresso flex items-center gap-2">
                  <span>{state.lang === 'en' ? 'Auto-Watch Slip Folder' : 'เฝ้าโฟลเดอร์สลิปอัตโนมัติ'}</span>
                  {watchedFolderName && (
                    <span className="px-2 py-0.5 rounded-full bg-matcha/15 text-matcha text-[10px] font-extrabold truncate max-w-[110px]">
                      {watchedFolderName}
                    </span>
                  )}
                </div>
                <div className="text-xs text-chestnut/65">
                  {watchedFolderName
                    ? state.lang === 'en'
                      ? 'Automatically reads new slip images in this folder'
                      : 'อ่านสลิปใหม่ในโฟลเดอร์นี้ให้อัตโนมัติทันทีที่มีรูปเข้า'
                    : isAndroidNative() || isFolderWatcherSupported()
                      ? state.lang === 'en'
                        ? 'Pick your bank slip folder to auto-log new slips'
                        : 'เลือกโฟลเดอร์สลิป (เช่น Pictures/K PLUS) เพื่อจดให้อัตโนมัติ'
                      : state.lang === 'en'
                        ? 'Supported on Chrome/Edge Desktop & Android APK'
                        : 'รองรับบน Chrome/Edge คอม และแอป Android APK'}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onPickSlipFolder}
                className="min-h-[36px] px-3.5 rounded-xl bg-espresso text-white text-xs font-extrabold active:scale-95 transition"
              >
                {watchedFolderName
                  ? state.lang === 'en'
                    ? 'Change folder'
                    : 'เปลี่ยนโฟลเดอร์'
                  : state.lang === 'en'
                    ? 'Choose slip folder'
                    : 'เลือกโฟลเดอร์สลิป'}
              </button>
              {watchedFolderName && (
                <>
                  <button
                    type="button"
                    onClick={onScanFolderNow}
                    className="min-h-[36px] px-3.5 rounded-xl bg-orange text-white text-xs font-extrabold active:scale-95 transition"
                  >
                    {state.lang === 'en' ? 'Scan now' : 'สแกนตอนนี้'}
                  </button>
                  {!isAndroidNative() && (
                    <button
                      type="button"
                      onClick={onClearSlipFolder}
                      className="min-h-[36px] px-3 rounded-xl bg-[#FAF7F0] border border-sand/60 text-xs font-bold text-crimson active:scale-95 transition"
                    >
                      {state.lang === 'en' ? 'Stop' : 'หยุดเฝ้า'}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Android App Update Checker */}
          {isAndroidNative() && (
            <button
              type="button"
              onClick={() => window.MaewKwakNative?.checkForAppUpdate?.()}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF7F0] transition"
            >
              <div>
                <div className="text-sm font-bold text-espresso">
                  {state.lang === 'en' ? 'Check for Android App Update' : 'เช็กอัปเดตแอปแมวกวัก (APK)'}
                </div>
                <div className="text-xs text-chestnut/65">
                  v{window.MaewKwakNative?.getAppVersion?.() || '1.0.0'} · GitHub Releases (SHA-256)
                </div>
              </div>
              <svg className="w-4 h-4 text-chestnut/50 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Language */}
      <div className="space-y-2">
        <div className="section-heading">{state.lang === 'en' ? 'Language' : 'ภาษา'}</div>
        <div className="flat-group p-1.5 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onChangeLang('th')}
            className={`min-h-[40px] rounded-2xl text-xs font-extrabold transition ${
              state.lang === 'th' ? 'bg-espresso text-white shadow-sm' : 'text-chestnut/75 hover:bg-[#FAF7F0]'
            }`}
          >
            ไทย (TH)
          </button>
          <button
            type="button"
            onClick={() => onChangeLang('en')}
            className={`min-h-[40px] rounded-2xl text-xs font-extrabold transition ${
              state.lang === 'en' ? 'bg-espresso text-white shadow-sm' : 'text-chestnut/75 hover:bg-[#FAF7F0]'
            }`}
          >
            English (EN)
          </button>
        </div>
      </div>

      {/* Backup & Export */}
      <div className="space-y-2">
        <div className="section-heading">{t.dataTitle}</div>
        <div className="flat-group grid grid-cols-3 divide-x divide-sand/30 text-center">
          <button
            type="button"
            onClick={onExportCsv}
            className="py-3.5 px-2 text-xs font-extrabold text-espresso hover:bg-[#FAF7F0] active:bg-sand/20 transition"
          >
            CSV
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="py-3.5 px-2 text-xs font-extrabold text-espresso hover:bg-[#FAF7F0] active:bg-sand/20 transition"
          >
            Backup JSON
          </button>
          <label className="py-3.5 px-2 text-xs font-extrabold text-espresso hover:bg-[#FAF7F0] active:bg-sand/20 cursor-pointer transition flex items-center justify-center">
            <span>Import JSON</span>
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onImportJson(f);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      {/* Reset & Guide */}
      <div className="space-y-2">
        <div className="section-heading">{t.newUserCardTitle}</div>
        <div className="flat-group divide-y divide-sand/30">
          <button
            type="button"
            onClick={onReplayTour}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[#FAF7F0] transition"
          >
            <div>
              <div className="text-sm font-bold text-espresso">{t.viewGuideBtn}</div>
              <div className="text-xs text-chestnut/65">{t.newUserCardSub}</div>
            </div>
            <svg className="w-4 h-4 text-chestnut/50 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={onOpenReset}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-crimson/5 transition"
          >
            <span className="text-sm font-extrabold text-crimson">{t.resetForNewUserBtn}</span>
            <svg className="w-4 h-4 text-crimson/70 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};
