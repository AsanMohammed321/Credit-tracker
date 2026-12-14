import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  LayoutDashboard,
  Menu,
  Plus,
  ReceiptIndianRupee,
  Settings,
  Users,
  X,
} from 'lucide-react';
import type {
  AnalyticsResponse,
  Customer,
  DashboardResponse,
  Language,
  NavTab,
  PaymentsResponse,
  ReminderRow,
  ShopProfile,
  TransactionRow,
} from './types';
import { getTranslations } from './i18n/translations';
import { api } from './api/client';
import { DashboardView } from './components/DashboardView';
import { CustomersView } from './components/CustomersView';
import { PaymentsView } from './components/PaymentsView';
import { TransactionsView } from './components/TransactionsView';
import { RemindersView } from './components/RemindersView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { StatementModal } from './components/StatementModal';

function resolveIsolatedStatementToken(): string | null {
  const pathMatch = window.location.pathname.match(/^\/statement\/([^/]+)\/?$/);
  if (pathMatch && pathMatch[1]) {
    return decodeURIComponent(pathMatch[1]);
  }
  const params = new URLSearchParams(window.location.search);
  const directToken = params.get('statement');
  if (directToken) {
    return directToken;
  }
  if (params.get('view') === 'customer' && params.get('id')) {
    return params.get('id');
  }
  return null;
}

