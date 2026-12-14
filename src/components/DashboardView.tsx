import { ArrowUpRight, Wallet } from 'lucide-react';
import type { DashboardResponse, TodayActivityRow } from '../types';
import { formatCurrency, type TranslationDictionary } from '../i18n/translations';

interface DashboardViewProps {
  data: DashboardResponse | null;
  loading: boolean;
  t: TranslationDictionary;
  onQuickPay: (customerCode: string) => void;
  onOpenCustomers: () => void;
}

interface CircularGaugeProps {
  title: string;
  amount: number;
  percentage: number;
  subtitle: string;
  accentColor: string;
  trackColor: string;
  textColorClass: string;
  surfaceClass: string;
}

function CircularGaugeCard({
  title,
  amount,
  percentage,
  subtitle,
  accentColor,
  trackColor,
  textColorClass,
  surfaceClass,
}: CircularGaugeProps) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={`rounded-xl p-6 flex items-center justify-between gap-6 border shadow-[0_6px_24px_rgba(2,6,23,0.45)] ${surfaceClass}`}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-slate-300">{title}</p>
        <p className={`mt-2 text-2xl sm:text-3xl font-bold font-mono tabular-nums tracking-tight ${textColorClass}`}>
          {formatCurrency(amount)}
        </p>
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
          <span className="font-mono tabular-nums font-semibold text-slate-200">{clamped.toFixed(1)}%</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{subtitle}</span>
        </div>
      </div>

      <div className="relative w-32 h-28 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 132 120" className="w-full h-full">
          <ellipse
            cx="66"
            cy="60"
            rx="54"
            ry="48"
            fill="none"
            stroke={trackColor}
            strokeWidth="10"
          />
          <circle
            cx="66"
            cy="60"
            r={radius}
            fill="none"
            stroke={accentColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 66 60)"
            style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold font-mono tabular-nums text-white">
            {Math.round(clamped)}%
          </span>
        </div>
      </div>
    </div>
  );
}

export function DashboardView({
  data,
  loading,
  t,
  onQuickPay,
  onOpenCustomers,
}: DashboardViewProps) {
  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-40 bg-[#111d30] border border-slate-700/70 rounded-xl animate-pulse" />
          <div className="h-40 bg-[#111d30] border border-slate-700/70 rounded-xl animate-pulse" />
        </div>
        <div className="h-72 bg-[#111d30] border border-slate-700/70 rounded-xl animate-pulse" />
      </div>
    );
  }

  const summary = data?.summary ?? {
    totalCredit: 0,
    totalReceived: 0,
    totalRemaining: 0,
    receivedPercentage: 0,
    remainingPercentage: 0,
    totalCustomers: 0,
    activeCreditAccounts: 0,
    dueRemindersCount: 0,
  };

  const todayRows: TodayActivityRow[] = data?.todayActivity ?? [];

  return (
    <div className="space-y-6">
      {/* Two Prominent Circular / Oval Percentage Gauge Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CircularGaugeCard
          title={t.totalReceivedTitle}
          amount={summary.totalReceived}
          percentage={summary.receivedPercentage}
          subtitle={`${t.ofTotalBilled} (${formatCurrency(summary.totalCredit)})`}
          accentColor="#14B8A6"
          trackColor="#134E4A"
          textColorClass="text-teal-300"
          surfaceClass="bg-gradient-to-br from-[#0f2c2f] via-[#102234] to-[#0d1626] border-teal-500/40"
        />

        <CircularGaugeCard
          title={t.totalRemainingTitle}
          amount={summary.totalRemaining}
          percentage={summary.remainingPercentage}
          subtitle={`${summary.activeCreditAccounts} ${t.activeAccounts}`}
          accentColor="#F59E0B"
          trackColor="#451A03"
          textColorClass="text-amber-300"
          surfaceClass="bg-gradient-to-br from-[#2b1f11] via-[#191e2d] to-[#0d1626] border-amber-500/40"
        />
      </div>

      {/* Today's Activity Table */}
      <div className="bg-[#111d30] border border-slate-700/70 rounded-xl overflow-hidden shadow-[0_6px_24px_rgba(2,6,23,0.45)]">
        <div className="px-6 py-4 border-b border-slate-700/80 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-100">{t.todaysActivity}</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {t.todaysActivitySubtitle} · <span className="font-mono tabular-nums text-slate-300">{data?.today}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCustomers}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-300 hover:text-teal-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.navCustomers}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {todayRows.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-slate-400">{t.noActivityToday}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#17263d] border-b border-slate-700/80 text-xs font-medium text-slate-300">
                  <th className="py-3 px-6">{t.customerName}</th>
                  <th className="py-3 px-4">{t.phoneNumber}</th>
                  <th className="py-3 px-4">{t.productPurchased}</th>
                  <th className="py-3 px-4 text-right">{t.amountPaid}</th>
                  <th className="py-3 px-4 text-right">{t.remainingBalance}</th>
                  <th className="py-3 px-4">{t.date}</th>
                  <th className="py-3 px-6 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-sm">
                {todayRows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#16253b] transition-colors">
                    <td className="py-3.5 px-6">
                      <div className="font-medium text-slate-100">{row.name}</div>
                      <div className="text-xs font-mono text-slate-400">{row.customer_code}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-300 whitespace-nowrap">
                      {row.phone}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 max-w-xs truncate">
                      {row.product_purchased}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-emerald-300 whitespace-nowrap">
                      {formatCurrency(row.amount_paid)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-amber-300 whitespace-nowrap">
                      {formatCurrency(row.remaining_balance)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-400 whitespace-nowrap">
                      {row.activity_date}
                    </td>
                    <td className="py-3.5 px-6 text-right whitespace-nowrap">
                      {row.remaining_balance > 0 ? (
                        <button
                          type="button"
                          onClick={() => onQuickPay(row.customer_code)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-200 bg-teal-500/15 border border-teal-500/30 hover:bg-teal-500/25 rounded-lg transition-colors cursor-pointer"
                        >
                          <Wallet className="w-3.5 h-3.5" />
                          <span>{t.quickRecordPayment}</span>
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-emerald-300">{t.paidFull}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
