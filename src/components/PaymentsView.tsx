import { useEffect, useState, type FormEvent } from 'react';
import { Banknote, Check, Copy, Plus, QrCode, Send, Share2, Smartphone, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { Customer, Language, PaymentsResponse, PaymentLedgerRow, ShopProfile } from '../types';
import {
  formatCurrency,
  formatStatementWhatsAppText,
  type TranslationDictionary,
} from '../i18n/translations';
import { api } from '../api/client';
import { buildCustomerStatementUrl, buildUpiPaymentUri } from '../utils/upi';

interface PaymentsViewProps {
  data: PaymentsResponse | null;
  customers: Customer[];
  shop: ShopProfile | null;
  language: Language;
  loading: boolean;
  t: TranslationDictionary;
  preselectedCustomerCode: string | null;
  onClearPreselect: () => void;
  onRefresh: () => Promise<void>;
  onSaveShop: (payload: Partial<ShopProfile>) => Promise<void>;
  onShareStatement: (customerIdentifier: string) => void;
}

export function PaymentsView({
  data,
  customers,
  shop,
  language,
  loading,
  t,
  preselectedCustomerCode,
  onClearPreselect,
  onRefresh,
  onSaveShop,
  onShareStatement,
}: PaymentsViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Manual Payment Modal state
  const [customerInput, setCustomerInput] = useState('');
  const [matchedCustomer, setMatchedCustomer] = useState<Customer | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState<'Cash in-hand' | 'GPay' | 'UPI'>('Cash in-hand');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Dynamic UPI QR Generator Panel state
  const pendingCustomers = customers.filter((c) => c.remaining_balance > 0);
  const [qrCustomerCode, setQrCustomerCode] = useState<string>('');
  const [qrAmount, setQrAmount] = useState<string>('');
  const [upiIdInput, setUpiIdInput] = useState(shop?.upi_id ?? 'srimurugan.shop@okicici');
  const [shopNameInput, setShopNameInput] = useState(shop?.shop_name ?? 'Sri Murugan Retail');
  const [savingUpi, setSavingUpi] = useState(false);
  const [upiSavedMsg, setUpiSavedMsg] = useState(false);
  const [copiedQrLink, setCopiedQrLink] = useState(false);

  useEffect(() => {
    if (shop) {
      setUpiIdInput(shop.upi_id);
      setShopNameInput(shop.shop_name);
    }
  }, [shop]);

  useEffect(() => {
    if (!qrCustomerCode && pendingCustomers.length > 0) {
      setQrCustomerCode(pendingCustomers[0].customer_code);
      setQrAmount(String(pendingCustomers[0].remaining_balance));
    }
  }, [pendingCustomers, qrCustomerCode]);

  const selectedQrCustomer =
    customers.find((c) => c.customer_code === qrCustomerCode) ?? null;

  function handleSelectQrCustomer(code: string) {
    setQrCustomerCode(code);
    const found = customers.find((c) => c.customer_code === code);
    if (found) {
      setQrAmount(String(found.remaining_balance));
    }
  }

  useEffect(() => {
    if (preselectedCustomerCode) {
      setCustomerInput(preselectedCustomerCode);
      setModalOpen(true);
      onClearPreselect();
    }
  }, [preselectedCustomerCode, onClearPreselect]);

  useEffect(() => {
    const clean = customerInput.trim();
    if (!clean) {
      setMatchedCustomer(null);
      setLookupError('');
      return;
    }

    const localMatch = customers.find(
      (c) => c.customer_code.toLowerCase() === clean.toLowerCase() || String(c.id) === clean
    );
    if (localMatch) {
      setMatchedCustomer(localMatch);
      setLookupError('');
      return;
    }

    let cancelled = false;
    api
      .getCustomerByIdentifier(clean)
      .then((found) => {
        if (!cancelled) {
          setMatchedCustomer(found);
          setLookupError('');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMatchedCustomer(null);
          setLookupError(`Customer "${clean}" not found.`);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [customerInput, customers]);

  async function handleSaveUpiSettings(e: FormEvent) {
    e.preventDefault();
    if (!upiIdInput.trim() || !shopNameInput.trim()) return;
    setSavingUpi(true);
    setUpiSavedMsg(false);
    try {
      await onSaveShop({
        upi_id: upiIdInput.trim(),
        shop_name: shopNameInput.trim(),
      });
      setUpiSavedMsg(true);
      setTimeout(() => setUpiSavedMsg(false), 2200);
    } finally {
      setSavingUpi(false);
    }
  }

  async function handlePaymentSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError('');

    if (!matchedCustomer) {
      setSubmitError('Please enter or select a valid Customer ID.');
      return;
    }
    const amt = Number(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setSubmitError('Enter a valid payment amount greater than zero.');
      return;
    }
    if (amt > matchedCustomer.remaining_balance) {
      setSubmitError(`Amount exceeds remaining balance (${formatCurrency(matchedCustomer.remaining_balance)}).`);
      return;
    }

    setSubmitting(true);
    try {
      await api.recordPayment({
        customer_identifier: matchedCustomer.customer_code,
        amount: amt,
        payment_mode: payMode,
        reference_note: note.trim(),
      });
      await onRefresh();
      setModalOpen(false);
      setCustomerInput('');
      setPayAmount('');
      setNote('');
      setMatchedCustomer(null);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to record payment.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleRowShare(row: PaymentLedgerRow) {
    const url = buildCustomerStatementUrl(row.statement_token);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedId(row.id);
    setTimeout(() => setCopiedId(null), 2200);
    onShareStatement(row.statement_token);
  }

  const numericQrAmount = Math.max(0, Number(qrAmount) || 0);
  const qrUpiUri = upiIdInput.trim()
    ? buildUpiPaymentUri({
        upiId: upiIdInput,
        shopName: shopNameInput,
        amount: numericQrAmount,
        note: 'CreditPayment',
      })
    : '';

  const qrWhatsAppUri = upiIdInput.trim()
    ? buildUpiPaymentUri({
        upiId: upiIdInput,
        shopName: shopNameInput,
        amount: numericQrAmount,
      })
    : '';

  const modalQrUri =
    matchedCustomer && (payMode === 'GPay' || payMode === 'UPI') && upiIdInput.trim()
      ? buildUpiPaymentUri({
          upiId: upiIdInput,
          shopName: shopNameInput,
          amount: Number(payAmount) > 0 ? Number(payAmount) : matchedCustomer.remaining_balance,
          note: 'CreditPayment',
        })
      : '';

  const summary = data?.summary ?? { totalCollected: 0, totalPending: 0, totalCredit: 0 };
  const rows = data?.payments ?? [];

  return (
    <div className="space-y-6">
      {/* Top Summary: Total Payments Collected vs Total Pending Credit */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-[#0f2c2f] via-[#102234] to-[#0d1626] border border-teal-500/40 rounded-xl p-6 shadow-[0_6px_24px_rgba(2,6,23,0.45)]">
          <p className="text-sm font-medium text-slate-300">{t.totalPaymentsCollected}</p>
          <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-teal-300">
            {formatCurrency(summary.totalCollected)}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {t.totalBilledLabel}: <span className="font-mono tabular-nums text-slate-200">{formatCurrency(summary.totalCredit)}</span>
          </p>
        </div>

        <div className="bg-gradient-to-br from-[#2b1f11] via-[#191e2d] to-[#0d1626] border border-amber-500/40 rounded-xl p-6 flex items-center justify-between gap-4 shadow-[0_6px_24px_rgba(2,6,23,0.45)]">
          <div>
            <p className="text-sm font-medium text-slate-300">{t.totalPendingCredit}</p>
            <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-amber-300">
              {formatCurrency(summary.totalPending)}
            </p>
            <p className="mt-2 text-xs text-slate-400">{t.lookupCustomerHint}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmitError('');
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-400 hover:bg-teal-300 text-slate-950 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{t.quickRecordPayment}</span>
          </button>
        </div>
      </div>

      {/* Dynamic UPI QR Code Generator & Shopkeeper UPI Config */}
      <div className="bg-[#111d30] border border-slate-700/70 rounded-xl p-6 shadow-[0_6px_24px_rgba(2,6,23,0.45)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-2.5">
              <QrCode className="w-5 h-5 text-teal-400 shrink-0" />
              <div>
                <h2 className="text-base font-semibold text-slate-100">{t.upiQrTitle}</h2>
                <p className="text-xs text-slate-400">{t.upiQrSubtitle}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.customerName}</label>
                <select
                  value={qrCustomerCode}
                  onChange={(e) => handleSelectQrCustomer(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                >
                  <option value="">{t.enterCustomerIdOrSelect}</option>
                  {pendingCustomers.map((c) => (
                    <option key={c.id} value={c.customer_code}>
                      {c.customer_code} - {c.name} ({formatCurrency(c.remaining_balance)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.paymentAmount} (INR)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={qrAmount}
                  onChange={(e) => setQrAmount(e.target.value)}
                  placeholder="2500"
                  className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm font-mono tabular-nums text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                />
              </div>
            </div>

            {/* Inline Shopkeeper UPI ID (pa) & Shop Name (pn) Save Form */}
            <form onSubmit={handleSaveUpiSettings} className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-slate-800/90 items-end">
              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-slate-400 mb-1">{t.upiIdLabel} (pa)</label>
                <input
                  type="text"
                  required
                  value={upiIdInput}
                  onChange={(e) => setUpiIdInput(e.target.value)}
                  placeholder="shopname@okicici"
                  className="w-full px-3 py-1.5 bg-[#0a121e] border border-slate-700 rounded-lg text-xs font-mono text-slate-100 focus:outline-none focus:border-teal-400"
                />
              </div>
              <div className="sm:col-span-5">
                <label className="block text-xs font-medium text-slate-400 mb-1">{t.shopNameLabel} (pn)</label>
                <input
                  type="text"
                  required
                  value={shopNameInput}
                  onChange={(e) => setShopNameInput(e.target.value)}
                  placeholder="Sri Murugan Retail"
                  className="w-full px-3 py-1.5 bg-[#0a121e] border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-teal-400"
                />
              </div>
              <div className="sm:col-span-3 flex items-center gap-2">
                <button
                  type="submit"
                  disabled={savingUpi}
                  className="w-full px-3 py-1.5 text-xs font-medium text-slate-100 bg-[#1a2942] border border-slate-600/80 hover:bg-[#223554] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  {upiSavedMsg ? t.upiDetailsSaved : savingUpi ? '...' : t.saveUpiDetails}
                </button>
              </div>
            </form>

            {qrUpiUri && (
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(qrUpiUri).catch(() => {});
                    }
                    setCopiedQrLink(true);
                    setTimeout(() => setCopiedQrLink(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#1a2942] border border-slate-700 hover:bg-[#223554] rounded-lg cursor-pointer"
                >
                  {copiedQrLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedQrLink ? t.upiLinkCopied : t.copyUpiLink}</span>
                </button>

                {selectedQrCustomer && (
                  <a
                    href={`https://wa.me/${selectedQrCustomer.phone.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                      formatStatementWhatsAppText(
                        shopNameInput,
                        selectedQrCustomer.name,
                        selectedQrCustomer.product_purchased,
                        selectedQrCustomer.amount_paid,
                        numericQrAmount > 0 ? numericQrAmount : selectedQrCustomer.remaining_balance,
                        buildCustomerStatementUrl(selectedQrCustomer.statement_token),
                        qrWhatsAppUri,
                        language
                      )
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t.shareWhatsApp}</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Scannable QR Code Display */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center p-5 rounded-xl bg-[#0b1422] border border-slate-700/80">
            {qrUpiUri ? (
              <>
                <div className="p-3 bg-white rounded-xl shadow-md">
                  <QRCodeSVG value={qrUpiUri} size={156} level="M" />
                </div>
                <div className="mt-3 text-center">
                  <div className="text-xs font-mono text-teal-300 font-semibold">{upiIdInput}</div>
                  <div className="text-sm font-mono tabular-nums font-bold text-amber-300 mt-0.5">
                    {numericQrAmount > 0 ? formatCurrency(numericQrAmount) : 'Any Amount'}
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-400 text-center">Enter Shop UPI ID to generate QR code.</p>
            )}
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-[#111d30] border border-slate-700/70 rounded-xl overflow-hidden shadow-[0_6px_24px_rgba(2,6,23,0.45)]">
        {loading && rows.length === 0 ? (
          <div className="p-8 space-y-3">
            <div className="h-10 bg-[#17263d] rounded animate-pulse" />
            <div className="h-10 bg-[#17263d] rounded animate-pulse" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#17263d] border-b border-slate-700/80 text-xs font-medium text-slate-300">
                  <th className="py-3 px-6">{t.customerName}</th>
                  <th className="py-3 px-4 text-right">{t.amountPaid}</th>
                  <th className="py-3 px-4 text-right">{t.remainingBalance}</th>
                  <th className="py-3 px-4">{t.paymentMode}</th>
                  <th className="py-3 px-4">{t.date}</th>
                  <th className="py-3 px-6 text-right">{t.shareStatementLink}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-sm">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#16253b] transition-colors">
                    <td className="py-3.5 px-6">
                      <div className="font-medium text-slate-100">{row.customer_name}</div>
                      <div className="text-xs text-slate-400 truncate max-w-[240px]">
                        <span className="font-mono text-slate-300">{row.customer_code}</span> · {row.product_purchased}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-emerald-300 whitespace-nowrap">
                      {formatCurrency(row.amount_paid)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-amber-300 whitespace-nowrap">
                      {formatCurrency(row.remaining_balance)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
                        {row.payment_mode === 'Cash in-hand' ? (
                          <Banknote className="w-3.5 h-3.5 text-amber-400" />
                        ) : (
                          <Smartphone className="w-3.5 h-3.5 text-teal-400" />
                        )}
                        <span>{row.payment_mode}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-400 whitespace-nowrap">
                      {row.transaction_date.slice(0, 10)}
                    </td>
                    <td className="py-3.5 px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleRowShare(row)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#1a2942] border border-slate-700/80 hover:bg-[#223554] rounded-lg transition-colors cursor-pointer"
                      >
                        {copiedId === row.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-300">{t.linkCopied}</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5 text-teal-300" />
                            <span>{t.shareStatementLink}</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Manual Payment Modal (includes live UPI QR preview for GPay/UPI) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111d30] border border-slate-700 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-700/80 bg-[#152338] flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-100">{t.recordManualPayment}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{t.lookupCustomerHint}</p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePaymentSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              {submitError && (
                <div className="px-4 py-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200">
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.customerId}</label>
                  <input
                    type="text"
                    value={customerInput}
                    onChange={(e) => setCustomerInput(e.target.value)}
                    placeholder="CUST-1001 or 1"
                    className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.customerName}</label>
                  <select
                    value={matchedCustomer?.customer_code ?? ''}
                    onChange={(e) => setCustomerInput(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  >
                    <option value="">{t.enterCustomerIdOrSelect}</option>
                    {pendingCustomers.map((c) => (
                      <option key={c.id} value={c.customer_code}>
                        {c.customer_code} - {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {lookupError && <p className="text-xs text-red-300">{lookupError}</p>}

              {matchedCustomer && (
                <div className="p-4 rounded-lg bg-[#0d192a] border border-teal-500/30 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">{t.customerName}</span>
                    <span className="font-semibold text-slate-100">{matchedCustomer.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">{t.productPurchased}</span>
                    <span className="text-slate-200 text-right max-w-[240px] truncate">
                      {matchedCustomer.product_purchased}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1.5 border-t border-slate-700/80">
                    <span className="text-slate-300 font-medium">{t.remainingBalance}</span>
                    <span className="font-mono tabular-nums text-sm font-bold text-amber-300">
                      {formatCurrency(matchedCustomer.remaining_balance)}
                    </span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-slate-300">{t.paymentAmount} *</label>
                    {matchedCustomer && matchedCustomer.remaining_balance > 0 && (
                      <button
                        type="button"
                        onClick={() => setPayAmount(String(matchedCustomer.remaining_balance))}
                        className="text-[11px] font-medium text-teal-300 hover:underline cursor-pointer"
                      >
                        Full ({formatCurrency(matchedCustomer.remaining_balance)})
                      </button>
                    )}
                  </div>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder="2500"
                    className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm font-mono tabular-nums text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.paymentMode}</label>
                  <select
                    value={payMode}
                    onChange={(e) => setPayMode(e.target.value as 'Cash in-hand' | 'GPay' | 'UPI')}
                    className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  >
                    <option value="Cash in-hand">{t.cashInHand}</option>
                    <option value="GPay">GPay</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>
              </div>

              {modalQrUri && (
                <div className="p-4 rounded-lg bg-[#0b1422] border border-slate-700/80 flex items-center justify-between gap-4">
                  <div className="text-xs space-y-1">
                    <div className="font-semibold text-teal-300">{t.upiQrTitle}</div>
                    <div className="text-slate-400 font-mono">{upiIdInput}</div>
                    <div className="text-amber-300 font-mono font-bold">
                      {formatCurrency(Number(payAmount) > 0 ? Number(payAmount) : matchedCustomer!.remaining_balance)}
                    </div>
                  </div>
                  <div className="p-2 bg-white rounded-lg shrink-0">
                    <QRCodeSVG value={modalQrUri} size={96} level="M" />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.paymentNote}</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Paid at counter / GPay Ref #4812"
                  className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting || !matchedCustomer}
                  className="px-5 py-2 text-sm font-semibold text-slate-950 bg-teal-400 hover:bg-teal-300 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                >
                  {submitting ? '...' : t.submitPayment}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