export default function App() {
  const standaloneStatementToken = resolveIsolatedStatementToken();

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [language, setLanguage] = useState<Language>('en');

  const [shop, setShop] = useState<ShopProfile | null>(null);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [payments, setPayments] = useState<PaymentsResponse | null>(null);
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [txChannel, setTxChannel] = useState<'ALL' | 'ONLINE' | 'CASH'>('ALL');
  const [reminders, setReminders] = useState<ReminderRow[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState('');
  const [preselectedCustomerCode, setPreselectedCustomerCode] = useState<string | null>(null);
  const [activeStatementToken, setActiveStatementToken] = useState<string | null>(null);

  const t = getTranslations(language);

  const loadAllData = useCallback(async (channel: 'ALL' | 'ONLINE' | 'CASH' = txChannel) => {
    setLoading(true);
    setErrorBanner('');
    try {
      const [shopRes, dashRes, custRes, payRes, txRes, remRes, reportRes] = await Promise.all([
        api.getShop(),
        api.getDashboard(),
        api.getCustomers(),
        api.getPayments(),
        api.getTransactions(channel),
        api.getReminders(),
        api.getAnalytics(),
      ]);
      setShop(shopRes);
      setDashboard(dashRes);
      setCustomers(custRes);
      setPayments(payRes);
      setTransactions(txRes);
      setReminders(remRes);
      setAnalytics(reportRes);
      if (shopRes.preferred_language === 'ta' || shopRes.preferred_language === 'en') {
        setLanguage(shopRes.preferred_language);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to connect to Credit Tracker API.');
    } finally {
      setLoading(false);
    }
  }, [txChannel]);

  useEffect(() => {
    if (!standaloneStatementToken) {
      loadAllData('ALL');
    }
  }, [standaloneStatementToken, loadAllData]);

  async function handleLanguageToggle(nextLang: Language) {
    setLanguage(nextLang);
    try {
      const updated = await api.updateShop({ preferred_language: nextLang });
      setShop(updated);
    } catch {
      // Keep client UI language responsive even if offline
    }
  }

  async function handleSaveShop(payload: Partial<ShopProfile>) {
    const updated = await api.updateShop(payload);
    setShop(updated);
    if (updated.preferred_language === 'ta' || updated.preferred_language === 'en') {
      setLanguage(updated.preferred_language);
    }
    await loadAllData(txChannel);
  }

  async function handleChannelChange(nextChannel: 'ALL' | 'ONLINE' | 'CASH') {
    setTxChannel(nextChannel);
    try {
      const list = await api.getTransactions(nextChannel);
      setTransactions(list);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to load transactions.');
    }
  }

  function handleQuickPay(customerCode: string) {
    setPreselectedCustomerCode(customerCode);
    setActiveTab('payments');
  }

  if (standaloneStatementToken) {
    return (
      <StatementModal
        statementToken={standaloneStatementToken}
        language={language}
        t={t}
        standalone
      />
    );
  }

  const dueCount = reminders.filter((r) => r.status === 'DUE_TODAY').length;

  const navItems: Array<{ id: NavTab; label: string; icon: typeof LayoutDashboard; count?: number }> = [
    { id: 'dashboard', label: t.navDashboard, icon: LayoutDashboard },
    { id: 'customers', label: t.navCustomers, icon: Users },
    { id: 'payments', label: t.navPayments, icon: ReceiptIndianRupee },
    { id: 'transactions', label: t.navTransactions, icon: ArrowLeftRight },
    { id: 'reminders', label: t.navReminders, icon: Bell, count: dueCount },
    { id: 'reports', label: t.navReports, icon: BarChart3 },
    { id: 'settings', label: t.navSettings, icon: Settings },
  ];

  const activeTitle = navItems.find((item) => item.id === activeTab)?.label ?? t.navDashboard;

  return (
    <div className="min-h-screen text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#060b14] text-slate-100 border-r border-slate-800/90">
        <div className="h-16 px-6 flex items-center border-b border-slate-800/90">
          <span className="font-display text-lg font-bold tracking-tight text-teal-300 whitespace-nowrap">
            {t.brandName}
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm'
                    : 'text-slate-300 hover:bg-[#111d30] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`text-xs font-mono font-semibold ${
                      isActive ? 'text-slate-900' : 'text-amber-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/90 bg-[#04080f]">
          <div className="text-xs font-semibold text-slate-100 truncate">
            {shop?.shop_name ?? 'Sri Murugan Retail'}
          </div>
          <div className="text-xs text-slate-400 truncate mt-0.5">
            {shop?.owner_name ?? 'Karthik Sundaram'}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-[#060b14] text-slate-100 h-full flex flex-col border-r border-slate-800">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
              <span className="font-display text-lg font-bold text-teal-300">{t.brandName}</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      isActive ? 'bg-teal-500 text-slate-950 font-semibold' : 'text-slate-300 hover:bg-[#111d30] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && item.count > 0 && (
                      <span className={`text-xs font-mono font-semibold ${isActive ? 'text-slate-900' : 'text-amber-400'}`}>
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Single Row, Contextual Title / Language Switcher / Primary CTA */}
        <header className="h-16 bg-[#0d1726]/90 backdrop-blur-md border-b border-slate-800/90 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-300 hover:text-white rounded-lg cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display text-base sm:text-lg font-semibold text-slate-100 truncate">
              {activeTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* One-Click English / Tamil Toggle */}
            <div className="flex items-center gap-0.5 p-1 bg-[#152236] border border-slate-700/80 rounded-lg shrink-0">
              <button
                type="button"
                onClick={() => handleLanguageToggle('en')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === 'en' ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleLanguageToggle('ta')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === 'ta' ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.tamilLabel}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setPreselectedCustomerCode(null);
                setActiveTab('payments');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-teal-400 hover:bg-teal-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.quickRecordPayment}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1280px] w-full mx-auto">
          {errorBanner && (
            <div className="mb-6 px-4 py-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200 flex items-center justify-between gap-4">
              <span>{errorBanner}</span>
              <button
                type="button"
                onClick={() => loadAllData(txChannel)}
                className="font-medium underline cursor-pointer shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <DashboardView
              data={dashboard}
              loading={loading}
              t={t}
              onQuickPay={handleQuickPay}
              onOpenCustomers={() => setActiveTab('customers')}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersView
              customers={customers}
              loading={loading}
              t={t}
              onRefresh={() => loadAllData(txChannel)}
              onQuickPay={handleQuickPay}
              onOpenStatement={(c) => setActiveStatementToken(c.statement_token)}
            />
          )}

          {activeTab === 'payments' && (
            <PaymentsView
              data={payments}
              customers={customers}
              shop={shop}
              language={language}
              loading={loading}
              t={t}
              preselectedCustomerCode={preselectedCustomerCode}
              onClearPreselect={() => setPreselectedCustomerCode(null)}
              onRefresh={() => loadAllData(txChannel)}
              onSaveShop={handleSaveShop}
              onShareStatement={(token) => setActiveStatementToken(token)}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsView
              transactions={transactions}
              channelFilter={txChannel}
              loading={loading}
              t={t}
              onChangeChannel={handleChannelChange}
            />
          )}

          {activeTab === 'reminders' && (
            <RemindersView
              reminders={reminders}
              language={language}
              loading={loading}
              t={t}
              onRefresh={() => loadAllData(txChannel)}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView data={analytics} loading={loading} t={t} />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              shop={shop}
              language={language}
              t={t}
              onSaveShop={handleSaveShop}
            />
          )}
        </main>
      </div>

      {activeStatementToken && (
        <StatementModal
          statementToken={activeStatementToken}
          language={language}
          t={t}
          onClose={() => setActiveStatementToken(null)}
        />
      )}
    </div>
  );
}
