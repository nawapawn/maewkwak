import React from 'react';
import { formatMoney, getInstallmentProgress, isBillActive, type MonthSummary } from './calculations';
import type { I18nDict } from './i18n';
import type { AppState } from './types';

interface BillsTabProps {
  state: AppState;
  month: MonthSummary;
  t: I18nDict;
  onOpenAddBill: () => void;
  onEditBill: (id: string) => void;
  onDeleteBill: (id: string) => void;
  onToggleBillPaid: (id: string) => void;
}

const PaidCheckIcon = () => (
  <svg className="w-3.5 h-3.5 inline-block mr-1 -mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export const BillsTab: React.FC<BillsTabProps> = ({
  state,
  month,
  t,
  onOpenAddBill,
  onEditBill,
  onDeleteBill,
  onToggleBillPaid,
}) => {
  const paidMap = state.paidBillsByMonth[month.mk] || {};
  const allPaid = month.activeBills.length > 0 && month.billsPaidCount === month.activeBills.length;
  const installments = state.bills.filter((b) => b.type === 'installment');
  const ongoing = state.bills.filter((b) => b.type !== 'installment');
  const debtLeft = installments.reduce((sum, b) => sum + getInstallmentProgress(state, b).remainingAmount, 0);
  const debtPaidTotal = installments.reduce((sum, b) => sum + getInstallmentProgress(state, b).paidAmount, 0);
  const debtNetTotal = installments.reduce((sum, b) => sum + getInstallmentProgress(state, b).totalAmount, 0);
  const isEn = state.lang === 'en';

  return (
    <section id="tab-bills" className="space-y-5 page-enter">
      <div className="page-banner flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight">{t.billsTitle}</h2>
          <p className="text-xs text-sand mt-0.5">{t.billsSub}</p>
        </div>
        <button
          type="button"
          onClick={onOpenAddBill}
          className="px-4 py-2 rounded-full bg-orange text-white text-xs font-extrabold shrink-0 active:scale-95 transition"
        >
          + {t.addBillBtn}
        </button>
      </div>

      {allPaid && (
        <div className="rounded-2xl px-4 py-3 bg-matcha/12 border border-matcha/30 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-matcha text-white flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-matcha">{t.allBillsPaidTitle}</div>
            <div className="text-xs text-espresso/80">{t.allBillsPaidSub}</div>
          </div>
        </div>
      )}

      <div className="flat-group grid grid-cols-2 divide-x divide-sand/30">
        <div className="p-4">
          <div className="text-xs text-chestnut/70 font-medium">{t.billsUnpaid}</div>
          <div className="text-xl font-extrabold tabular-nums text-crimson mt-0.5">
            {formatMoney(month.billsUnpaidAmount, state.privacyMode)}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-chestnut/70 font-medium">{t.billsPaid}</div>
          <div className="text-xl font-extrabold tabular-nums text-matcha mt-0.5">
            {formatMoney(month.billsPaidAmount, state.privacyMode)}
          </div>
        </div>
      </div>

      <p className="text-xs text-chestnut/70 px-1">{t.billsAutoNote}</p>

      {/* Recurring Monthly Bills */}
      <div className="space-y-2">
        <h3 className="section-heading">{t.ongoingSection}</h3>
        <div className="flat-group divide-y divide-sand/30">
          {ongoing.length === 0 ? (
            <div className="p-4 text-xs text-chestnut/55">{t.emptyBills}</div>
          ) : (
            ongoing.map((b) => {
              const paid = Boolean(paidMap[b.id]);
              return (
                <div key={b.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-espresso truncate">{b.name}</div>
                    <div className="text-xs text-chestnut/65 tabular-nums">{formatMoney(b.amount, state.privacyMode)}</div>
                    <div className="flex items-center gap-1.5 mt-1.5 -ml-2 text-xs">
                      <button
                        type="button"
                        onClick={() => onEditBill(b.id)}
                        className="min-h-[34px] px-2.5 rounded-xl font-bold text-chestnut/75 hover:text-espresso hover:bg-[#FAF7F0] active:scale-95 transition"
                      >
                        {t.editBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBill(b.id)}
                        className="min-h-[34px] px-2.5 rounded-xl font-bold text-crimson/85 hover:text-crimson hover:bg-crimson/8 active:scale-95 transition"
                      >
                        {t.delBtn}
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBillPaid(b.id)}
                    className={`px-3.5 py-2 rounded-full text-xs font-extrabold shrink-0 active:scale-95 transition ${
                      paid ? 'bg-matcha text-white' : 'bg-[#FAF7F0] border border-sand/70 text-espresso hover:border-orange'
                    }`}
                  >
                    {paid && <PaidCheckIcon />}
                    {paid ? t.paidBtn : t.markPaidBtn}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Installments */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-1 px-1">
          <h3 className="section-heading p-0 text-crimson">{t.instSection}</h3>
        </div>

        {installments.length > 0 && (
          <div className="flat-group grid grid-cols-3 divide-x divide-sand/30 text-center">
            <div className="p-3">
              <div className="text-[11px] font-bold text-chestnut/70">{isEn ? 'Total' : 'ยอดสุทธิรวม'}</div>
              <div className="text-xs sm:text-sm font-extrabold tabular-nums text-espresso mt-0.5 truncate">
                {formatMoney(debtNetTotal, state.privacyMode)}
              </div>
            </div>
            <div className="p-3">
              <div className="text-[11px] font-bold text-chestnut/70">{isEn ? 'Paid' : 'จ่ายไปแล้ว'}</div>
              <div className="text-xs sm:text-sm font-extrabold tabular-nums text-matcha mt-0.5 truncate">
                {formatMoney(debtPaidTotal, state.privacyMode)}
              </div>
            </div>
            <div className="p-3">
              <div className="text-[11px] font-bold text-chestnut/70">{isEn ? 'Remaining' : 'คงเหลือ'}</div>
              <div className={`text-xs sm:text-sm font-extrabold tabular-nums mt-0.5 truncate ${debtLeft > 0 ? 'text-crimson' : 'text-matcha'}`}>
                {formatMoney(debtLeft, state.privacyMode)}
              </div>
            </div>
          </div>
        )}

        <div className="flat-group divide-y divide-sand/30">
          {installments.length === 0 ? (
            <div className="p-4 text-xs text-chestnut/55">{t.noDebt}</div>
          ) : (
            installments.map((b) => {
              const active = isBillActive(state, b, state.viewYear, state.viewMonth);
              const paid = Boolean(paidMap[b.id]);
              const prog = getInstallmentProgress(state, b);
              const pct = Math.min(100, (prog.paidTotal / prog.total) * 100);
              return (
                <div key={b.id} className={`p-4 space-y-2.5 ${!active ? 'opacity-55' : ''}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-espresso truncate">{b.name}</div>
                      <div className="text-xs text-chestnut/65 tabular-nums">
                        {formatMoney(b.amount, state.privacyMode)}/{isEn ? 'mo' : 'งวด'} ·{' '}
                        {isEn ? `${prog.paidTotal}/${prog.total} paid` : `จ่ายแล้ว ${prog.paidTotal}/${prog.total} งวด`}
                      </div>
                    </div>
                    {active ? (
                      <button
                        type="button"
                        onClick={() => onToggleBillPaid(b.id)}
                        className={`px-3.5 py-2 rounded-full text-xs font-extrabold shrink-0 active:scale-95 transition ${
                          paid ? 'bg-matcha text-white' : 'bg-[#FAF7F0] border border-sand/70 text-espresso hover:border-orange'
                        }`}
                      >
                        {paid && <PaidCheckIcon />}
                        {paid ? t.paidBtn : t.markPaidBtn}
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-matcha">{isEn ? 'Completed' : 'ผ่อนครบแล้ว'}</span>
                    )}
                  </div>
                  <div className="h-1.5 w-full bg-sand/35 rounded-full overflow-hidden">
                    <div className="env-progress-fill h-full bg-matcha rounded-full" style={{ width: `${pct.toFixed(0)}%` }} />
                  </div>
                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#FAF7F0] border border-sand/35 px-3 py-2 text-center">
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-semibold text-chestnut/70">{isEn ? 'Total' : 'ยอดสุทธิ'}</div>
                      <div className="text-xs font-extrabold tabular-nums text-espresso truncate">
                        {formatMoney(prog.totalAmount, state.privacyMode)}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-semibold text-chestnut/70">{isEn ? 'Paid' : 'จ่ายไปแล้ว'}</div>
                      <div className="text-xs font-extrabold tabular-nums text-matcha truncate">
                        {formatMoney(prog.paidAmount, state.privacyMode)}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-semibold text-chestnut/70">{isEn ? 'Left' : 'คงเหลือ'}</div>
                      <div className={`text-xs font-extrabold tabular-nums truncate ${prog.remainingAmount > 0 ? 'text-crimson' : 'text-matcha'}`}>
                        {formatMoney(prog.remainingAmount, state.privacyMode)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 -ml-2 text-xs">
                    <button
                      type="button"
                      onClick={() => onEditBill(b.id)}
                      className="min-h-[34px] px-2.5 rounded-xl font-bold text-chestnut/75 hover:text-espresso hover:bg-[#FAF7F0] active:scale-95 transition"
                    >
                      {t.editBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBill(b.id)}
                      className="min-h-[34px] px-2.5 rounded-xl font-bold text-crimson/85 hover:text-crimson hover:bg-crimson/8 active:scale-95 transition"
                    >
                      {t.delBtn}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
