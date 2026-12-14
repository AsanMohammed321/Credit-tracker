import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Banknote, Search, Smartphone, Store } from 'lucide-react';
import type { TransactionRow } from '../types';
import { formatCurrency, type TranslationDictionary } from '../i18n/translations';

interface TransactionsViewProps {
  transactions: TransactionRow[];
  channelFilter: 'ALL' | 'ONLINE' | 'CASH';
  loading: boolean;
  t: TranslationDictionary;
  onChangeChannel: (channel: 'ALL' | 'ONLINE' | 'CASH') => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function formatDateTime(ts: string): string {
  const datePart = ts.slice(0, 10);
  const timePart = ts.slice(11, 16) || '09:30';
  return `${datePart} · ${timePart}`;
}

export function TransactionsView({
  transactions,
  channelFilter,
  loading,
  t,
  onChangeChannel,
}: TransactionsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const visibleRows = transactions.filter((row) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      row.customer_name.toLowerCase().includes(q) ||
      row.customer_code.toLowerCase().includes(q) ||
      row.product_purchased.toLowerCase().includes(q) ||
      row.reference_note.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Filter Controls & Search */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#111d30] border border-slate-700/80 rounded-lg">
          <button
            type="button"
            onClick={() => onChangeChannel('ALL')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              channelFilter === 'ALL'
                ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.allTransactions}
          </button>
          <button
            type="button"
            onClick={() => onChangeChannel('ONLINE')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              channelFilter === 'ONLINE'
                ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.onlineOnly}
          </button>
          <button
            type="button"
            onClick={() => onChangeChannel('CASH')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              channelFilter === 'CASH'
                ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.cashInHandOnly}
          </button>
        </div>

        <div className="relative flex-1 min-w-[240px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchTransactions}
            className="w-full pl-10 pr-4 py-2 bg-[#111d30] border border-slate-700/80 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
          />
        </div>
      </div>

      {/* GPay-Style Chronological History Feed */}
      <div className="bg-[#111d30] border border-slate-700/70 rounded-xl overflow-hidden shadow-[0_6px_24px_rgba(2,6,23,0.45)]">
        {loading && visibleRows.length === 0 ? (
          <div className="p-6 space-y-4">
            <div className="h-14 bg-[#17263d] rounded-lg animate-pulse" />
            <div className="h-14 bg-[#17263d] rounded-lg animate-pulse" />
            <div className="h-14 bg-[#17263d] rounded-lg animate-pulse" />
          </div>
        ) : visibleRows.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm text-slate-400">{t.noTransactionsFound}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {visibleRows.map((tx) => {
              const isPayment = tx.transaction_type === 'PAYMENT_RECEIVED';
              return (
                <div
                  key={tx.id}
                  className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#16253b] transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${
                        isPayment
                          ? 'bg-teal-500/15 text-teal-300 border border-teal-500/40'
                          : 'bg-amber-500/15 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      {getInitials(tx.customer_name)}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-slate-100 truncate">
                          {tx.customer_name}
                        </span>
                        <span className="text-xs font-mono text-slate-400">{tx.customer_code}</span>
                      </div>

                      <p className="text-xs text-slate-300 truncate mt-0.5">{tx.reference_note}</p>

                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-400 flex-wrap">
                        <span className="font-mono">{formatDateTime(tx.transaction_date)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-medium text-slate-200">
                          {tx.payment_mode === 'GPay' || tx.payment_mode === 'UPI' ? (
                            <Smartphone className="w-3 h-3 text-teal-400" />
                          ) : tx.payment_mode === 'Cash in-hand' ? (
                            <Banknote className="w-3 h-3 text-amber-400" />
                          ) : (
                            <Store className="w-3 h-3 text-slate-400" />
                          )}
                          <span>{tx.payment_mode}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={isPayment ? 'text-emerald-300 font-medium' : 'text-amber-300 font-medium'}>
                          {isPayment ? t.paymentReceived : t.creditIssued}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className={`inline-flex items-center gap-1 font-mono tabular-nums text-base font-bold ${
                        isPayment ? 'text-emerald-300' : 'text-slate-100'
                      }`}
                    >
                      {isPayment ? (
                        <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4 text-amber-400" />
                      )}
                      <span>
                        {isPayment ? '+' : '-'} {formatCurrency(tx.amount)}
                      </span>
                    </div>
                    <div className="text-xs font-mono tabular-nums text-slate-400 mt-0.5">
                      Bal: {formatCurrency(tx.balance_after)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
