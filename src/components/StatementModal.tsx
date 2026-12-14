import { useEffect, useState } from 'react';
import { Check, Copy, Download, Printer, Send, Smartphone, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { CustomerStatement, Language } from '../types';
import {
  formatCurrency,
  formatStatementWhatsAppText,
  type TranslationDictionary,
} from '../i18n/translations';
import { api } from '../api/client';
import { buildCustomerStatementUrl, buildUpiPaymentUri } from '../utils/upi';

interface StatementModalProps {
  statementToken: string;
  language: Language;
  t: TranslationDictionary;
  standalone?: boolean;
  onClose?: () => void;
}

export function StatementModal({
  statementToken,
  language,
  t,
  standalone = false,
  onClose,
}: StatementModalProps) {
  const [data, setData] = useState<CustomerStatement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api
      .getStatement(statementToken)
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load statement.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [statementToken]);

  const shareUrl = buildCustomerStatementUrl(data?.customer.statement_token || statementToken);

  const upiQrUri =
    data && data.customer.remaining_balance > 0 && data.shop.upi_id
      ? buildUpiPaymentUri({
          upiId: data.shop.upi_id,
          shopName: data.shop.shop_name,
          amount: data.customer.remaining_balance,
          note: 'CreditPayment',
        })
      : '';

  const upiWhatsAppUri =
    data && data.customer.remaining_balance > 0 && data.shop.upi_id
      ? buildUpiPaymentUri({
          upiId: data.shop.upi_id,
          shopName: data.shop.shop_name,
          amount: data.customer.remaining_balance,
        })
      : '';

  function handleCopyLink() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  }

  function handleCopyUpi() {
    if (!upiQrUri) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(upiQrUri).catch(() => {});
    }
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2200);
  }

  function handleDownloadSummary() {
    if (!data) return;
    const lines = [
      `${data.shop.shop_name} - ${t.statementTitle}`,
      `Contact: ${data.shop.phone}`,
      `UPI ID: ${data.shop.upi_id}`,
      '------------------------------------------------------------',
      `Customer: ${data.customer.name} (${data.customer.customer_code})`,
      `Phone: ${data.customer.phone}`,
      `Product: ${data.customer.product_purchased}`,
      `Purchase Date: ${data.customer.purchase_date}`,
      `Total Credit: ${formatCurrency(data.customer.total_credit)}`,
      `Total Paid: ${formatCurrency(data.customer.amount_paid)}`,
      `Remaining Balance: ${formatCurrency(data.customer.remaining_balance)}`,
      ...(upiWhatsAppUri ? [`UPI Pay Link: ${upiWhatsAppUri}`] : []),
      '------------------------------------------------------------',
      'Transaction History:',
      ...data.transactions.map(
        (tx) =>
          `${tx.transaction_date.slice(0, 16).replace('T', ' ')} | ${tx.transaction_type} | ${tx.payment_mode} | ${formatCurrency(tx.amount)} | Bal: ${formatCurrency(tx.balance_after)}`
      ),
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `statement-${data.customer.customer_code}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const content = (
    <div className="bg-[#111d30] border border-slate-700 rounded-xl w-full max-w-3xl overflow-hidden shadow-2xl print-only-container print:bg-white print:text-black">
      {/* Header Toolbar (Strictly Customer-Only Actions in Standalone Mode) */}
      <div className="px-6 py-4 border-b border-slate-700/80 flex flex-wrap items-center justify-between gap-3 no-print bg-[#152338]">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold text-slate-100">{t.statementTitle}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!standalone && (
            <>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#1a2942] border border-slate-700 hover:bg-[#223554] rounded-lg cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? t.linkCopied : t.copyLink}</span>
              </button>

              {data && (
                <a
                  href={`https://wa.me/${data.customer.phone.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                    formatStatementWhatsAppText(
                      data.shop.shop_name,
                      data.customer.name,
                      data.customer.product_purchased,
                      data.customer.amount_paid,
                      data.customer.remaining_balance,
                      shareUrl,
                      upiWhatsAppUri,
                      language
                    )
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{t.shareWhatsApp}</span>
                </a>
              )}
            </>
          )}

          <button
            type="button"
            onClick={handleDownloadSummary}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#1a2942] border border-slate-700 hover:bg-[#223554] rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.downloadStatement}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-teal-400 hover:bg-teal-300 rounded-lg cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.printPdf}</span>
          </button>

          {!standalone && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              aria-label={t.cancel}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Printable Statement Body */}
      <div className="p-6 sm:p-8 space-y-6">
        {loading ? (
          <div className="space-y-4">
            <div className="h-16 bg-[#17263d] rounded animate-pulse" />
            <div className="h-40 bg-[#17263d] rounded animate-pulse" />
          </div>
        ) : error || !data ? (
          <div className="py-10 text-center text-sm text-rose-300">{error || 'Statement unavailable.'}</div>
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-700/80 print:border-slate-300 pb-5">
              <div>
                <h2 className="text-xl font-bold text-slate-100 print:text-black">{data.shop.shop_name}</h2>
                <p className="text-xs text-slate-400 print:text-slate-600 mt-1">
                  {data.shop.phone} · UPI: <span className="font-mono text-slate-200 print:text-black">{data.shop.upi_id}</span>
                </p>
              </div>
              <div className="text-right">
                <div className="text-xs font-medium text-slate-400 print:text-slate-600">{t.statementTitle}</div>
                <div className="text-xs font-mono text-slate-200 print:text-black mt-1">
                  {data.generatedAt.slice(0, 10)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-lg bg-[#0b1422] border border-slate-700/80 print:bg-slate-50 print:border-slate-300 space-y-1">
                <div className="text-xs text-slate-400 print:text-slate-600">{t.customerName}</div>
                <div className="font-semibold text-slate-100 print:text-black">
                  {data.customer.name}{' '}
                  <span className="text-xs font-mono text-slate-400 print:text-slate-600">
                    ({data.customer.customer_code})
                  </span>
                </div>
                <div className="text-xs font-mono text-slate-300 print:text-slate-700">{data.customer.phone}</div>
                <div className="text-xs text-slate-300 print:text-slate-700 pt-1">
                  {data.customer.product_purchased}
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#0b1422] border border-slate-700/80 print:bg-slate-50 print:border-slate-300 grid grid-cols-3 gap-2 items-center">
                <div>
                  <div className="text-[11px] text-slate-400 print:text-slate-600">{t.totalCredit}</div>
                  <div className="font-mono tabular-nums font-semibold text-slate-100 print:text-black mt-0.5">
                    {formatCurrency(data.customer.total_credit)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400 print:text-slate-600">{t.amountPaid}</div>
                  <div className="font-mono tabular-nums font-semibold text-emerald-300 print:text-emerald-700 mt-0.5">
                    {formatCurrency(data.customer.amount_paid)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400 print:text-slate-600">{t.remainingBalance}</div>
                  <div className="font-mono tabular-nums font-bold text-amber-300 print:text-amber-700 mt-0.5">
                    {formatCurrency(data.customer.remaining_balance)}
                  </div>
                </div>
              </div>
            </div>

            {/* Customer UPI Payment Box (Visible when remaining balance > 0) */}
            {data.customer.remaining_balance > 0 && upiQrUri && (
              <div className="p-5 rounded-xl bg-gradient-to-br from-[#0f2c2f] via-[#102234] to-[#0b1422] border border-teal-500/40 flex flex-col sm:flex-row items-center justify-between gap-5 no-print">
                <div className="space-y-2 text-center sm:text-left">
                  <div className="text-sm font-semibold text-teal-200">{t.upiQrTitle}</div>
                  <p className="text-xs text-slate-300 max-w-sm">{t.upiQrSubtitle}</p>
                  <div className="text-xs font-mono text-slate-300">
                    UPI ID: <span className="text-teal-300 font-semibold">{data.shop.upi_id}</span> ·{' '}
                    <span className="text-amber-300 font-bold">{formatCurrency(data.customer.remaining_balance)}</span>
                  </div>
                  <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                    <a
                      href={upiWhatsAppUri}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-teal-400 hover:bg-teal-300 rounded-lg transition-colors"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>{t.payViaUpiNow}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-[#1a2942] border border-slate-700 hover:bg-[#223554] rounded-lg cursor-pointer"
                    >
                      {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedUpi ? t.upiLinkCopied : t.copyUpiLink}</span>
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-xl shrink-0 shadow-md">
                  <QRCodeSVG value={upiQrUri} size={132} level="M" />
                </div>
              </div>
            )}

            <div>
              <h4 className="text-xs font-semibold text-slate-300 print:text-slate-700 mb-3">{t.navTransactions}</h4>
              <div className="border border-slate-700/80 print:border-slate-300 rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#17263d] border-b border-slate-700/80 text-slate-300 print:bg-slate-100 print:text-slate-700">
                      <th className="py-2.5 px-4">{t.date}</th>
                      <th className="py-2.5 px-4">{t.paymentMode}</th>
                      <th className="py-2.5 px-4">{t.paymentNote}</th>
                      <th className="py-2.5 px-4 text-right">{t.amountPaid}</th>
                      <th className="py-2.5 px-4 text-right">{t.remainingBalance}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 print:divide-slate-200">
                    {data.transactions.map((tx) => {
                      const isPay = tx.transaction_type === 'PAYMENT_RECEIVED';
                      return (
                        <tr key={tx.id}>
                          <td className="py-2.5 px-4 font-mono text-slate-300 print:text-slate-700 whitespace-nowrap">
                            {tx.transaction_date.slice(0, 10)}
                          </td>
                          <td className="py-2.5 px-4 text-slate-200 print:text-black whitespace-nowrap">
                            {tx.payment_mode}
                          </td>
                          <td className="py-2.5 px-4 text-slate-300 print:text-slate-700">{tx.reference_note}</td>
                          <td
                            className={`py-2.5 px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                              isPay
                                ? 'text-emerald-300 print:text-emerald-700'
                                : 'text-slate-100 print:text-black'
                            }`}
                          >
                            {isPay ? '+' : '-'} {formatCurrency(tx.amount)}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-300 print:text-slate-700 whitespace-nowrap">
                            {formatCurrency(tx.balance_after)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );

  if (standalone) {
    // Strictly isolated public customer view: NO back arrow, NO sidebar, NO top admin navbar, NO links to admin routes.
    return (
      <div className="min-h-screen py-8 px-4 flex flex-col items-center justify-start">
        {content}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      {content}
    </div>
  );
}
