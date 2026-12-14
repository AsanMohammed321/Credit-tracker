import { useState, type FormEvent } from 'react';
import { FileText, Plus, Search, Wallet, X } from 'lucide-react';
import type { Customer } from '../types';
import { formatCurrency, type TranslationDictionary } from '../i18n/translations';
import { api } from '../api/client';

interface CustomersViewProps {
  customers: Customer[];
  loading: boolean;
  t: TranslationDictionary;
  onRefresh: () => Promise<void>;
  onQuickPay: (customerCode: string) => void;
  onOpenStatement: (customer: Customer) => void;
}

const CATEGORIES = [
  'Groceries & Staples',
  'Home Appliances',
  'Kitchen & Dining',
  'Mobile & Electronics',
  'Electricals',
  'Apparel & Textiles',
  'Hardware & Tools',
  'General Retail',
];

export function CustomersView({
  customers,
  loading,
  t,
  onRefresh,
  onQuickPay,
  onOpenStatement,
}: CustomersViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const todayIso = new Date().toISOString().slice(0, 10);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [product, setProduct] = useState('');
  const [category, setCategory] = useState('Home Appliances');
  const [totalCredit, setTotalCredit] = useState('');
  const [initialPaid, setInitialPaid] = useState('0');
  const [paymentMode, setPaymentMode] = useState<'Cash in-hand' | 'GPay' | 'UPI'>('Cash in-hand');
  const [purchaseDate, setPurchaseDate] = useState(todayIso);
  const [dueDay, setDueDay] = useState(String(Math.min(28, new Date().getDate())));

  const creditVal = Number(totalCredit) || 0;
  const paidVal = Number(initialPaid) || 0;
  const computedRemaining = Math.max(0, creditVal - paidVal);

  const filtered = customers.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.product_purchased.toLowerCase().includes(q) ||
      c.customer_code.toLowerCase().includes(q)
    );
  });

  function resetForm() {
    setName('');
    setPhone('');
    setEmail('');
    setProduct('');
    setCategory('Home Appliances');
    setTotalCredit('');
    setInitialPaid('0');
    setPaymentMode('Cash in-hand');
    setPurchaseDate(todayIso);
    setDueDay(String(Math.min(28, new Date().getDate())));
    setErrorMsg('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !phone.trim() || !product.trim()) {
      setErrorMsg('Please fill Customer Name, Phone Number, and Product Purchased.');
      return;
    }
    if (creditVal <= 0) {
      setErrorMsg('Total Credit Amount must be greater than zero.');
      return;
    }
    if (paidVal < 0 || paidVal > creditVal) {
      setErrorMsg('Initial Payment cannot exceed Total Credit Amount.');
      return;
    }

    setSubmitting(true);
    try {
      await api.createCustomer({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        product_purchased: product.trim(),
        category,
        total_credit: creditVal,
        amount_paid: paidVal,
        purchase_date: purchaseDate,
        monthly_due_day: Math.min(28, Math.max(1, Number(dueDay) || 15)),
        payment_mode: paymentMode,
      });
      await onRefresh();
      resetForm();
      setModalOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save customer.');
    } finally {
      setSubmitting(false);
    }
  }

  function renderInitialStatus(status: Customer['initial_payment_status'], paid: number) {
    const label =
      status === 'PAID_FULL'
        ? t.paidFull
        : status === 'PARTIAL'
          ? t.partialPaid
          : t.creditOnly;
    return (
      <div>
        <div className="font-mono tabular-nums text-slate-100 font-medium">{formatCurrency(paid)}</div>
        <div className="text-xs text-slate-400">{label}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toolbar with Search and Round "+" Add Button */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[260px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchCustomersPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 bg-[#111d30] border border-slate-700/80 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-300 hidden sm:inline">{t.quickAddCustomer}</span>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
            aria-label={t.quickAddCustomer}
            title={t.quickAddCustomer}
            className="w-11 h-11 rounded-full bg-teal-400 hover:bg-teal-300 text-slate-950 flex items-center justify-center shadow-md transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-[#111d30] border border-slate-700/70 rounded-xl overflow-hidden shadow-[0_6px_24px_rgba(2,6,23,0.45)]">
        {loading && customers.length === 0 ? (
          <div className="p-8 space-y-3">
            <div className="h-10 bg-[#17263d] rounded animate-pulse" />
            <div className="h-10 bg-[#17263d] rounded animate-pulse" />
            <div className="h-10 bg-[#17263d] rounded animate-pulse" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm text-slate-400">{t.noCustomersFound}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#17263d] border-b border-slate-700/80 text-xs font-medium text-slate-300">
                  <th className="py-3 px-5">{t.customerName}</th>
                  <th className="py-3 px-4">{t.phoneNumber}</th>
                  <th className="py-3 px-4">{t.emailAddress}</th>
                  <th className="py-3 px-4">{t.productPurchased}</th>
                  <th className="py-3 px-4 text-right">{t.initialPaid}</th>
                  <th className="py-3 px-4 text-right">{t.remainingBalance}</th>
                  <th className="py-3 px-4">{t.purchaseDate}</th>
                  <th className="py-3 px-5 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-sm">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#16253b] transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-slate-100">{c.name}</div>
                      <div className="text-xs font-mono text-slate-400">
                        {c.customer_code} · Due Day {c.monthly_due_day}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-300 whitespace-nowrap">
                      {c.phone}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-400 max-w-[180px] truncate">
                      {c.email}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-slate-200 max-w-[220px] truncate">{c.product_purchased}</div>
                      <div className="text-xs text-slate-400">{c.category}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {renderInitialStatus(c.initial_payment_status, c.amount_paid)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <span
                        className={`font-mono tabular-nums font-semibold ${
                          c.remaining_balance > 0 ? 'text-amber-300' : 'text-emerald-300'
                        }`}
                      >
                        {formatCurrency(c.remaining_balance)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-400 whitespace-nowrap">
                      {c.purchase_date}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenStatement(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-200 bg-[#1a2942] border border-slate-700/80 hover:bg-[#223554] rounded-lg transition-colors cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>{t.viewStatement}</span>
                        </button>
                        {c.remaining_balance > 0 && (
                          <button
                            type="button"
                            onClick={() => onQuickPay(c.customer_code)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-teal-200 bg-teal-500/15 border border-teal-500/30 hover:bg-teal-500/25 rounded-lg transition-colors cursor-pointer"
                          >
                            <Wallet className="w-3.5 h-3.5" />
                            <span>Pay</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Customer Credit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111d30] border border-slate-700 rounded-xl w-full max-w-xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-700/80 bg-[#152338] flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-100">{t.addCustomerTitle}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{t.addCustomerSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 text-slate-400 hover:text-white rounded-lg cursor-pointer"
                aria-label={t.cancel}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              {errorMsg && (
                <div className="px-4 py-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.customerName} *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Murugesan V"
                    className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.phoneNumber} *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98400 12345"
                    className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.emailAddress}</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="customer@example.com"
                    className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.category}</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.productPurchased} *</label>
                <input
                  type="text"
                  required
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                  placeholder="e.g. LG Washing Machine 7kg"
                  className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.totalCredit} *</label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={totalCredit}
                    onChange={(e) => setTotalCredit(e.target.value)}
                    placeholder="15000"
                    className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm font-mono tabular-nums text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.initialPaid}</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={initialPaid}
                    onChange={(e) => setInitialPaid(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm font-mono tabular-nums text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.paymentMode}</label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value as 'Cash in-hand' | 'GPay' | 'UPI')}
                    className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  >
                    <option value="Cash in-hand">{t.cashInHand}</option>
                    <option value="GPay">GPay</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.purchaseDate}</label>
                  <input
                    type="date"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.monthlyDueDay} (1-28)</label>
                  <input
                    type="number"
                    min="1"
                    max="28"
                    value={dueDay}
                    onChange={(e) => setDueDay(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
                  />
                </div>
              </div>

              {/* Auto-computed balance readout */}
              <div className="px-4 py-3 rounded-lg bg-[#0d192a] border border-teal-500/30 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">{t.autoComputedBalance}</span>
                <span className="text-base font-bold font-mono tabular-nums text-amber-300">
                  {formatCurrency(computedRemaining)}
                </span>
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
                  disabled={submitting}
                  className="px-5 py-2 text-sm font-semibold text-slate-950 bg-teal-400 hover:bg-teal-300 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {submitting ? '...' : t.saveCustomer}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
