import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { db, initDatabase, getTodayIsoDate, syncMonthlyReminders, buildReminderMessage } from './server/db.ts';

initDatabase();

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(
  cors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);
app.use(express.json());

interface ShopRow {
  id: number;
  shop_name: string;
  owner_name: string;
  email: string;
  phone: string;
  preferred_language: string;
  upi_id: string;
  created_at: string;
}

interface CustomerRow {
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
  initial_payment_status: string;
  purchase_date: string;
  monthly_due_day: number;
  statement_token: string;
  created_at: string;
}

function getDefaultShop(): ShopRow {
  const shop = db.prepare('SELECT * FROM users ORDER BY id ASC LIMIT 1').get() as ShopRow | undefined;
  if (!shop) {
    throw new Error('Default shop user missing from database');
  }
  return shop;
}

function normalizePhone(phone: string): string {
  return phone.replace(/\s+/g, ' ').trim();
}

function formatNowIsoTimestamp(): string {
  const now = new Date();
  const datePart = getTodayIsoDate();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${datePart}T${hh}:${mm}:${ss}`;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', database: 'connected', date: getTodayIsoDate() });
});

app.get('/api/shop', (_req: Request, res: Response) => {
  const shop = getDefaultShop();
  res.json(shop);
});

app.put('/api/shop', (req: Request, res: Response) => {
  const shop = getDefaultShop();
  const { shop_name, owner_name, phone, email, upi_id, preferred_language } = req.body as Partial<ShopRow>;

  const nextLang = preferred_language === 'ta' ? 'ta' : 'en';
  const nextShopName = (shop_name ?? shop.shop_name).trim();
  const nextOwnerName = (owner_name ?? shop.owner_name).trim();
  const nextPhone = (phone ?? shop.phone).trim();
  const nextEmail = (email ?? shop.email).trim();
  const nextUpi = (upi_id ?? shop.upi_id).trim();

  if (!nextShopName || !nextOwnerName) {
    res.status(400).json({ error: 'ValidationError', message: 'Shop name and owner name are required.' });
    return;
  }

  db.prepare(`
    UPDATE users
    SET shop_name = ?, owner_name = ?, phone = ?, email = ?, upi_id = ?, preferred_language = ?
    WHERE id = ?
  `).run(nextShopName, nextOwnerName, nextPhone, nextEmail, nextUpi, nextLang, shop.id);

  const updated = getDefaultShop();
  res.json(updated);
});

app.get('/api/dashboard', (_req: Request, res: Response) => {
  syncMonthlyReminders();
  const today = getTodayIsoDate();

  const totals = db.prepare(`
    SELECT
      COALESCE(SUM(total_credit), 0) AS totalCredit,
      COALESCE(SUM(amount_paid), 0) AS totalReceived,
      COALESCE(SUM(remaining_balance), 0) AS totalRemaining,
      COUNT(*) AS totalCustomers,
      SUM(CASE WHEN remaining_balance > 0 THEN 1 ELSE 0 END) AS activeCreditAccounts
    FROM customers
  `).get() as {
    totalCredit: number;
    totalReceived: number;
    totalRemaining: number;
    totalCustomers: number;
    activeCreditAccounts: number;
  };

  const receivedPct = totals.totalCredit > 0 ? Math.round((totals.totalReceived / totals.totalCredit) * 1000) / 10 : 0;
  const remainingPct = totals.totalCredit > 0 ? Math.round((totals.totalRemaining / totals.totalCredit) * 1000) / 10 : 0;

  // Today's activity: customers purchased today OR customers who made a payment today
  const todayRows = db.prepare(`
    SELECT
      c.id,
      c.customer_code,
      c.name,
      c.phone,
      c.product_purchased,
      c.amount_paid,
      c.remaining_balance,
      c.purchase_date,
      COALESCE(
        (SELECT SUM(t.amount) FROM transactions t WHERE t.customer_id = c.id AND t.transaction_type = 'PAYMENT_RECEIVED' AND substr(t.transaction_date, 1, 10) = ?),
        0
      ) AS paid_today,
      COALESCE(
        (SELECT MAX(substr(t.transaction_date, 1, 10)) FROM transactions t WHERE t.customer_id = c.id),
        c.purchase_date
      ) AS activity_date
    FROM customers c
    WHERE c.purchase_date = ?
       OR EXISTS (
         SELECT 1 FROM transactions t
         WHERE t.customer_id = c.id AND substr(t.transaction_date, 1, 10) = ?
       )
    ORDER BY c.id DESC
  `).all(today, today, today);

  const dueRemindersCount = db.prepare(`
    SELECT COUNT(*) AS count FROM reminders WHERE status = 'DUE_TODAY'
  `).get() as { count: number };

  res.json({
    today,
    summary: {
      totalCredit: totals.totalCredit,
      totalReceived: totals.totalReceived,
      totalRemaining: totals.totalRemaining,
      receivedPercentage: receivedPct,
      remainingPercentage: remainingPct,
      totalCustomers: totals.totalCustomers,
      activeCreditAccounts: totals.activeCreditAccounts || 0,
      dueRemindersCount: dueRemindersCount.count,
    },
    todayActivity: todayRows,
  });
});

app.get('/api/customers', (req: Request, res: Response) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const rows = db.prepare('SELECT * FROM customers ORDER BY id DESC').all() as CustomerRow[];

  const filtered = q
    ? rows.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.product_purchased.toLowerCase().includes(q) ||
          c.customer_code.toLowerCase().includes(q)
      )
    : rows;

  res.json(filtered);
});

app.get('/api/customers/:identifier', (req: Request, res: Response) => {
  const raw = String(req.params.identifier || '').trim();
  let customer: CustomerRow | undefined;

  if (/^\d+$/.test(raw)) {
    customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(Number(raw)) as CustomerRow | undefined;
  } else {
    customer = db
      .prepare('SELECT * FROM customers WHERE UPPER(customer_code) = UPPER(?) OR statement_token = ?')
      .get(raw, raw) as CustomerRow | undefined;
  }

  if (!customer) {
    res.status(404).json({ error: 'NotFound', message: `Customer "${raw}" was not found.` });
    return;
  }

  res.json(customer);
});

app.post('/api/customers', (req: Request, res: Response) => {
  const shop = getDefaultShop();
  const {
    name,
    phone,
    email,
    product_purchased,
    category,
    total_credit,
    amount_paid,
    purchase_date,
    monthly_due_day,
    payment_mode,
  } = req.body as {
    name?: string;
    phone?: string;
    email?: string;
    product_purchased?: string;
    category?: string;
    total_credit?: number;
    amount_paid?: number;
    purchase_date?: string;
    monthly_due_day?: number;
    payment_mode?: string;
  };

  const cleanName = (name || '').trim();
  const cleanPhone = normalizePhone(phone || '');
  const cleanEmail = (email || '').trim();
  const cleanProduct = (product_purchased || '').trim();
  const cleanCategory = (category || 'General Retail').trim();
  const creditNum = Number(total_credit);
  const paidNum = Number(amount_paid ?? 0);
  const cleanDate = (purchase_date || getTodayIsoDate()).trim();
  const dueDay = Number(monthly_due_day ?? new Date(cleanDate).getDate());
  const safeDueDay = Number.isFinite(dueDay) ? Math.min(28, Math.max(1, Math.round(dueDay))) : 15;
  const initialMode = payment_mode === 'GPay' || payment_mode === 'UPI' ? payment_mode : 'Cash in-hand';

  if (!cleanName || !cleanPhone || !cleanProduct) {
    res.status(400).json({
      error: 'ValidationError',
      message: 'Customer name, phone number, and product purchased are required.',
    });
    return;
  }

  if (!Number.isFinite(creditNum) || creditNum <= 0) {
    res.status(400).json({
      error: 'ValidationError',
      message: 'Total credit amount must be greater than zero.',
    });
    return;
  }

  if (!Number.isFinite(paidNum) || paidNum < 0 || paidNum > creditNum) {
    res.status(400).json({
      error: 'ValidationError',
      message: 'Initial payment must be between 0 and the total credit amount.',
    });
    return;
  }

  // Clean duplicate check on phone number
  const existingPhone = db.prepare('SELECT id, name FROM customers WHERE phone = ?').get(cleanPhone) as
    | { id: number; name: string }
    | undefined;
  if (existingPhone) {
    res.status(409).json({
      error: 'DuplicateCustomer',
      field: 'phone',
      message: `A customer with phone "${cleanPhone}" already exists (${existingPhone.name}).`,
    });
    return;
  }

  const remaining = Math.max(0, Math.round((creditNum - paidNum) * 100) / 100);
  const initialStatus = paidNum >= creditNum ? 'PAID_FULL' : paidNum > 0 ? 'PARTIAL' : 'CREDIT_ONLY';

  const createTx = db.transaction(() => {
    const maxRow = db.prepare('SELECT COALESCE(MAX(id), 0) AS maxId FROM customers').get() as { maxId: number };
    const nextNum = 1001 + maxRow.maxId;
    const customerCode = `CUST-${nextNum}`;
    const token = `stmt-${nextNum}-${Math.random().toString(36).slice(2, 7)}`;
    const nowTs = `${cleanDate}T${formatNowIsoTimestamp().slice(11)}`;

    const insertRes = db
      .prepare(`
        INSERT INTO customers (
          user_id, customer_code, name, phone, email, product_purchased, category,
          total_credit, amount_paid, remaining_balance, initial_payment_status,
          purchase_date, monthly_due_day, statement_token, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        shop.id,
        customerCode,
        cleanName,
        cleanPhone,
        cleanEmail || `${customerCode.toLowerCase()}@customer.local`,
        cleanProduct,
        cleanCategory,
        creditNum,
        paidNum,
        remaining,
        initialStatus,
        cleanDate,
        safeDueDay,
        token,
        nowTs
      );

    const customerId = Number(insertRes.lastInsertRowid);

    db.prepare(`
      INSERT INTO transactions (
        user_id, customer_id, transaction_type, payment_mode, amount, balance_after, reference_note, transaction_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      shop.id,
      customerId,
      'CREDIT_ISSUED',
      'Store Credit',
      creditNum,
      creditNum,
      `Credit billed for ${cleanProduct}`,
      nowTs
    );

    if (paidNum > 0) {
      db.prepare(`
        INSERT INTO transactions (
          user_id, customer_id, transaction_type, payment_mode, amount, balance_after, reference_note, transaction_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        shop.id,
        customerId,
        'PAYMENT_RECEIVED',
        initialMode,
        paidNum,
        remaining,
        `Initial payment for ${cleanProduct}`,
        nowTs
      );
    }

    return db.prepare('SELECT * FROM customers WHERE id = ?').get(customerId) as CustomerRow;
  });

  const created = createTx();
  syncMonthlyReminders();
  res.status(201).json(created);
});

