import type {
  AnalyticsResponse,
  Customer,
  CustomerStatement,
  DashboardResponse,
  Language,
  PaymentsResponse,
  ReminderRow,
  ShopProfile,
  TransactionRow,
} from '../types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message =
      (body && typeof body.message === 'string' && body.message) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return body as T;
}

export const api = {
  getShop: () => request<ShopProfile>('/api/shop'),
  updateShop: (payload: Partial<ShopProfile>) =>
    request<ShopProfile>('/api/shop', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  getDashboard: () => request<DashboardResponse>('/api/dashboard'),
  getCustomers: (q?: string) =>
    request<Customer[]>(`/api/customers${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  getCustomerByIdentifier: (identifier: string) =>
    request<Customer>(`/api/customers/${encodeURIComponent(identifier)}`),
  createCustomer: (payload: {
    name: string;
    phone: string;
    email: string;
    product_purchased: string;
    category: string;
    total_credit: number;
    amount_paid: number;
    purchase_date: string;
    monthly_due_day: number;
    payment_mode: 'GPay' | 'UPI' | 'Cash in-hand';
  }) =>
    request<Customer>('/api/customers', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getPayments: () => request<PaymentsResponse>('/api/payments'),
  recordPayment: (payload: {
    customer_identifier: string;
    amount: number;
    payment_mode: 'GPay' | 'UPI' | 'Cash in-hand';
    reference_note: string;
  }) =>
    request<{ customer: Customer; transaction: TransactionRow }>('/api/payments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getTransactions: (channel: 'ALL' | 'ONLINE' | 'CASH', q?: string) => {
    const params = new URLSearchParams({ channel });
    if (q) params.set('q', q);
    return request<TransactionRow[]>(`/api/transactions?${params.toString()}`);
  },
  getReminders: () => request<ReminderRow[]>('/api/reminders'),
  syncReminders: () =>
    request<{ synced: boolean; created: number; date: string }>('/api/reminders/sync', {
      method: 'POST',
    }),
  sendReminder: (
    id: number,
    payload: { channel: 'WhatsApp' | 'SMS'; language: Language; message_text: string }
  ) =>
    request<ReminderRow>(`/api/reminders/${id}/send`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  dismissReminder: (id: number) =>
    request<{ id: number; status: string }>(`/api/reminders/${id}/dismiss`, {
      method: 'POST',
    }),
  getAnalytics: () => request<AnalyticsResponse>('/api/reports/analytics'),
  getStatement: (tokenOrId: string) =>
    request<CustomerStatement>(`/api/statement/${encodeURIComponent(tokenOrId)}`),
};
