import React, { useMemo, useState } from 'react';
import { formatBaht, formatMoney, type MonthComputation } from './calculations';
import { EnvelopeIconSVG, ManekiSVG } from './icons';
import type { I18nDict } from './i18n';
import type { AppState, EnvelopeId, TabId, TxSortMode } from './types';
import { CustomSelect } from './ui';

interface OverviewTabProps {
  state: AppState;
  month: MonthComputation;
  t: I18nDict;
  onTogglePrivacy: () => void;
  onSwitchTab: (tab: TabId) => void;
  onOpenQuickLog: (env?: EnvelopeId, editId?: string) => void;
  onCommitBigSpend: (title: string, amount: number) => void;
  onDeleteTx: (id: string) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  state,
  month,
  t,
  onTogglePrivacy,
  onSwitchTab,
  onOpenQuickLog,
  onCommitBigSpend,
  onDeleteTx,
}) => {
  const [tipIdx, setTipIdx] = useState(0);
  const [catJumping, setCatJumping] = useState(false);
  const [tripName, setTripName] = useState('');
  const [tripAmount, setTripAmount] = useState('');
  const [txFilter, setTxFilter] = useState<'all' | EnvelopeId>('all');
  const [txSort, setTxSort] = useState<TxSortMode>('date_desc');
  const [txSearch, setTxSearch] = useState('');

  const isEn = state.lang === 'en';
  const lockedTotal = month.dailyBudgetTotal + month.billsTotal;
  const freeTotal = month.essentialsRemaining + month.reserveRemaining;
  const allBillsPaid = month.billsPaidCount === month.activeBills.length && month.activeBills.length > 0;
  const ratioPct = month.totalIncome > 0 ? Math.round((lockedTotal / month.totalIncome) * 100) : 0;

  const handleMascotTap = () => {
    setTipIdx((v) => v + 1);
    setCatJumping(true);
    setTimeout(() => setCatJumping(false), 1100);
  };

  const envelopes = useMemo(
    () => [
      {
        id: 'daily',
        title: t.envDaily,
        tag: t.lockedTag,
        tagCls: 'bg-sunny/75 text-chestnut',
        value: formatMoney(month.dailyBudgetTotal, state.privacyMode),
        isNeg: false,
        sub: `${formatMoney(state.settings.dailyBudget, state.privacyMode)}/${isEn ? 'd' : 'วัน'}`,
        pct: month.dailyBudgetTotal > 0 ? Math.min(100, Math.max(0, ((month.dailyBudgetTotal - month.dailyExtraSpent) / month.dailyBudgetTotal) * 100)) : 0,
        bar: 'bg-orange',
        bg: '#FFF9E8',
        flap: '#FDE9A8',
        flapLine: '#EDAE48',
        accent: '#FF9501',
        border: 'rgba(237,174,72,0.55)',
        hintIcon: '+',
        action: () => onOpenQuickLog('daily'),
      },
      {
        id: 'bills',
        title: t.envBills,
        tag: allBillsPaid ? t.paidBtn : t.unpaidTag,
        tagCls: allBillsPaid ? 'bg-matcha/15 text-matcha' : 'bg-crimson/12 text-crimson',
        value: formatMoney(Math.max(0, month.billsTotal - month.billsPaidAmount), state.privacyMode),
        isNeg: false,
        sub: `${month.billsPaidCount}/${month.activeBills.length} · ${formatMoney(month.billsTotal, state.privacyMode)}`,
        pct: month.billsTotal > 0 ? Math.min(100, (month.billsPaidAmount / month.billsTotal) * 100) : 100,
        bar: allBillsPaid ? 'bg-matcha' : 'bg-crimson',
        bg: allBillsPaid ? '#F4FAF3' : '#FFF6F6',
        flap: allBillsPaid ? '#D8EDD5' : '#F9DADA',
        flapLine: allBillsPaid ? '#437C37' : '#C70B24',
        accent: allBillsPaid ? '#437C37' : '#C70B24',
        border: allBillsPaid ? 'rgba(67,124,55,0.32)' : 'rgba(199,11,36,0.28)',
        hintIcon: allBillsPaid ? '✓' : '›',
        action: () => onSwitchTab('bills'),
      },
      {
        id: 'essentials',
        title: t.envEssentials,
        tag: t.leftTag,
        tagCls: month.essentialsRemaining < 0 ? 'bg-crimson/12 text-crimson' : 'bg-sand/50 text-espresso',
        value: formatMoney(month.essentialsRemaining, state.privacyMode),
        isNeg: month.essentialsRemaining < 0,
        sub: `${formatMoney(month.essentialsSpent, state.privacyMode)} / ${formatMoney(month.essentialsBudget, state.privacyMode)}`,
        pct: month.essentialsBudget > 0 ? Math.min(100, Math.max(0, (month.essentialsSpent / month.essentialsBudget) * 100)) : 0,
        bar: month.essentialsRemaining < 0 ? 'bg-crimson' : 'bg-chestnut',
        bg: '#FBF6EA',
        flap: '#EDE0BA',
        flapLine: '#DAC684',
        accent: '#58210A',
        border: month.essentialsRemaining < 0 ? 'rgba(199,11,36,0.45)' : 'rgba(218,198,132,0.75)',
        hintIcon: '+',
        action: () => onOpenQuickLog('essentials'),
      },
      {
        id: 'reserve',
        title: t.envReserve,
        tag: t.readyTag,
        tagCls: month.reserveRemaining < 0 ? 'bg-crimson/12 text-crimson' : 'bg-matcha/15 text-matcha',
        value: formatMoney(month.reserveRemaining, state.privacyMode),
        isNeg: month.reserveRemaining < 0,
        sub: `${isEn ? 'Carry' : 'ยกมา'} ${formatMoney(month.carry, state.privacyMode)}`,
        pct: month.reserveAllocated > 0 ? Math.min(100, Math.max(0, (month.reserveSpent / month.reserveAllocated) * 100)) : 0,
        bar: month.reserveRemaining < 0 ? 'bg-crimson' : 'bg-matcha',
        bg: '#F4FAF3',
        flap: '#D8EDD5',
        flapLine: '#437C37',
        accent: '#437C37',
        border: month.reserveRemaining < 0 ? 'rgba(199,11,36,0.45)' : 'rgba(67,124,55,0.32)',
        hintIcon: '+',
        action: () => onOpenQuickLog('reserve'),
      },
    ],
    [month, state.privacyMode, state.settings.dailyBudget, t, isEn, allBillsPaid, onOpenQuickLog, onSwitchTab]
  );

  const parsedTrip = parseFloat(tripAmount);
  const tripLeft = Number.isFinite(parsedTrip) && parsedTrip > 0 ? month.reserveRemaining - parsedTrip : null;

  const filteredTxs = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    let list = state.transactions.filter((tx) => tx.monthKey === month.mk);
    if (txFilter !== 'all') list = list.filter((tx) => tx.envelope === txFilter);
    if (q) list = list.filter((tx) => tx.title.toLowerCase().includes(q) || tx.date.includes(q));
    return [...list].sort((a, b) => {
      if (txSort === 'date_asc') return (a.date || '').localeCompare(b.date || '');
      if (txSort === 'amount_desc') return b.amount - a.amount;
      return (b.date || '').localeCompare(a.date || '');
    });
  }, [state.transactions, month.mk, txFilter, txSearch, txSort]);

  const txNetSum = useMemo(
    () => filteredTxs.reduce((sum, tx) => sum + (tx.envelope === 'extra_income' ? tx.amount : -tx.amount), 0),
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
    <section id="tab-overview" className="space-y-6 page-enter">
      {/* Hero Balance Card */}
      <div className="hero-card p-5 sm:p-6 text-white fade-in">
        <div className="hero-orb" />
        <div className="hero-orb-2" />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sunny/95">
                <span className="w-2 h-2 rounded-full bg-sunny" />
                <span>{t.heroBadge}</span>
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
            <div id="kpi-free-total" className="font-extrabold tracking-tight tabular-nums pt-0.5 text-white">
              {formatMoney(freeTotal, state.privacyMode)}
            </div>
            <p className="text-xs font-medium text-sunny/90 leading-snug pt-0.5">
              {t.tips[tipIdx % t.tips.length]}
            </p>
          </div>

          <button type="button" onClick={handleMascotTap} className="shrink-0 focus:outline-none active:scale-95 transition" aria-label="MaewKwak Mascot">
            <div className={`w-24 h-24 sm:w-28 sm:h-28 cat-float ${catJumping ? 'cat-jump' : ''}`}>
              <ManekiSVG pose={catJumping || allBillsPaid ? 'cheer' : 'beckon'} />
            </div>
          </button>
        </div>

        <div className="relative z-10 mt-5 pt-4 border-t border-white/15 grid grid-cols-2 divide-x divide-white/15">
          <div className="pr-3">
            <div className="text-xs text-sunny/85 font-medium">{t.incomeLabel}</div>
            <div className="text-lg font-extrabold tabular-nums text-white mt-0.5">
              {formatMoney(month.totalIncome, state.privacyMode)}
            </div>
          </div>
          <div className="pl-4">
            <div className="flex items-center justify-between gap-1.5 text-xs text-sunny/85 font-medium">
              <span>{t.lockedLabel}</span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] text-white font-extrabold tabular-nums ${allBillsPaid ? 'bg-matcha' : 'bg-crimson'}`}>
                {month.billsPaidCount}/{month.activeBills.length}
              </span>
            </div>
            <div className="text-lg font-extrabold tabular-nums text-sunny mt-0.5">
              {formatMoney(lockedTotal, state.privacyMode)}
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-3.5 pt-3 border-t border-white/10 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-sunny/85">
            <span>{t.ratioLabel}</span>
            <span className="tabular-nums font-extrabold text-white">{state.privacyMode ? '••%' : `${ratioPct}%`}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className={`env-progress-fill h-full rounded-full ${ratioPct > 100 ? 'bg-crimson' : 'bg-gradient-to-r from-sunny to-orange'}`}
              style={{ width: `${Math.min(100, Math.max(0, ratioPct))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quick Actions Strip */}
      <div className="grid grid-cols-4 gap-2 fade-in">
        <button type="button" onClick={() => onOpenQuickLog('essentials')} className="qa-btn">
          <span className="qa-icon text-orange">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </span>
          <span className="text-xs font-bold text-espresso">{t.qlTitle}</span>
        </button>
        <button type="button" onClick={() => onSwitchTab('bills')} className="qa-btn">
          <span className="qa-icon text-crimson">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="3" width="16" height="18" rx="3" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </span>
          <span className="text-xs font-bold text-espresso">{t.navBills}</span>
        </button>
        <button type="button" onClick={() => onSwitchTab('projection')} className="qa-btn">
          <span className="qa-icon text-matcha">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
              <polyline points="16 7 22 7 22 13" />
            </svg>
          </span>
          <span className="text-xs font-bold text-espresso">{t.navPlan}</span>
        </button>
        <button type="button" onClick={() => onSwitchTab('settings')} className="qa-btn">
          <span className="qa-icon text-chestnut">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="2" />
              <rect x="14" y="3" width="7" height="7" rx="2" />
              <rect x="3" y="14" width="7" height="7" rx="2" />
              <rect x="14" y="14" width="7" height="7" rx="2" />
            </svg>
          </span>
          <span className="text-xs font-bold text-espresso whitespace-nowrap">{t.qaTemplates}</span>
        </button>
      </div>

      {/* 4 Cloud Pocket Envelopes */}
      <div id="envelopes-section" className="space-y-3 fade-in">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-extrabold text-espresso">{t.envelopesTitle}</h2>
          <button type="button" onClick={() => onSwitchTab('settings')} className="text-xs font-extrabold text-orange active:opacity-70 transition">
            {t.presetBtn}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3.5">
          {envelopes.map((env) => (
            <button
              key={env.id}
              type="button"
              onClick={env.action}
              className="mk-env-card"
              style={
                {
                  '--env-bg': env.bg,
                  '--env-accent': env.accent,
                  '--env-border': env.border,
                  '--env-seal-ring': env.flapLine,
                } as React.CSSProperties
              }
            >
              <div className="mk-env-flap-wrap" aria-hidden="true">
                <div className="mk-env-slip" />
                <svg className="mk-env-flap-svg" viewBox="0 0 200 46" preserveAspectRatio="none">
                  <path d="M0,0 L200,0 L200,6 L106,36 Q100,38 94,36 L0,6 Z" fill={env.flap} />
                  <path d="M0,6 L94,36 Q100,38 106,36 L200,6" fill="none" stroke={env.flapLine} strokeOpacity="0.45" strokeWidth="1.6" />
                </svg>
                <div className="mk-env-seal">
                  <EnvelopeIconSVG id={env.id} />
                </div>
              </div>
              <div className="mk-env-body">
                <div className="pt-1 flex items-center justify-between gap-1">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${env.tagCls}`}>{env.tag}</span>
                  <span className="w-5 h-5 rounded-full bg-sand/25 text-espresso/70 flex items-center justify-center text-xs font-extrabold leading-none" aria-hidden="true">
                    {env.hintIcon}
                  </span>
                </div>
                <div className="text-xs font-extrabold text-espresso leading-snug truncate">{env.title}</div>
                <div className={`env-amount tabular-nums ${env.isNeg ? 'text-crimson' : 'text-espresso'}`}>{env.value}</div>
                <div className="text-[11px] text-chestnut/65 tabular-nums truncate">{env.sub}</div>
                <div className="h-2 w-full bg-sand/30 rounded-full overflow-hidden mt-1">
                  <div className={`env-progress-fill h-full rounded-full ${env.bar}`} style={{ width: `${env.pct.toFixed(1)}%` }} />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Big-Spend Reserve Check */}
      <div className="space-y-2.5 fade-in">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-base font-extrabold text-espresso">{t.checkTitle}</h3>
        </div>
        <div className="flat-group p-4 space-y-3.5">
          <div className="flex items-center gap-3">
            <div className="mascot-badge w-14 h-14 shrink-0">
              <div className="w-full h-full cat-float">
                <ManekiSVG pose="think" />
              </div>
            </div>
            <p
              className={`text-xs leading-relaxed flex-1 min-w-0 truncate ${
                tripLeft === null ? 'font-semibold text-chestnut/80' : tripLeft >= 0 ? 'font-bold text-matcha' : 'font-bold text-crimson'
              }`}
            >
              {tripLeft === null
                ? `${t.envReserve}: ${formatMoney(month.reserveRemaining, state.privacyMode)}`
                : tripLeft >= 0
                  ? isEn
                    ? `OK · ${formatBaht(tripLeft)} left`
                    : `พอจ่าย · เหลือ ${formatBaht(tripLeft)}`
                  : isEn
                    ? `Short ${formatBaht(Math.abs(tripLeft))}`
                    : `ขาด ${formatBaht(Math.abs(tripLeft))}`}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
            <input
              type="text"
              value={tripName}
              onChange={(e) => setTripName(e.target.value)}
              placeholder={isEn ? 'What is it? e.g. travel, gear' : 'ค่าอะไร เช่น ค่าเดินทาง ซื้อของ'}
              className="field bg-[#FAF7F0] w-full min-w-0 px-3.5 py-2.5 min-h-[44px] text-sm"
            />
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                step="10"
                value={tripAmount}
                onChange={(e) => setTripAmount(e.target.value)}
                placeholder={isEn ? 'Amount (฿)' : 'จำนวนเงิน (฿)'}
                className="field bg-[#FAF7F0] flex-1 sm:w-32 px-3.5 py-2.5 min-h-[44px] text-sm tabular-nums font-bold"
              />
              <button
                type="button"
                disabled={!parsedTrip || parsedTrip <= 0}
                onClick={() => {
                  if (!parsedTrip || parsedTrip <= 0) return;
                  onCommitBigSpend(tripName.trim() || t.envReserve, parsedTrip);
                  setTripName('');
                  setTripAmount('');
                }}
                className="px-5 py-2.5 min-h-[44px] rounded-2xl bg-orange text-white text-sm font-extrabold active:scale-95 transition disabled:opacity-40 shrink-0"
              >
                {t.saveShort}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Logs */}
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
            <CustomSelect
              compact
              value={txFilter}
              onChange={setTxFilter}
              ariaLabel="Filter by envelope"
              options={[
                { value: 'all', label: t.filterAll },
                { value: 'essentials', label: t.envEssentialsShort },
                { value: 'reserve', label: t.envReserveShort },
                { value: 'daily', label: t.envDailyShort },
                { value: 'extra_income', label: t.envExtraShort },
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
              placeholder={isEn ? 'Search entries...' : 'ค้นหารายการ...'}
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
            <div className="py-5 text-center text-xs text-chestnut/50">{txSearch.trim() ? t.searchEmpty : t.emptyTx}</div>
          ) : (
            filteredTxs.map((tx) => {
              const isInc = tx.envelope === 'extra_income';
              const iconId = isInc ? 'reserve' : tx.envelope || 'essentials';
              return (
                <div key={tx.id} className="tx-row -mx-4 px-4 py-3 flex items-center justify-between gap-2">
                  <button type="button" onClick={() => onOpenQuickLog(tx.envelope, tx.id)} className="flex items-center gap-3 min-w-0 flex-1 text-left">
                    <div className="w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center bg-[#FAF7F0]">
                      <EnvelopeIconSVG id={iconId} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-espresso truncate">{tx.title}</div>
                      <div className="text-xs text-chestnut/65 tabular-nums">{tx.date}</div>
                    </div>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`text-sm font-extrabold tabular-nums ${isInc ? 'text-matcha' : 'text-espresso'}`}>
                      {state.privacyMode ? '•••• ฿' : `${isInc ? '+' : '-'}${formatBaht(tx.amount)}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenQuickLog(tx.envelope, tx.id)}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-chestnut/50 hover:text-orange hover:bg-orange/10 transition"
                      aria-label={t.editBtn}
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTx(tx.id)}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-chestnut/45 hover:text-crimson hover:bg-crimson/10 transition"
                      aria-label={t.delBtn}
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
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
