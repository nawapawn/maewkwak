import React, { useEffect, useState } from 'react';
import { formatMoney } from './calculations';
import type { I18nDict } from './i18n';
import type { AppSettings, AppState, PresetName } from './types';
import { NumberStepper } from './ui';

interface SettingsTabProps {
  state: AppState;
  t: I18nDict;
  onApplyPreset: (preset: PresetName) => void;
  onOpenAddIncome: () => void;
  onDeleteIncome: (id: string) => void;
  onSaveSettings: (settings: AppSettings) => void;
  onExportCsv: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onReplayTour: () => void;
  onOpenReset: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  state,
  t,
  onApplyPreset,
  onOpenAddIncome,
  onDeleteIncome,
  onSaveSettings,
  onExportCsv,
  onExportJson,
  onImportJson,
  onReplayTour,
  onOpenReset,
}) => {
  const [dailyBudget, setDailyBudget] = useState(state.settings.dailyBudget);
  const [essentialsBudget, setEssentialsBudget] = useState(state.settings.essentialsBudget);
  const [startingReserve, setStartingReserve] = useState(state.settings.startingReserve);

  useEffect(() => {
    setDailyBudget(state.settings.dailyBudget);
    setEssentialsBudget(state.settings.essentialsBudget);
    setStartingReserve(state.settings.startingReserve);
  }, [state.settings]);

  const freqLabel =
    state.lang === 'en'
      ? { monthly: '/mo', daily_all: '/day', daily_weekdays: '/wkday' }
      : { monthly: '/ด.', daily_all: '/วัน', daily_weekdays: '/จ.-ศ.' };

  return (
    <section id="tab-settings" className="space-y-5 page-enter">
      <div className="page-banner flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight">{t.settingsTitle}</h2>
          <p className="text-xs text-sand mt-0.5">{t.settingsSub}</p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-matcha text-white text-[11px] font-extrabold shrink-0">Local Only</span>
      </div>

      {/* Starter Presets */}
      <div className="space-y-2">
        <div className="section-heading">{t.presetTitle}</div>
        <div className="flat-group grid grid-cols-3 divide-x divide-sand/30">
          <button
            type="button"
            onClick={() => onApplyPreset('student')}
            className="py-3.5 px-2 text-xs font-extrabold text-espresso hover:bg-[#FAF7F0] active:bg-sunny/25 transition"
          >
            {t.presetStudent}
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset('worker')}
            className="py-3.5 px-2 text-xs font-extrabold text-espresso hover:bg-[#FAF7F0] active:bg-sunny/25 transition"
          >
            {t.presetWorker}
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset('blank')}
            className="py-3.5 px-2 text-xs font-extrabold text-espresso hover:bg-[#FAF7F0] active:bg-sunny/25 transition"
          >
            {t.presetBlank}
          </button>
        </div>
      </div>

      {/* Income Sources */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h3 className="section-heading p-0">{t.incomeSourcesTitle}</h3>
          <button type="button" onClick={onOpenAddIncome} className="text-xs font-extrabold text-orange active:opacity-70">
            + {t.addShort}
          </button>
        </div>
        <div className="flat-group divide-y divide-sand/30">
          {state.incomes.length === 0 ? (
            <div className="text-xs text-chestnut/55 p-4">{t.emptyBills}</div>
          ) : (
            state.incomes.map((inc) => (
              <div key={inc.id} className="px-4 py-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-espresso truncate">{inc.name}</div>
                  <div className="text-xs text-chestnut/65 tabular-nums">
                    {formatMoney(inc.amount, state.privacyMode)}
                    {freqLabel[inc.freq] || ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteIncome(inc.id)}
                  className="text-chestnut/45 hover:text-crimson p-1.5"
                  aria-label={t.delBtn}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Envelope Budgets */}
      <div className="space-y-2">
        <h3 className="section-heading">{t.budgetConfigTitle}</h3>
        <div className="flat-group p-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="set-daily-budget" className="block text-xs font-bold text-chestnut/75 mb-1.5">
                {t.lblDailyBudget}
              </label>
              <NumberStepper id="set-daily-budget" value={dailyBudget} onChange={setDailyBudget} min={0} step={10} />
            </div>
            <div>
              <label htmlFor="set-essentials-budget" className="block text-xs font-bold text-chestnut/75 mb-1.5">
                {t.lblEssBudget}
              </label>
              <NumberStepper id="set-essentials-budget" value={essentialsBudget} onChange={setEssentialsBudget} min={0} step={50} />
            </div>
          </div>
          <div>
            <label htmlFor="set-starting-reserve" className="block text-xs font-bold text-chestnut/75 mb-1.5">
              {t.lblStartReserve}
            </label>
            <NumberStepper id="set-starting-reserve" value={startingReserve} onChange={setStartingReserve} min={0} step={100} />
          </div>
          <button
            type="button"
            onClick={() =>
              onSaveSettings({
                dailyBudget: Math.max(0, dailyBudget),
                essentialsBudget: Math.max(0, essentialsBudget),
                startingReserve: Math.max(0, startingReserve),
              })
            }
            className="w-full py-3.5 rounded-2xl bg-espresso text-white text-sm font-extrabold active:scale-[0.98] transition"
          >
            {t.saveBtn}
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