app.get('/api/payments', (_req: Request, res: Response) => {
  const summary = db.prepare(`
    SELECT
      COALESCE(SUM(amount_paid), 0) AS totalCollected,
      COALESCE(SUM(remaining_balance), 0) AS totalPending,
      COALESCE(SUM(total_credit), 0) AS totalCredit
    FROM customers
  `).get() as { totalCollected: number; totalPending: number; totalCredit: number };

  const paymentRows = db.prepare(`
    SELECT
      t.id,
      t.customer_id,
      c.customer_code,
      c.name AS customer_name,
      c.phone AS customer_phone,
      c.product_purchased,
      c.total_credit,
      c.amount_paid AS total_paid_by_customer,
      c.remaining_balance,
      c.statement_token,
      t.amount AS amount_paid,
      t.payment_mode,
      t.balance_after,
      t.reference_note,
      t.transaction_date
    FROM transactions t
    INNER JOIN customers c ON c.id = t.customer_id
    WHERE t.transaction_type = 'PAYMENT_RECEIVED'
    ORDER BY t.transaction_date DESC, t.id DESC
  `).all();

  res.json({
    summary,
    payments: paymentRows,
  });
});

app.post('/api/payments', (req: Request, res: Response) => {
  const shop = getDefaultShop();
  const { customer_identifier, amount, payment_mode, reference_note } = req.body as {
    customer_identifier?: string | number;
    amount?: number;
    payment_mode?: string;
    reference_note?: string;
  };

  const rawId = String(customer_identifier ?? '').trim();
  if (!rawId) {
    res.status(400).json({ error: 'ValidationError', message: 'Customer ID is required.' });
    return;
  }

  let customer: CustomerRow | undefined;
  if (/^\d+$/.test(rawId)) {
    customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(Number(rawId)) as CustomerRow | undefined;
  } else {
    customer = db
      .prepare('SELECT * FROM customers WHERE UPPER(customer_code) = UPPER(?)')
      .get(rawId) as CustomerRow | undefined;
  }

  if (!customer) {
    res.status(404).json({ error: 'NotFound', message: `No customer found for ID "${rawId}".` });
    return;
  }

  const payAmount = Number(amount);
  if (!Number.isFinite(payAmount) || payAmount <= 0) {
    res.status(400).json({ error: 'ValidationError', message: 'Payment amount must be greater than zero.' });
    return;
  }

  if (customer.remaining_balance <= 0) {
    res.status(400).json({
      error: 'AlreadySettled',
      message: `${customer.name} has zero remaining balance.`,
    });
    return;
  }

  if (payAmount > customer.remaining_balance) {
    res.status(400).json({
      error: 'ExceedsBalance',
      message: `Payment Rs.${payAmount} exceeds remaining balance Rs.${customer.remaining_balance}.`,
    });
    return;
  }

  const allowedModes = ['GPay', 'UPI', 'Cash in-hand'];
  const cleanMode = allowedModes.includes(String(payment_mode)) ? String(payment_mode) : 'Cash in-hand';
  const cleanNote = (reference_note || '').trim() || `Manual ${cleanMode} payment`;
  const nowTs = formatNowIsoTimestamp();

  const processPayment = db.transaction(() => {
    const newPaid = Math.round((customer.amount_paid + payAmount) * 100) / 100;
    const newRemaining = Math.max(0, Math.round((customer.remaining_balance - payAmount) * 100) / 100);

    db.prepare(`
      UPDATE customers
      SET amount_paid = ?, remaining_balance = ?
      WHERE id = ?
    `).run(newPaid, newRemaining, customer.id);

    const txRes = db.prepare(`
      INSERT INTO transactions (
        user_id, customer_id, transaction_type, payment_mode, amount, balance_after, reference_note, transaction_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      shop.id,
      customer.id,
      'PAYMENT_RECEIVED',
      cleanMode,
      payAmount,
      newRemaining,
      cleanNote,
      nowTs
    );

    if (newRemaining === 0) {
      db.prepare(`
        UPDATE reminders
        SET status = 'SENT', due_amount = 0, sent_at = COALESCE(sent_at, ?)
        WHERE customer_id = ? AND status IN ('DUE_TODAY', 'UPCOMING')
      `).run(nowTs, customer.id);
    } else {
      db.prepare(`
        UPDATE reminders
        SET due_amount = ?
        WHERE customer_id = ? AND status IN ('DUE_TODAY', 'UPCOMING')
      `).run(newRemaining, customer.id);
    }

    const updatedCustomer = db.prepare('SELECT * FROM customers WHERE id = ?').get(customer.id) as CustomerRow;
    const createdTx = db.prepare('SELECT * FROM transactions WHERE id = ?').get(Number(txRes.lastInsertRowid));
    return { customer: updatedCustomer, transaction: createdTx };
  });

  const result = processPayment();
  res.status(201).json(result);
});

app.get('/api/transactions', (req: Request, res: Response) => {
  const channel = String(req.query.channel || 'ALL').toUpperCase();
  const q = String(req.query.q || '').trim().toLowerCase();

  let whereClause = '1=1';
  if (channel === 'ONLINE') {
    whereClause = "t.payment_mode IN ('GPay', 'UPI')";
  } else if (channel === 'CASH') {
    whereClause = "t.payment_mode = 'Cash in-hand'";
  }

  const rows = db.prepare(`
    SELECT
      t.id,
      t.customer_id,
      c.customer_code,
      c.name AS customer_name,
      c.phone AS customer_phone,
      c.product_purchased,
      t.transaction_type,
      t.payment_mode,
      t.amount,
      t.balance_after,
      t.reference_note,
      t.transaction_date
    FROM transactions t
    INNER JOIN customers c ON c.id = t.customer_id
    WHERE ${whereClause}
    ORDER BY t.transaction_date DESC, t.id DESC
  `).all() as Array<{
    id: number;
    customer_id: number;
    customer_code: string;
    customer_name: string;
    customer_phone: string;
    product_purchased: string;
    transaction_type: string;
    payment_mode: string;
    amount: number;
    balance_after: number;
    reference_note: string;
    transaction_date: string;
  }>;

  const filtered = q
    ? rows.filter(
        (r) =>
          r.customer_name.toLowerCase().includes(q) ||
          r.customer_code.toLowerCase().includes(q) ||
          r.product_purchased.toLowerCase().includes(q) ||
          r.reference_note.toLowerCase().includes(q)
      )
    : rows;

  res.json(filtered);
});

app.get('/api/reminders', (_req: Request, res: Response) => {
  syncMonthlyReminders();
  const shop = getDefaultShop();

  const rows = db.prepare(`
    SELECT
      r.id,
      r.customer_id,
      c.customer_code,
      c.name AS customer_name,
      c.phone AS customer_phone,
      c.product_purchased,
      c.monthly_due_day,
      c.remaining_balance,
      c.statement_token,
      r.due_date,
      r.due_amount,
      r.status,
      r.channel,
      r.language,
      r.message_text,
      r.sent_at,
      r.created_at
    FROM reminders r
    INNER JOIN customers c ON c.id = r.customer_id
    ORDER BY
      CASE r.status
        WHEN 'DUE_TODAY' THEN 1
        WHEN 'UPCOMING' THEN 2
        WHEN 'SENT' THEN 3
        ELSE 4
      END,
      r.due_date ASC,
      r.id DESC
  `).all() as Array<{
    id: number;
    customer_id: number;
    customer_code: string;
    customer_name: string;
    customer_phone: string;
    product_purchased: string;
    monthly_due_day: number;
    remaining_balance: number;
    statement_token: string;
    due_date: string;
    due_amount: number;
    status: string;
    channel: string;
    language: string;
    message_text: string;
    sent_at: string | null;
    created_at: string;
  }>;

  // Include dynamic English & Tamil preview templates on each row
  const enriched = rows.map((row) => ({
    ...row,
    shop_name: shop.shop_name,
    shop_upi_id: shop.upi_id,
    message_en: buildReminderMessage(
      row.customer_name,
      row.product_purchased,
      row.due_amount,
      row.due_date,
      shop.shop_name,
      'en'
    ),
    message_ta: buildReminderMessage(
      row.customer_name,
      row.product_purchased,
      row.due_amount,
      row.due_date,
      shop.shop_name,
      'ta'
    ),
  }));

  res.json(enriched);
});

app.post('/api/reminders/sync', (_req: Request, res: Response) => {
  const result = syncMonthlyReminders();
  res.json({ synced: true, created: result.created, date: getTodayIsoDate() });
});

app.post('/api/reminders/:id/send', (req: Request, res: Response) => {
  const reminderId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM reminders WHERE id = ?').get(reminderId) as
    | { id: number; customer_id: number }
    | undefined;

  if (!existing) {
    res.status(404).json({ error: 'NotFound', message: 'Reminder not found.' });
    return;
  }

  const { channel, language, message_text } = req.body as {
    channel?: string;
    language?: string;
    message_text?: string;
  };

  const cleanChannel = channel === 'SMS' ? 'SMS' : 'WhatsApp';
  const cleanLang = language === 'ta' ? 'ta' : 'en';
  const nowTs = formatNowIsoTimestamp();

  db.prepare(`
    UPDATE reminders
    SET status = 'SENT', channel = ?, language = ?, message_text = COALESCE(?, message_text), sent_at = ?
    WHERE id = ?
  `).run(cleanChannel, cleanLang, message_text?.trim() || null, nowTs, reminderId);

  const updated = db.prepare('SELECT * FROM reminders WHERE id = ?').get(reminderId);
  res.json(updated);
});

app.post('/api/reminders/:id/dismiss', (req: Request, res: Response) => {
  const reminderId = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM reminders WHERE id = ?').get(reminderId);
  if (!existing) {
    res.status(404).json({ error: 'NotFound', message: 'Reminder not found.' });
    return;
  }

  db.prepare("UPDATE reminders SET status = 'DISMISSED' WHERE id = ?").run(reminderId);
  res.json({ id: reminderId, status: 'DISMISSED' });
});

app.get('/api/reports/analytics', (_req: Request, res: Response) => {
  // Build last 6 months series dynamically from real transactions
  const monthBuckets: Array<{ key: string; label: string; creditGiven: number; collected: number; profitLoss: number }> = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
    monthBuckets.push({ key, label, creditGiven: 0, collected: 0, profitLoss: 0 });
  }

  const txRows = db.prepare(`
    SELECT substr(transaction_date, 1, 7) AS ym, transaction_type, SUM(amount) AS total
    FROM transactions
    GROUP BY ym, transaction_type
  `).all() as Array<{ ym: string; transaction_type: string; total: number }>;

  for (const bucket of monthBuckets) {
    const creditRow = txRows.find((r) => r.ym === bucket.key && r.transaction_type === 'CREDIT_ISSUED');
    const paidRow = txRows.find((r) => r.ym === bucket.key && r.transaction_type === 'PAYMENT_RECEIVED');
    bucket.creditGiven = Math.round(creditRow?.total ?? 0);
    bucket.collected = Math.round(paidRow?.total ?? 0);
    // Net cash-flow / realized retail margin (collected minus estimated 78% inventory cost of credit issued, or net cash position)
    bucket.profitLoss = Math.round(bucket.collected - bucket.creditGiven * 0.72);
  }

  const totals = db.prepare(`
    SELECT
      COALESCE(SUM(total_credit), 0) AS totalCredit,
      COALESCE(SUM(amount_paid), 0) AS totalCollected,
      COALESCE(SUM(remaining_balance), 0) AS totalPending
    FROM customers
  `).get() as { totalCredit: number; totalCollected: number; totalPending: number };

  const modeBreakdown = db.prepare(`
    SELECT payment_mode, COALESCE(SUM(amount), 0) AS total, COUNT(*) AS count
    FROM transactions
    WHERE transaction_type = 'PAYMENT_RECEIVED'
    GROUP BY payment_mode
  `).all() as Array<{ payment_mode: string; total: number; count: number }>;

  const categoryBreakdown = db.prepare(`
    SELECT
      category,
      COALESCE(SUM(total_credit), 0) AS total_credit,
      COALESCE(SUM(amount_paid), 0) AS amount_paid,
      COALESCE(SUM(remaining_balance), 0) AS remaining_balance,
      COUNT(*) AS customer_count
    FROM customers
    GROUP BY category
    ORDER BY remaining_balance DESC
  `).all() as Array<{
    category: string;
    total_credit: number;
    amount_paid: number;
    remaining_balance: number;
    customer_count: number;
  }>;

  const dueTodayPending = db.prepare(`
    SELECT COALESCE(SUM(c.remaining_balance), 0) AS total
    FROM customers c
    INNER JOIN reminders r ON r.customer_id = c.id
    WHERE r.status = 'DUE_TODAY'
  `).get() as { total: number };

  res.json({
    monthlyTrends: monthBuckets,
    cashFlowMindMap: {
      totalCredit: totals.totalCredit,
      totalCollected: totals.totalCollected,
      totalPending: totals.totalPending,
      collectedByMode: modeBreakdown,
      pendingByCategory: categoryBreakdown,
      dueTodayAmount: dueTodayPending.total,
    },
  });
});

app.get('/api/statement/:tokenOrId', (req: Request, res: Response) => {
  const tokenOrId = String(req.params.tokenOrId || '').trim();
  const shop = getDefaultShop();

  let customer: CustomerRow | undefined;
  if (/^\d+$/.test(tokenOrId)) {
    customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(Number(tokenOrId)) as CustomerRow | undefined;
  } else {
    customer = db
      .prepare('SELECT * FROM customers WHERE statement_token = ? OR UPPER(customer_code) = UPPER(?)')
      .get(tokenOrId, tokenOrId) as CustomerRow | undefined;
  }

  if (!customer) {
    res.status(404).json({ error: 'NotFound', message: 'Customer statement not found.' });
    return;
  }

  const transactions = db
    .prepare(
      'SELECT id, transaction_type, payment_mode, amount, balance_after, reference_note, transaction_date FROM transactions WHERE customer_id = ? ORDER BY transaction_date DESC, id DESC'
    )
    .all(customer.id);

  res.json({
    shop: {
      shop_name: shop.shop_name,
      phone: shop.phone,
      upi_id: shop.upi_id,
    },
    customer: {
      id: customer.id,
      customer_code: customer.customer_code,
      name: customer.name,
      phone: customer.phone,
      product_purchased: customer.product_purchased,
      category: customer.category,
      total_credit: customer.total_credit,
      amount_paid: customer.amount_paid,
      remaining_balance: customer.remaining_balance,
      purchase_date: customer.purchase_date,
      monthly_due_day: customer.monthly_due_day,
      statement_token: customer.statement_token,
    },
    transactions,
    generatedAt: formatNowIsoTimestamp(),
  });
});

// Global API error handler
app.use('/api', (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('API Error:', err);
  res.status(500).json({ error: 'InternalServerError', message: err.message || 'Unexpected server error.' });
});

async function startServer(): Promise<void> {
  const distDir = path.resolve(process.cwd(), 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Credit Tracker server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
