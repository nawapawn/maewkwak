import React, { useEffect, useMemo, useRef } from 'react';
import Chart from 'chart.js/auto';
import { computeMonthRaw, formatBaht, formatMoney, formatMonthLabel } from './calculations';
import { ManekiSVG } from './icons';
import type { I18nDict } from './i18n';
import type { AppState } from './types';

interface ProjectionTabProps {
  state: AppState;
  t: I18nDict;
  onChangeHorizon: (h: 6 | 12) => void;
}

export const ProjectionTab: React.FC<ProjectionTabProps> = ({ state, t, onChangeHorizon }) => {
  const lineCanvasRef = useRef<HTMLCanvasElement>(null);
  const barCanvasRef = useRef<HTMLCanvasElement>(null);
  const lineChartRef = useRef<Chart | null>(null);
  const barChartRef = useRef<Chart | null>(null);

  const horizon = state.horizon || 6;

  const { rows, maxRem, debtMonthly, finalCum } = useMemo(() => {
    const out = [];
    let cum = Number(state.settings.startingReserve) || 0;
    let maxR = 0;
    let debtM = 0;
    state.bills
      .filter((b) => b.type === 'installment')
      .forEach((b) => {
        const rem = Math.max(0, (b.totalMonths || 0) - (b.paidBeforeBase || 0));
        if (rem > maxR) maxR = rem;
        if (rem > 0) debtM += b.amount;
      });

    for (let i = 0; i < horizon; i++) {
      const d = new Date(state.baseYear, state.baseMonth + i, 1);
      const m = computeMonthRaw(state, d.getFullYear(), d.getMonth());
      const add = m.reserveAllocated - m.reserveSpent;
      cum += add;
      out.push({
        label: formatMonthLabel(d.getFullYear(), d.getMonth(), state.lang),
        hasDebt: m.activeBills.some((b) => b.type === 'installment'),
        income: m.totalIncome,
        daily: m.dailyBudgetTotal,
        bills: m.billsTotal,
        essentials: m.essentialsBudget,
        add,
        cum,
      });
    }
    return { rows: out, maxRem: maxR, debtMonthly: debtM, finalCum: cum };
  }, [state, horizon]);

  useEffect(() => {
    const lineCanvas = lineCanvasRef.current;
    const barCanvas = barCanvasRef.current;
    if (!lineCanvas || !barCanvas) return;

    lineChartRef.current?.destroy();
    barChartRef.current?.destroy();

    const labels = rows.map((r) => r.label);
    const fmtTick = (v: string | number) => {
      const num = Number(v);
      if (state.privacyMode) return '••';
      return Math.abs(num) >= 1000 ? `${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}k` : String(num);
    };

    const lineCtx = lineCanvas.getContext('2d');
    if (lineCtx) {
      const lineGrad = lineCtx.createLinearGradient(0, 0, 0, 220);
      lineGrad.addColorStop(0, 'rgba(67,124,55,0.26)');
      lineGrad.addColorStop(1, 'rgba(67,124,55,0.01)');

      lineChartRef.current = new Chart(lineCtx, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              data: rows.map((r) => Number(r.cum.toFixed(2))),
              borderColor: '#437C37',
              backgroundColor: lineGrad,
              borderWidth: 3,
              pointBackgroundColor: '#FFFFFF',
              pointBorderColor: '#437C37',
              pointBorderWidth: 2.5,
              pointRadius: 4,
              pointHoverRadius: 6,
              fill: true,
              tension: 0.34,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#422624',
              titleColor: '#FFED6F',
              bodyColor: '#FFFFFF',
              padding: 10,
              cornerRadius: 12,
              callbacks: { label: (ctx) => formatMoney(Number(ctx.parsed.y ?? 0), state.privacyMode) },
            },
          },
          scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(218,198,132,0.32)' }, ticks: { color: '#58210A', callback: fmtTick } },
            x: { grid: { display: false }, ticks: { color: '#58210A' } },
          },
        },
      });
    }

    const barCtx = barCanvas.getContext('2d');
    if (barCtx) {
      barChartRef.current = new Chart(barCtx, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            { label: t.envDailyShort, data: rows.map((r) => r.daily), backgroundColor: '#FF9501', borderRadius: 4 },
            { label: t.thBills, data: rows.map((r) => r.bills), backgroundColor: '#C70B24', borderRadius: 4 },
            { label: t.envEssentialsShort, data: rows.map((r) => r.essentials), backgroundColor: '#58210A', borderRadius: 4 },
            { label: t.envReserveShort, data: rows.map((r) => Math.max(0, r.add)), backgroundColor: '#437C37', borderRadius: 4 },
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
            x: { stacked: true, grid: { display: false }, ticks: { color: '#58210A' } },
            y: { stacked: true, beginAtZero: true, grid: { color: 'rgba(218,198,132,0.32)' }, ticks: { color: '#58210A', callback: fmtTick } },
          },
        },
      });
    }

    return () => {
      lineChartRef.current?.destroy();
      barChartRef.current?.destroy();
    };
  }, [rows, state.privacyMode, t]);

  const debtFreeDate = maxRem > 0 ? new Date(state.baseYear, state.baseMonth + maxRem, 1) : null;
  const debtFreeTitle = debtFreeDate
    ? state.lang === 'en'
      ? `Debt-free: ${formatMonthLabel(debtFreeDate.getFullYear(), debtFreeDate.getMonth(), state.lang)}`
      : `หมดงวดผ่อน: ${formatMonthLabel(debtFreeDate.getFullYear(), debtFreeDate.getMonth(), state.lang)}`
    : t.noDebt;

  const debtFreeDesc = debtFreeDate
    ? state.lang === 'en'
      ? `+${formatMoney(debtMonthly, state.privacyMode)}/mo · ${horizon}M: ${formatMoney(finalCum, state.privacyMode)}`
      : `โล่งขึ้น +${formatMoney(debtMonthly, state.privacyMode)}/เดือน · สะสม ${horizon} เดือน ${formatMoney(finalCum, state.privacyMode)}`
    : state.lang === 'en'
      ? `${horizon}M forecast: ${formatMoney(finalCum, state.privacyMode)}`
      : `คาดการณ์สะสม ${horizon} เดือน: ${formatMoney(finalCum, state.privacyMode)}`;

  return (
    <section id="tab-projection" className="space-y-5 page-enter">
      <div className="page-banner flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight">{t.planTitle}</h2>
          <p className="text-xs text-sand mt-0.5">{t.planSub}</p>
        </div>
        <div className="inline-flex bg-white/15 p-1 rounded-full shrink-0">
          <button
            type="button"
            onClick={() => onChangeHorizon(6)}
            className={`px-3 py-1 rounded-full text-xs font-bold ${horizon === 6 ? 'bg-orange text-white' : 'text-white/80'}`}
          >
            6M
          </button>
          <button
            type="button"
            onClick={() => onChangeHorizon(12)}
            className={`px-3 py-1 rounded-full text-xs font-bold ${horizon === 12 ? 'bg-orange text-white' : 'text-white/80'}`}
          >
            12M
          </button>
        </div>
      </div>

      <div className="rounded-2xl p-4 bg-matcha/10 border border-matcha/25 flex items-center gap-3.5">
        <div className="mascot-badge w-14 h-14 shrink-0">
          <div className="w-full h-full cat-float">
            <ManekiSVG pose="cheer" />
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-sm font-extrabold text-matcha">{debtFreeTitle}</div>
          <p className="text-xs text-espresso/85 mt-0.5">{debtFreeDesc}</p>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="section-heading">{t.chartReserveTitle}</h3>
        <div className="flat-group p-4">
          <div className="relative h-60">
            <canvas ref={lineCanvasRef} />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="section-heading">{t.chartFlowTitle}</h3>
        <div className="flat-group p-4">
          <div className="relative h-60">
            <canvas ref={barCanvasRef} />
          </div>
        </div>
      </div>

      <div className="flat-group">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF7F0] border-b border-sand/40 text-chestnut/75 text-[11px]">
              <tr>
                <th className="px-3.5 py-3 font-bold">{t.thMonth}</th>
                <th className="px-2.5 py-3 font-bold text-right">{t.thIn}</th>
                <th className="px-2.5 py-3 font-bold text-right">{t.thBills}</th>
                <th className="px-2.5 py-3 font-bold text-right">{t.thAdd}</th>
                <th className="px-3.5 py-3 font-bold text-right">{t.thTotal}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/30 tabular-nums">
              {rows.map((r) => (
                <tr key={r.label} className={!r.hasDebt ? 'bg-matcha/5' : ''}>
                  <td className="px-3 py-2.5 font-bold whitespace-nowrap">{r.label}</td>
                  <td className="px-2.5 py-2.5 text-right">{formatMoney(r.income, state.privacyMode)}</td>
                  <td className={`px-2.5 py-2.5 text-right ${r.hasDebt ? 'text-crimson' : 'text-matcha'}`}>
                    {formatMoney(r.bills, state.privacyMode)}
                  </td>
                  <td className={`px-2.5 py-2.5 text-right font-bold ${r.add < 0 ? 'text-crimson' : 'text-matcha'}`}>
                    {state.privacyMode ? '•••• ฿' : `${r.add >= 0 ? '+' : ''}${formatBaht(r.add)}`}
                  </td>
                  <td className={`px-3 py-2.5 text-right font-extrabold ${r.cum < 0 ? 'text-crimson' : ''}`}>
                    {formatMoney(r.cum, state.privacyMode)}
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
