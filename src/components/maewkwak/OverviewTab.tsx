import React, { useMemo, useState } from 'react';
import { formatBaht, formatMoney, type MonthSummary } from './calculations';
import { CategoryIconSVG, ManekiSVG } from './icons';
import type { I18nDict } from './i18n';
import { ALL_CATEGORIES, getCategoryMeta } from './presets';
import type { AppState, CategoryId, TabId, TxSortMode, TxType } from './types';
import { CustomSelect } from './ui';

interface OverviewTabProps {
  state: AppState;
  month: MonthSummary;
  shortDateLabel: string;
  isCurrentMonth: boolean;
  t: I18nDict;
  onTogglePrivacy: () => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onOpenCalendar: () => void;
  onSwitchTab: (tab: TabId) => void;
  onOpenQuickLog: (type?: TxType, editId?: string, category?: CategoryId) => void;
  onOpenSlipScan: () => void;
  onDeleteTx: (id: string) => void;
}

type TxFilterValue = 'all' | 'expense' | 'income' | CategoryId;

export const OverviewTab: React.FC<OverviewTabProps> = ({
  state,
  month,
  shortDateLabel,
  isCurrentMonth,
  t,
  onTogglePrivacy,
  onPrevMonth,
  onNextMonth,
  onOpenCalendar,
  onSwitchTab,
  onOpenQuickLog,
  onOpenSlipScan,
  onDeleteTx,
}) => {
  const [catJumping, setCatJumping] = useState(false);
  const [txFilter, setTxFilter] = useState<TxFilterValue>('all');
  const [txSort, setTxSort] = useState<TxSortMode>('date_desc');
  const [txSearch, setTxSearch] = useState('');

  const isEn = state.lang === 'en';
  const allBillsPaid = month.billsPaidCount === month.activeBills.length && month.activeBills.length > 0;

  const handleMascotTap = () => {
    setCatJumping(true);
    setTimeout(() => setCatJumping(false), 1100);
  };

  const filteredTxs = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    let list = state.transactions.filter((tx) => tx.monthKey === month.mk);
    if (txFilter === 'expense' || txFilter === 'income') {
      list = list.filter((tx) => tx.type === txFilter);
    } else if (txFilter !== 'all') {
      list = list.filter((tx) => tx.category === txFilter);
    }
    if (q) {
      list = list.filter((tx) => {
        const meta = getCategoryMeta(tx.category);
        return (
          tx.title.toLowerCase().includes(q) ||
          tx.date.includes(q) ||
          meta.labelTh.toLowerCase().includes(q) ||
          meta.labelEn.toLowerCase().includes(q)
        );
      });
    }
    return [...list].sort((a, b) => {
      if (txSort === 'date_asc') return (a.date || '').localeCompare(b.date || '');
      if (txSort === 'amount_desc') return b.amount - a.amount;
      return (b.date || '').localeCompare(a.date || '');
    });
  }, [state.transactions, month.mk, txFilter, txSearch, txSort]);

  const txNetSum = useMemo(
    () => filteredTxs.reduce((sum, tx) => sum + (tx.type === 'income' ? tx.amount : -tx.amount), 0),
    [filteredTxs]
  );

  const sortLabel = isEn
    ? { date_desc: 'Newest', date_asc: 'Oldest', amount_desc: 'Highest' }[txSort]
    : { date_desc: 'ล่าสุด', date_asc: 'เก่าสุด', amount_desc: 'มากสุด' }[txSort];

  const cycleSort = () => {
    const order: TxSortMode[] = ['date_desc', 'date_asc', 'amount_desc'];
    setTxSort(order[(order.indexOf(txSort) + 1) % order.length]);
  };

  return (
    <section id="tab-overview" className="space-y-5 page-enter">
      {/* Hero Balance Card */}
      <div className="hero-card p-5 sm:p-6 text-white fade-in">
        <div className="hero-orb" />
        <div className="hero-orb-2" />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sunny/95">
                <span className="w-2 h-2 rounded-full bg-sunny" />
                <span>{t.heroBalanceLabel}</span>
              </span>
              <button
                type="button"
                onClick={onTogglePrivacy}
                className="privacy-btn"
                aria-label="Toggle balance privacy"
                aria-pressed={state.privacyMode}
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  {state.privacyMode ? (
                    <>
                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                      <line x1="2" y1="2" x2="22" y2="22" />
                    </>
                  ) : (
                    <>
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
              </button>
            </div>
            <div
              id="kpi-free-total"
              className={`font-extrabold tracking-tight tabular-nums pt-0.5 ${month.balance < 0 ? 'text-[#FF9E9E]' : 'text-white'}`}
            >
              {formatMoney(month.balance, state.privacyMode)}
            </div>
          </div>

          <div className="shrink-0 flex flex-col items-center">
            <button type="button" onClick={handleMascotTap} className="focus:outline-none active:scale-95 transition" aria-label="MaewKwak Mascot">
              <div className={`w-24 h-24 sm:w-28 sm:h-28 cat-float ${catJumping ? 'cat-jump' : ''}`}>
                <ManekiSVG pose={catJumping || allBillsPaid ? 'cheer' : 'beckon'} />
              </div>
            </button>
            <div className="flex items-center justify-center gap-0.5 -mt-1">
              <button
                type="button"
                onClick={onPrevMonth}
                className="w-8 h-8 rounded-full flex items-center justify-center text-sunny/80 hover:text-white hover:bg-white/10 active:scale-90 transition"
                aria-label="Previous month"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                onClick={onOpenCalendar}
                className="min-h-[32px] px-1 inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-sunny hover:text-white tabular-nums whitespace-nowrap active:scale-95 transition"
                aria-label={isEn ? 'Open calendar picker' : 'เปิดปฏิทินเลือกวันที่ เดือน ปี'}
              >
                <span>{shortDateLabel}</span>
                {!isCurrentMonth && <span className="w-1.5 h-1.5 rounded-full bg-orange shrink-0" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={onNextMonth}
                className="w-8 h-8 rounded-full flex items-center justify-center text-sunny/80 hover:text-white hover:bg-white/10 active:scale-90 transition"
                aria-label="Next month"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Income & Expense Summary */}
        <div className="relative z-10 mt-5 pt-4 border-t border-white/15 grid grid-cols-2 divide-x divide-white/15">
          <div className="pr-3">
            <div className="flex items-center gap-1.5 text-xs text-sunny/85 font-medium">
              <span className="w-2 h-2 rounded-full bg-[#7BE37A]" />
              <span>{t.incomeLabel}</span>
            </div>
            <div className="text-lg font-extrabold tabular-nums text-white mt-0.5">
              {formatMoney(month.totalIncome, state.privacyMode)}
            </div>
          </div>
          <div className="pl-4">
            <div className="flex items-center gap-1.5 text-xs text-sunny/85 font-medium">
              <span className="w-2 h-2 rounded-full bg-orange" />
              <span>{t.expenseLabel}</span>
            </div>
            <div className="text-lg font-extrabold tabular-nums text-sunny mt-0.5">
              {formatMoney(month.totalExpense, state.privacyMode)}
            </div>
          </div>
        </div>

        {/* Prominent Daily Budget Remaining */}
        <div className="relative z-10 mt-3.5 pt-3 border-t border-white/10 space-y-2.5">
          {month.dailyBudget > 0 ? (
            <button
              type="button"
              onClick={() => onSwitchTab('settings')}
              className="w-full text-left rounded-2xl bg-white/10 hover:bg-white/14 px-4 py-3 space-y-2 transition"
            >
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2 min-w-0">
                  <span className="text-xs font-bold text-sunny/95">{isEn ? 'Left today' : 'เหลือวันนี้'}</span>
                  <span className={`text-xl sm:text-2xl font-extrabold tabular-nums leading-none ${month.dailyRemaining < 0 ? 'text-[#FF9E9E]' : 'text-white'}`}>
                    {formatMoney(month.dailyRemaining, state.privacyMode)}
                  </span>
                </div>
                <span className="text-[11px] font-bold text-sunny/80 tabular-nums shrink-0">
                  {isEn ? 'Budget' : 'งบ'} {formatMoney(month.dailyBudget, state.privacyMode)}/{isEn ? 'd' : 'วัน'}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className={`env-progress-fill h-full rounded-full ${month.dailyPct > 100 ? 'bg-crimson' : 'bg-gradient-to-r from-sunny to-orange'}`}
                  style={{ width: `${Math.min(100, Math.max(0, month.dailyPct))}%` }}
                />
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSwitchTab('settings')}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/8 hover:bg-white/12 text-xs font-bold text-sunny/90 transition"
            >
              <span>{isEn ? 'Set daily spending budget' : 'ตั้งงบใช้จ่ายต่อวัน'}</span>
              <span>›</span>
            </button>
          )}

          {month.billsUnpaidCount > 0 && (
            <button
              type="button"
              onClick={() => onSwitchTab('bills')}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-white transition"
            >
              <span className="inline-flex items-center gap-1.5 font-bold">
                <span className="w-2 h-2 rounded-full bg-crimson" />
                {t.unpaidBillsHint} ({month.billsUnpaidCount})
              </span>
              <span className="font-extrabold tabular-nums text-sunny">
                {formatMoney(month.billsUnpaidAmount, state.privacyMode)} ›
              </span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Clear Primary Action Buttons (Expense / Scan Slip / Income) */}
      <div className="grid grid-cols-3 gap-2.5 fade-in">
        <button
          type="button"
          onClick={() => onOpenQuickLog('expense')}
          className="flex items-center justify-center gap-1.5 py-3.5 px-2.5 rounded-2xl bg-orange text-white text-xs sm:text-sm font-extrabold shadow-sm active:scale-[0.98] transition"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span className="truncate">{t.addExpenseBtn}</span>
        </button>
        <button
          type="button"
          onClick={onOpenSlipScan}
          className="flex items-center justify-center gap-1.5 py-3.5 px-2.5 rounded-2xl bg-espresso text-sunny text-xs sm:text-sm font-extrabold shadow-sm active:scale-[0.98] transition"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 7V5a2 2 0 0 1 2-2h2" />
            <path d="M16 3h2a2 2 0 0 1 2 2v2" />
            <path d="M20 17v2a2 2 0 0 1-2 2h-2" />
            <path d="M8 21H6a2 2 0 0 1-2-2v-2" />
            <line x1="7" y1="12" x2="17" y2="12" />
          </svg>
          <span className="truncate">{isEn ? 'Scan Slip' : 'สแกนสลิป'}</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenQuickLog('income')}
          className="flex items-center justify-center gap-1.5 py-3.5 px-2.5 rounded-2xl bg-white border border-sand/60 text-matcha text-xs sm:text-sm font-extrabold shadow-sm hover:border-matcha/50 active:scale-[0.98] transition"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span className="truncate">{t.addIncomeBtn}</span>
        </button>
      </div>

      {/* Spending by Category */}
      <div className="space-y-2.5 fade-in">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-extrabold text-espresso">{t.categorySummaryTitle}</h2>
          <button
            type="button"
            onClick={() => onSwitchTab('projection')}
            className="min-h-[34px] px-2.5 -mr-1.5 rounded-xl text-xs font-extrabold text-orange hover:bg-orange/10 active:scale-95 transition"
          >
            {isEn ? 'See summary ›' : 'ดูกราฟสรุป ›'}
          </button>
        </div>

        <div className="flat-group p-4">
          {month.categoryBreakdown.length === 0 ? (
            <div className="py-3 text-center text-xs text-chestnut/60">{t.categorySummaryEmpty}</div>
          ) : (
            <div className="space-y-3">
              {month.categoryBreakdown.slice(0, 5).map((item) => {
                const meta = getCategoryMeta(item.category);
                const pct = month.totalExpense > 0 ? Math.round((item.amount / month.totalExpense) * 100) : 0;
                const isSelected = txFilter === item.category;
                return (
                  <button
                    key={item.category}
                    type="button"
                    onClick={() => setTxFilter(isSelected ? 'all' : item.category)}
                    className={`w-full text-left flex items-center gap-3 p-1.5 -mx-1.5 rounded-xl transition ${
                      isSelected ? 'bg-sunny/25' : 'hover:bg-[#FAF7F0]'
                    }`}
                  >
                    <CategoryIconSVG id={item.category} className="w-9 h-9 shrink-0" />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-espresso truncate">{isEn ? meta.labelEn : meta.labelTh}</span>
                        <span className="font-extrabold tabular-nums text-espresso shrink-0">
                          {formatMoney(item.amount, state.privacyMode)}{' '}
                          <span className="text-chestnut/60 font-semibold">({pct}%)</span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-sand/30 overflow-hidden">
                        <div
                          className="env-progress-fill h-full rounded-full"
                          style={{ width: `${Math.max(4, pct)}%`, backgroundColor: meta.color }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="space-y-2.5 fade-in">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="text-base font-extrabold text-espresso">{t.recentTitle}</h3>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={cycleSort} className="mk-sort-btn" aria-label="Sort">
              <svg className="w-3.5 h-3.5 text-orange" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 4v16" />
                <path d="M3 8l4-4 4 4" />
                <path d="M17 20V4" />
                <path d="M13 16l4 4 4-4" />
              </svg>
              <span>{sortLabel}</span>
            </button>
            <CustomSelect<TxFilterValue>
              compact
              value={txFilter}
              onChange={setTxFilter}
              ariaLabel="Filter transactions"
              options={[
                { value: 'all', label: t.filterAll },
                { value: 'expense', label: t.filterExpense },
                { value: 'income', label: t.filterIncome },
                ...ALL_CATEGORIES.map((c) => ({
                  value: c.id as TxFilterValue,
                  label: isEn ? c.labelEn : c.labelTh,
                })),
              ]}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <svg className="w-3.5 h-3.5 text-chestnut/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              value={txSearch}
              onChange={(e) => setTxSearch(e.target.value)}
              placeholder={isEn ? 'Search transactions...' : 'ค้นหารายการ...'}
              className="field w-full pl-8 pr-3 py-2 text-xs bg-white"
            />
          </div>
          {filteredTxs.length > 0 && (
            <span className="px-2.5 py-1.5 rounded-full bg-white border border-sand/50 text-[11px] font-extrabold text-espresso tabular-nums shrink-0">
              {filteredTxs.length} {isEn ? (filteredTxs.length === 1 ? 'item' : 'items') : t.itemsUnit} ·{' '}
              {state.privacyMode ? '••••• ฿' : `${txNetSum > 0 ? '+' : ''}${formatBaht(txNetSum)}`}
            </span>
          )}
        </div>

        <div className="flat-group px-4 divide-y divide-sand/25">
          {filteredTxs.length === 0 ? (
            <div className="py-6 text-center text-xs text-chestnut/60">{txSearch.trim() ? t.searchEmpty : t.emptyTx}</div>
          ) : (
            filteredTxs.map((tx) => {
              const isInc = tx.type === 'income';
              const meta = getCategoryMeta(tx.category);
              const catLabel = isEn ? meta.labelEn : meta.labelTh;
              return (
                <div key={tx.id} className="tx-row -mx-4 px-4 py-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenQuickLog(tx.type, tx.id)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left"
                  >
                    <CategoryIconSVG id={tx.category} className="w-10 h-10 shrink-0" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-sm font-bold text-espresso truncate">{tx.title || catLabel}</span>
                        {tx.source && tx.source !== 'manual' && (
                          <span className="px-1.5 py-0.5 rounded-md bg-sunny/45 text-[10px] font-extrabold text-chestnut shrink-0">
                            {tx.source === 'notification' ? 'Noti' : isEn ? 'Slip' : 'สลิป'}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-chestnut/65 tabular-nums flex items-center gap-1 min-w-0">
                        <span className="truncate">{catLabel}</span>
                        <span className="shrink-0">· {tx.date.slice(5)}</span>
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`text-sm font-extrabold tabular-nums ${isInc ? 'text-matcha' : 'text-espresso'}`}>
                      {state.privacyMode ? '•••• ฿' : `${isInc ? '+' : '-'}${formatBaht(tx.amount)}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenQuickLog(tx.type, tx.id)}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-chestnut/55 hover:text-orange hover:bg-orange/10 active:scale-90 transition"
                      aria-label={t.editBtn}
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTx(tx.id)}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-chestnut/45 hover:text-crimson hover:bg-crimson/10 active:scale-90 transition"
                      aria-label={t.delBtn}
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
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
