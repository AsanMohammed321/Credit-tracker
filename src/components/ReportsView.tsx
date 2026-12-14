import { useState } from 'react';
import type { AnalyticsResponse, MonthlyTrend } from '../types';
import { formatCurrency, type TranslationDictionary } from '../i18n/translations';

interface ReportsViewProps {
  data: AnalyticsResponse | null;
  loading: boolean;
  t: TranslationDictionary;
}

export function ReportsView({ data, loading, t }: ReportsViewProps) {
  const [hoveredMonth, setHoveredMonth] = useState<MonthlyTrend | null>(null);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="h-80 bg-[#111d30] border border-slate-700/70 rounded-xl animate-pulse" />
        <div className="h-80 bg-[#111d30] border border-slate-700/70 rounded-xl animate-pulse" />
      </div>
    );
  }

  const trends = data?.monthlyTrends ?? [];
  const mindMap = data?.cashFlowMindMap ?? {
    totalCredit: 0,
    totalCollected: 0,
    totalPending: 0,
    collectedByMode: [],
    pendingByCategory: [],
    dueTodayAmount: 0,
  };

  // Chart scaling
  const maxVal = Math.max(
    1000,
    ...trends.flatMap((m) => [m.creditGiven, m.collected, Math.abs(m.profitLoss)])
  );
  const chartW = 720;
  const chartH = 260;
  const padL = 62;
  const padR = 24;
  const padT = 22;
  const padB = 38;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const groupW = trends.length > 0 ? plotW / trends.length : plotW;

  const yForValue = (val: number) => {
    const clamped = Math.max(0, val);
    return padT + plotH - (clamped / maxVal) * plotH;
  };

  const minMargin = Math.min(0, ...trends.map((m) => m.profitLoss));
  const maxMargin = Math.max(1000, ...trends.map((m) => m.profitLoss));
  const marginSpan = Math.max(1, maxMargin - minMargin);
  const yForMargin = (val: number) => padT + plotH - ((val - minMargin) / marginSpan) * (plotH * 0.85);

  const marginLinePoints = trends
    .map((m, idx) => {
      const cx = padL + idx * groupW + groupW / 2;
      const cy = yForMargin(m.profitLoss);
      return `${cx},${cy}`;
    })
    .join(' ');

  const collectedPct =
    mindMap.totalCredit > 0 ? Math.round((mindMap.totalCollected / mindMap.totalCredit) * 100) : 0;
  const pendingPct =
    mindMap.totalCredit > 0 ? Math.max(0, 100 - collectedPct) : 0;

  return (
    <div className="space-y-6">
      {/* 1. Monthly Credit Given, Payments Collected & Profit/Loss Trends */}
      <div className="bg-[#111d30] border border-slate-700/70 rounded-xl p-6 space-y-5 shadow-[0_6px_24px_rgba(2,6,23,0.45)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-100">{t.monthlyTrendsChart}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{t.reportsSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-sky-400 inline-block" />
              <span>{t.creditGivenLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-teal-400 inline-block" />
              <span>{t.collectedLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-amber-400 inline-block" />
              <span>{t.profitLossLabel}</span>
            </span>
          </div>
        </div>

        {/* Hover Summary Strip */}
        <div className="px-4 py-2.5 bg-[#0a121e] border border-slate-700/80 rounded-lg flex flex-wrap items-center justify-between gap-4 text-xs">
          {hoveredMonth ? (
            <>
              <span className="font-semibold text-slate-100">{hoveredMonth.label}</span>
              <div className="flex flex-wrap items-center gap-5 font-mono tabular-nums">
                <span className="text-sky-300">
                  {t.creditGivenLabel}: <strong>{formatCurrency(hoveredMonth.creditGiven)}</strong>
                </span>
                <span className="text-teal-300">
                  {t.collectedLabel}: <strong>{formatCurrency(hoveredMonth.collected)}</strong>
                </span>
                <span className={hoveredMonth.profitLoss >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                  {t.profitLossLabel}:{' '}
                  <strong>
                    {hoveredMonth.profitLoss >= 0 ? '+' : ''}
                    {formatCurrency(hoveredMonth.profitLoss)}
                  </strong>
                </span>
              </div>
            </>
          ) : (
            <span className="text-slate-400">
              Hover any month column below to inspect exact Credit Given, Collected, and Net Cash Margin.
            </span>
          )}
        </div>

        {/* SVG Bar & Trend Chart */}
        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full min-w-[540px] h-64">
            {[0, 0.25, 0.5, 0.75, 1].map((step) => {
              const y = padT + plotH * (1 - step);
              const val = Math.round(maxVal * step);
              return (
                <g key={step}>
                  <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="#1E293B" strokeWidth="1" />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {val >= 1000 ? `${Math.round(val / 1000)}k` : val}
                  </text>
                </g>
              );
            })}

            {trends.map((m, idx) => {
              const gx = padL + idx * groupW;
              const barW = Math.min(26, groupW * 0.28);
              const gap = 6;
              const x1 = gx + groupW / 2 - barW - gap / 2;
              const x2 = gx + groupW / 2 + gap / 2;

              const y1 = yForValue(m.creditGiven);
              const h1 = padT + plotH - y1;
              const y2 = yForValue(m.collected);
              const h2 = padT + plotH - y2;

              return (
                <g
                  key={m.key}
                  onMouseEnter={() => setHoveredMonth(m)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={gx}
                    y={padT}
                    width={groupW}
                    height={plotH}
                    fill={hoveredMonth?.key === m.key ? '#16253B' : 'transparent'}
                  />
                  <rect x={x1} y={y1} width={barW} height={Math.max(2, h1)} rx="4" fill="#38BDF8" />
                  <rect x={x2} y={y2} width={barW} height={Math.max(2, h2)} rx="4" fill="#2DD4BF" />
                  <text
                    x={gx + groupW / 2}
                    y={chartH - 12}
                    textAnchor="middle"
                    className="fill-slate-300 text-[11px] font-medium"
                  >
                    {m.label}
                  </text>
                </g>
              );
            })}

            {trends.length > 1 && (
              <polyline
                fill="none"
                stroke="#FBBF24"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={marginLinePoints}
              />
            )}

            {trends.map((m, idx) => {
              const cx = padL + idx * groupW + groupW / 2;
              const cy = yForMargin(m.profitLoss);
              return (
                <circle
                  key={`pt-${m.key}`}
                  cx={cx}
                  cy={cy}
                  r="4"
                  fill="#0A121E"
                  stroke="#FBBF24"
                  strokeWidth="2.5"
                />
              );
            })}
          </svg>
        </div>

        {/* Monthly Ledger Table */}
        <div className="overflow-x-auto border-t border-slate-700/80 pt-4">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="text-slate-400 border-b border-slate-700/80">
                <th className="py-2 pr-4 font-medium">Month</th>
                <th className="py-2 px-4 text-right font-medium">{t.creditGivenLabel}</th>
                <th className="py-2 px-4 text-right font-medium">{t.collectedLabel}</th>
                <th className="py-2 pl-4 text-right font-medium">{t.profitLossLabel}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-mono tabular-nums">
              {trends.map((m) => (
                <tr key={m.key} className="hover:bg-[#16253b]">
                  <td className="py-2 pr-4 font-sans font-medium text-slate-200">{m.label}</td>
                  <td className="py-2 px-4 text-right text-sky-300">{formatCurrency(m.creditGiven)}</td>
                  <td className="py-2 px-4 text-right text-teal-300 font-medium">{formatCurrency(m.collected)}</td>
                  <td
                    className={`py-2 pl-4 text-right font-semibold ${
                      m.profitLoss >= 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {m.profitLoss >= 0 ? '+' : ''}
                    {formatCurrency(m.profitLoss)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Visual Mind-Map / Cash-Flow Breakdown */}
      <div className="bg-[#111d30] border border-slate-700/70 rounded-xl p-6 space-y-6 shadow-[0_6px_24px_rgba(2,6,23,0.45)]">
        <div>
          <h2 className="text-base font-semibold text-slate-100">{t.mindMapTitle}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{t.mindMapSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Root Node */}
          <div className="lg:col-span-3">
            <div className="p-5 rounded-xl bg-gradient-to-br from-[#172844] to-[#0b1320] border border-sky-400/35 text-white">
              <div className="text-xs text-sky-200">{t.totalBilledLabel}</div>
              <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-white">
                {formatCurrency(mindMap.totalCredit)}
              </div>
              <div className="mt-2 text-xs text-slate-400 font-mono">100.0% Portfolio Root</div>
            </div>
          </div>

          {/* Branch Connectors + Tier 1 Split */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-4 rounded-xl bg-gradient-to-br from-[#0f2c2f] to-[#0d192a] border border-teal-500/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-teal-200">{t.collectedBreakdown}</span>
                <span className="text-xs font-mono font-bold text-teal-300">{collectedPct}%</span>
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums text-teal-300">
                {formatCurrency(mindMap.totalCollected)}
              </div>
              <div className="mt-2 w-full h-1.5 bg-teal-950 rounded-full overflow-hidden">
                <div className="h-full bg-teal-400" style={{ width: `${collectedPct}%` }} />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-[#2b1f11] to-[#131826] border border-amber-500/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-200">{t.pendingBreakdown}</span>
                <span className="text-xs font-mono font-bold text-amber-300">{pendingPct}%</span>
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums text-amber-300">
                {formatCurrency(mindMap.totalPending)}
              </div>
              <div className="mt-2 w-full h-1.5 bg-amber-950 rounded-full overflow-hidden">
                <div className="h-full bg-amber-400" style={{ width: `${pendingPct}%` }} />
              </div>
            </div>
          </div>

          {/* Tier 2 Leaf Nodes: Channels & Category Segments */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl border border-slate-700/80 bg-[#0b1422] space-y-2.5">
              <div className="text-xs font-semibold text-slate-200">
                {t.collectedBreakdown} · {t.paymentMode}
              </div>
              {mindMap.collectedByMode.length === 0 ? (
                <p className="text-xs text-slate-400">No payments recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {mindMap.collectedByMode.map((mode) => (
                    <div key={mode.payment_mode} className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium">
                        {mode.payment_mode} <span className="text-slate-500">({mode.count})</span>
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-emerald-300">
                        {formatCurrency(mode.total)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl border border-slate-700/80 bg-[#0b1422] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">{t.pendingBreakdown} · {t.category}</span>
                <span className="font-mono text-rose-300 font-medium">
                  {t.dueTodayRisk}: {formatCurrency(mindMap.dueTodayAmount)}
                </span>
              </div>
              <div className="space-y-2">
                {mindMap.pendingByCategory
                  .filter((cat) => cat.remaining_balance > 0)
                  .slice(0, 5)
                  .map((cat) => (
                    <div key={cat.category} className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 truncate pr-2">
                        {cat.category}{' '}
                        <span className="text-slate-500">({cat.customer_count})</span>
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-amber-300 shrink-0">
                        {formatCurrency(cat.remaining_balance)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
