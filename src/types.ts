export type Language = 'en' | 'ta';

export type NavTab =
  | 'dashboard'
  | 'customers'
  | 'payments'
  | 'transactions'
  | 'reminders'
  | 'reports'
  | 'settings';

export interface ShopProfile {
  id: number;
  shop_name: string;
  owner_name: string;
  email: string;
  phone: string;
  preferred_language: Language;
  upi_id: string;
  created_at: string;
}

export interface Customer {
  id: number;
  user_id: number;
  customer_code: string;
  name: string;
  phone: string;
  email: string;
  product_purchased: string;
  category: string;
  total_credit: number;
  amount_paid: number;
  remaining_balance: number;
  initial_payment_status: 'PAID_FULL' | 'PARTIAL' | 'CREDIT_ONLY';
  purchase_date: string;
  monthly_due_day: number;
  statement_token: string;
  created_at: string;
}

export interface DashboardSummary {
  totalCredit: number;
  totalReceived: number;
  totalRemaining: number;
  receivedPercentage: number;
  remainingPercentage: number;
  totalCustomers: number;
  activeCreditAccounts: number;
  dueRemindersCount: number;
}

export interface TodayActivityRow {
  id: number;
  customer_code: string;
  name: string;
  phone: string;
  product_purchased: string;
  amount_paid: number;
  remaining_balance: number;
  purchase_date: string;
  paid_today: number;
  activity_date: string;
}

export interface DashboardResponse {
  today: string;
  summary: DashboardSummary;
  todayActivity: TodayActivityRow[];
}

export interface PaymentLedgerRow {
  id: number;
  customer_id: number;
  customer_code: string;
  customer_name: string;
  customer_phone: string;
  product_purchased: string;
  total_credit: number;
  total_paid_by_customer: number;
  remaining_balance: number;
  statement_token: string;
  amount_paid: number;
  payment_mode: 'GPay' | 'UPI' | 'Cash in-hand';
  balance_after: number;
  reference_note: string;
  transaction_date: string;
}

export interface PaymentsResponse {
  summary: {
    totalCollected: number;
    totalPending: number;
    totalCredit: number;
  };
  payments: PaymentLedgerRow[];
}

export interface TransactionRow {
  id: number;
  customer_id: number;
  customer_code: string;
  customer_name: string;
  customer_phone: string;
  product_purchased: string;
  transaction_type: 'CREDIT_ISSUED' | 'PAYMENT_RECEIVED';
  payment_mode: 'GPay' | 'UPI' | 'Cash in-hand' | 'Store Credit';
  amount: number;
  balance_after: number;
  reference_note: string;
  transaction_date: string;
}

export interface ReminderRow {
  id: number;
  customer_id: number;
  customer_code: string;
  customer_name: string;
  customer_phone: string;
  product_purchased: string;
  monthly_due_day: number;
  remaining_balance: number;
  statement_token: string;
  shop_name: string;
  shop_upi_id: string;
  due_date: string;
  due_amount: number;
  status: 'DUE_TODAY' | 'UPCOMING' | 'SENT' | 'DISMISSED';
  channel: 'WhatsApp' | 'SMS';
  language: Language;
  message_text: string;
  message_en: string;
  message_ta: string;
  sent_at: string | null;
  created_at: string;
}

export interface MonthlyTrend {
  key: string;
  label: string;
  creditGiven: number;
  collected: number;
  profitLoss: number;
}

export interface AnalyticsResponse {
  monthlyTrends: MonthlyTrend[];
  cashFlowMindMap: {
    totalCredit: number;
    totalCollected: number;
    totalPending: number;
    collectedByMode: Array<{ payment_mode: string; total: number; count: number }>;
    pendingByCategory: Array<{
      category: string;
      total_credit: number;
      amount_paid: number;
      remaining_balance: number;
      customer_count: number;
    }>;
    dueTodayAmount: number;
  };
}

export interface CustomerStatement {
  shop: {
    shop_name: string;
    phone: string;
    upi_id: string;
  };
  customer: {
    id: number;
    customer_code: string;
    name: string;
    phone: string;
    product_purchased: string;
    category: string;
    total_credit: number;
    amount_paid: number;
    remaining_balance: number;
    purchase_date: string;
    monthly_due_day: number;
    statement_token: string;
  };
  transactions: Array<{
    id: number;
    transaction_type: string;
    payment_mode: string;
    amount: number;
    balance_after: number;
    reference_note: string;
    transaction_date: string;
  }>;
  generatedAt: string;
}
