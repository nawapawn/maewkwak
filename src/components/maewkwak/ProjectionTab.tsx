import React, { useEffect, useMemo, useRef } from 'react';
import Chart from 'chart.js/auto';
import { computeMonth, formatBaht, formatMoney, formatMonthLabel, type MonthSummary } from './calculations';
import { CategoryIconSVG, ManekiSVG } from './icons';
import type { I18nDict } from './i18n';
import { getCategoryMeta } from './presets';
import type { AppState } from './types';

interface ProjectionTabProps {
  state: AppState;
  month: MonthSummary;
  t: I18nDict;
  onChangeHorizon: (h: 6 | 12) => void;
}

export const ProjectionTab: React.FC<ProjectionTabProps> = ({ state, month, t, onChangeHorizon }) => {
  const doughnutCanvasRef = useRef<HTMLCanvasElement>(null);
  const barCanvasRef = useRef<HTMLCanvasElement>(null);
  const doughnutChartRef = useRef<Chart | null>(null);
  const barChartRef = useRef<Chart | null>(null);

  const isEn = state.lang === 'en';
  const horizon = state.horizon || 6;

  // Build monthly trend ending at viewMonth (last `horizon` months)
  const rows = useMemo(() => {
    const out = [];
    for (let i = horizon - 1; i >= 0; i--) {
      const d = new Date(state.viewYear, state.viewMonth - i, 1);
      const m = computeMonth(state, d.getFullYear(), d.getMonth());
      out.push({
        mk: m.mk,
        label: formatMonthLabel(d.getFullYear(), d.getMonth(), state.lang),
        isCurrentView: i === 0,
        income: m.totalIncome,
        expense: m.totalExpense,
        balance: m.balance,
      });
    }
    return out;
  }, [state, horizon]);

  useEffect(() => {
    const doughnutCanvas = doughnutCanvasRef.current;
    doughnutChartRef.current?.destroy();
    doughnutChartRef.current = null;

    if (doughnutCanvas && month.categoryBreakdown.length > 0) {
      const ctx = doughnutCanvas.getContext('2d');
      if (ctx) {
        doughnutChartRef.current = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: month.categoryBreakdown.map((item) => {
              const meta = getCategoryMeta(item.category);
              return isEn ? meta.labelEn : meta.labelTh;
            }),
            datasets: [
              {
                data: month.categoryBreakdown.map((item) => item.amount),
                backgroundColor: month.categoryBreakdown.map((item) => getCategoryMeta(item.category).color),
                borderWidth: 2,
                borderColor: '#FFFFFF',
                hoverOffset: 4,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '64%',
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: '#422624',
                titleColor: '#FFED6F',
                bodyColor: '#FFFFFF',
                padding: 10,
                cornerRadius: 12,
                callbacks: {
                  label: (c) => `${c.label}: ${formatMoney(Number(c.parsed ?? 0), state.privacyMode)}`,
                },
              },
            },
          },
        });
      }
    }

    return () => {
      doughnutChartRef.current?.destroy();
    };
  }, [month.categoryBreakdown, state.privacyMode, isEn]);

  useEffect(() => {
    const barCanvas = barCanvasRef.current;
    barChartRef.current?.destroy();
    barChartRef.current = null;
    if (!barCanvas) return;

    const fmtTick = (v: string | number) => {
      const num = Number(v);
      if (state.privacyMode) return '••';
      return Math.abs(num) >= 1000 ? `${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}k` : String(num);
    };

    const barCtx = barCanvas.getContext('2d');
    if (barCtx) {
      barChartRef.current = new Chart(barCtx, {
        type: 'bar',
        data: {
          labels: rows.map((r) => r.label),
          datasets: [
            { label: t.incomeLabel, data: rows.map((r) => r.income), backgroundColor: '#437C37', borderRadius: 6 },
            { label: t.expenseLabel, data: rows.map((r) => r.expense), backgroundColor: '#FF9501', borderRadius: 6 },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { color: '#422624', boxWidth: 10, font: { size: 11 } } },
            tooltip: {
              backgroundColor: '#422624',
              titleColor: '#FFED6F',
              bodyColor: '#FFFFFF',
              padding: 10,
              cornerRadius: 12,
              callbacks: { label: (ctx) => `${ctx.dataset.label}: ${formatMoney(Number(ctx.parsed.y ?? 0), state.privacyMode)}` },
            },
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#58210A' } },
            y: { beginAtZero: true, grid: { color: 'rgba(218,198,132,0.32)' }, ticks: { color: '#58210A', callback: fmtTick } },
          },
        },
      });
    }

    return () => {
      barChartRef.current?.destroy();
    };
  }, [rows, state.privacyMode, t]);

  return (
    <section id="tab-projection" className="space-y-5 page-enter">
      <div className="page-banner flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight">{t.summaryTitle}</h2>
          <p className="text-xs text-sand mt-0.5">{t.summarySub}</p>
        </div>
        <div className="inline-flex bg-white/15 p-1 rounded-full shrink-0">
          <button
            type="button"
            onClick={() => onChangeHorizon(6)}
            className={`min-h-[32px] px-3.5 rounded-full text-xs font-bold transition ${horizon === 6 ? 'bg-orange text-white' : 'text-white/80'}`}
          >
            6M
          </button>
          <button
            type="button"
            onClick={() => onChangeHorizon(12)}
            className={`min-h-[32px] px-3.5 rounded-full text-xs font-bold transition ${horizon === 12 ? 'bg-orange text-white' : 'text-white/80'}`}
          >
            12M
          </button>
        </div>
      </div>

      {/* 3 Clear Monthly KPIs */}
      <div className="flat-group grid grid-cols-3 divide-x divide-sand/30 text-center">
        <div className="p-3.5">
          <div className="text-[11px] font-bold text-chestnut/70">{t.incomeLabel}</div>
          <div className="text-sm sm:text-base font-extrabold tabular-nums text-matcha mt-0.5 truncate">
            {formatMoney(month.totalIncome, state.privacyMode)}
          </div>
        </div>
        <div className="p-3.5">
          <div className="text-[11px] font-bold text-chestnut/70">{t.expenseLabel}</div>
          <div className="text-sm sm:text-base font-extrabold tabular-nums text-orange mt-0.5 truncate">
            {formatMoney(month.totalExpense, state.privacyMode)}
          </div>
        </div>
        <div className="p-3.5">
          <div className="text-[11px] font-bold text-chestnut/70">{t.netSavedLabel}</div>
          <div className={`text-sm sm:text-base font-extrabold tabular-nums mt-0.5 truncate ${month.balance < 0 ? 'text-crimson' : 'text-espresso'}`}>
            {formatMoney(month.balance, state.privacyMode)}
          </div>
        </div>
      </div>

      {/* Category Breakdown Doughnut */}
      <div className="space-y-2">
        <h3 className="section-heading">{t.chartCategoryTitle}</h3>
        <div className="flat-group p-4">
          {month.categoryBreakdown.length === 0 ? (
            <div className="py-6 flex flex-col items-center justify-center gap-2 text-center">
              <div className="w-16 h-16">
                <ManekiSVG pose="think" />
              </div>
              <p className="text-xs text-chestnut/65">{t.chartEmpty}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative h-52">
                <canvas ref={doughnutCanvasRef} />
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                  <span className="text-[11px] font-bold text-chestnut/65">{isEn ? 'Total spent' : 'รวมรายจ่าย'}</span>
                  <span className="text-base font-extrabold tabular-nums text-espresso leading-tight mt-0.5">
                    {formatMoney(month.totalExpense, state.privacyMode)}
                  </span>
                </div>
              </div>
              <div className="divide-y divide-sand/25">
                {month.categoryBreakdown.map((item) => {
                  const meta = getCategoryMeta(item.category);
                  const pct = month.totalExpense > 0 ? Math.round((item.amount / month.totalExpense) * 100) : 0;
                  return (
                    <div key={item.category} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CategoryIconSVG id={item.category} className="w-8 h-8 shrink-0" />
                        <span className="text-xs font-bold text-espresso truncate">{isEn ? meta.labelEn : meta.labelTh}</span>
                      </div>
                      <div className="text-xs font-extrabold tabular-nums text-espresso shrink-0">
                        {formatMoney(item.amount, state.privacyMode)}{' '}
                        <span className="text-chestnut/60 font-semibold">({pct}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Monthly Income vs Expenses Trend */}
      <div className="space-y-2">
        <h3 className="section-heading">{t.chartTrendTitle}</h3>
        <div className="flat-group p-4">
          <div className="relative h-56">
            <canvas ref={barCanvasRef} />
          </div>
        </div>
      </div>

      {/* Clean Monthly Table */}
      <div className="flat-group">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF7F0] border-b border-sand/40 text-chestnut/75 text-[11px]">
              <tr>
                <th className="px-3.5 py-3 font-bold">{t.thMonth}</th>
                <th className="px-2.5 py-3 font-bold text-right">{t.thIn}</th>
                <th className="px-2.5 py-3 font-bold text-right">{t.thOut}</th>
                <th className="px-3.5 py-3 font-bold text-right">{t.thBalance}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/30 tabular-nums">
              {rows.map((r) => (
                <tr key={r.mk} className={r.isCurrentView ? 'bg-sunny/20' : ''}>
                  <td className="px-3.5 py-2.5 font-bold whitespace-nowrap">{r.label}</td>
                  <td className="px-2.5 py-2.5 text-right text-matcha font-semibold">{formatMoney(r.income, state.privacyMode)}</td>
                  <td className="px-2.5 py-2.5 text-right text-espresso">{formatMoney(r.expense, state.privacyMode)}</td>
                  <td className={`px-3.5 py-2.5 text-right font-extrabold ${r.balance < 0 ? 'text-crimson' : 'text-espresso'}`}>
                    {state.privacyMode ? '•••• ฿' : `${r.balance > 0 ? '+' : ''}${formatBaht(r.balance)}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
