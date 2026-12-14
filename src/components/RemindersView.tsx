import { useState } from 'react';
import { BellRing, CheckCircle2, MessageSquare, RefreshCw, Send, XCircle } from 'lucide-react';
import type { Language, ReminderRow } from '../types';
import { formatCurrency, type TranslationDictionary } from '../i18n/translations';
import { api } from '../api/client';
import { buildCustomerStatementUrl, buildUpiPaymentUri } from '../utils/upi';

interface RemindersViewProps {
  reminders: ReminderRow[];
  language: Language;
  loading: boolean;
  t: TranslationDictionary;
  onRefresh: () => Promise<void>;
}

export function RemindersView({
  reminders,
  language,
  loading,
  t,
  onRefresh,
}: RemindersViewProps) {
  const [msgLang, setMsgLang] = useState<Language>(language);
  const [activeGroup, setActiveGroup] = useState<'DUE_TODAY' | 'UPCOMING' | 'SENT'>('DUE_TODAY');
  const [syncing, setSyncing] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [customMessages, setCustomMessages] = useState<Record<number, string>>({});
  const [statusNotice, setStatusNotice] = useState<string>('');

  const dueTodayRows = reminders.filter((r) => r.status === 'DUE_TODAY');
  const upcomingRows = reminders.filter((r) => r.status === 'UPCOMING');
  const sentRows = reminders.filter((r) => r.status === 'SENT');

  const currentList =
    activeGroup === 'DUE_TODAY'
      ? dueTodayRows
      : activeGroup === 'UPCOMING'
        ? upcomingRows
        : sentRows;

  function getPreviewText(row: ReminderRow): string {
    if (customMessages[row.id] !== undefined) {
      return customMessages[row.id];
    }
    if (row.status === 'SENT' && row.message_text) {
      return row.message_text;
    }
    const baseText = msgLang === 'ta' ? row.message_ta : row.message_en;
    const stmtUrl = row.statement_token ? buildCustomerStatementUrl(row.statement_token) : '';
    const upiUrl =
      row.due_amount > 0 && row.shop_upi_id
        ? buildUpiPaymentUri({
            upiId: row.shop_upi_id,
            shopName: row.shop_name || 'Shop',
            amount: row.due_amount,
          })
        : '';

    const extras: string[] = [];
    if (stmtUrl) {
      extras.push(
        msgLang === 'ta'
          ? `\u0B85\u0BB1\u0BBF\u0B95\u0BCD\u0B95\u0BC8 & PDF: ${stmtUrl}`
          : `Statement & PDF: ${stmtUrl}`
      );
    }
    if (upiUrl) {
      extras.push(
        msgLang === 'ta'
          ? `UPI \u0BAE\u0BC2\u0BB2\u0BAE\u0BCD \u0B9A\u0BC6\u0BB2\u0BC1\u0BA4\u0BCD\u0BA4:\n${upiUrl}`
          : `Pay Now via UPI:\n${upiUrl}`
      );
    }

    return extras.length > 0 ? `${baseText}\n\n${extras.join('\n\n')}` : baseText;
  }

  async function handleSync() {
    setSyncing(true);
    setStatusNotice('');
    try {
      const res = await api.syncReminders();
      await onRefresh();
      setStatusNotice(
        res.created > 0
          ? `Queued ${res.created} new due reminder(s) for today (${res.date}).`
          : `Checked all monthly due dates (${res.date}). All due reminders are up to date.`
      );
    } finally {
      setSyncing(false);
    }
  }

  async function handleSend(row: ReminderRow, channel: 'WhatsApp' | 'SMS') {
    setBusyId(row.id);
    setStatusNotice('');
    const text = getPreviewText(row);
    try {
      await api.sendReminder(row.id, {
        channel,
        language: msgLang,
        message_text: text,
      });
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      await onRefresh();
      setStatusNotice(`${channel} reminder logged for ${row.customer_name} (${row.customer_phone}). Message copied.`);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDismiss(id: number) {
    setBusyId(id);
    try {
      await api.dismissReminder(id);
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  }

  function buildWhatsAppHref(phone: string, text: string): string {
    const digits = phone.replace(/[^\d]/g, '');
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#111d30] border border-slate-700/80 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveGroup('DUE_TODAY')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeGroup === 'DUE_TODAY'
                ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.dueTodayAlerts} ({dueTodayRows.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveGroup('UPCOMING')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeGroup === 'UPCOMING'
                ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.upcomingDue} ({upcomingRows.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveGroup('SENT')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeGroup === 'SENT'
                ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.sentHistory} ({sentRows.length})
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* Template Preview Language Switch */}
          <div className="flex items-center gap-1 p-1 bg-[#111d30] border border-slate-700/80 rounded-lg">
            <button
              type="button"
              onClick={() => setMsgLang('en')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                msgLang === 'en' ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm' : 'text-slate-300 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setMsgLang('ta')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                msgLang === 'ta' ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm' : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.tamilLabel}
            </button>
          </div>

          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex items-center gap-2 px-4 py-2 bg-teal-400 hover:bg-teal-300 text-slate-950 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{t.syncDueReminders}</span>
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="px-4 py-3 rounded-lg bg-teal-950/60 border border-teal-500/40 text-xs text-teal-200 flex items-center justify-between gap-4">
          <span>{statusNotice}</span>
          <button
            type="button"
            onClick={() => setStatusNotice('')}
            className="text-teal-300 hover:underline font-medium cursor-pointer"
          >
            OK
          </button>
        </div>
      )}

      {/* Reminder Cards */}
      {loading && reminders.length === 0 ? (
        <div className="space-y-4">
          <div className="h-36 bg-[#111d30] border border-slate-700/70 rounded-xl animate-pulse" />
          <div className="h-36 bg-[#111d30] border border-slate-700/70 rounded-xl animate-pulse" />
        </div>
      ) : currentList.length === 0 ? (
        <div className="bg-[#111d30] border border-slate-700/70 rounded-xl px-6 py-14 text-center">
          <BellRing className="w-7 h-7 text-slate-500 mx-auto mb-2" />
          <p className="text-sm text-slate-400">{t.noRemindersInGroup}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {currentList.map((row) => {
            const text = getPreviewText(row);
            const isSent = row.status === 'SENT';
            return (
              <div
                key={row.id}
                className="bg-[#111d30] border border-slate-700/70 rounded-xl p-6 space-y-4 shadow-[0_6px_24px_rgba(2,6,23,0.45)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-semibold text-slate-100">{row.customer_name}</h3>
                      <span className="text-xs font-mono text-slate-400">{row.customer_code}</span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-xs font-mono text-slate-300">{row.customer_phone}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {row.product_purchased} · {t.dueDateLabel}:{' '}
                      <span className="font-mono font-medium text-slate-200">{row.due_date}</span>
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-slate-400">{t.dueAmountLabel}</div>
                    <div
                      className={`text-xl font-bold font-mono tabular-nums ${
                        row.status === 'DUE_TODAY'
                          ? 'text-rose-300'
                          : isSent
                            ? 'text-emerald-300'
                            : 'text-amber-300'
                      }`}
                    >
                      {formatCurrency(row.due_amount)}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    {t.messagePreview} ({msgLang === 'ta' ? t.tamilLabel : t.englishLabel})
                  </label>
                  <textarea
                    rows={2}
                    readOnly={isSent}
                    value={text}
                    onChange={(e) =>
                      setCustomMessages((prev) => ({ ...prev, [row.id]: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 bg-[#0a121e] border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="text-xs text-slate-400">
                    {isSent && row.sent_at ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          Sent via {row.channel} on {row.sent_at.slice(0, 16).replace('T', ' ')}
                        </span>
                      </span>
                    ) : (
                      <span>
                        {row.status === 'DUE_TODAY' ? t.dueTodayAlerts : t.upcomingDue}
                      </span>
                    )}
                  </div>

                  {!isSent && (
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={buildWhatsAppHref(row.customer_phone, text)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleSend(row, 'WhatsApp')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{t.sendViaWhatsApp}</span>
                      </a>

                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => handleSend(row, 'SMS')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-[#1a2942] border border-slate-700/80 hover:bg-[#223554] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{t.logSmsSent}</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => handleDismiss(row.id)}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-400 hover:text-rose-300 rounded-lg transition-colors cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{t.dismissReminder}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
