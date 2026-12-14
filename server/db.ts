import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'credit_tracker.db');
export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetIsoDate(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getMonthOffsetDate(monthsAgo: number, dayOfMonth: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  const safeDay = Math.min(dayOfMonth, 28);
  d.setDate(safeDay);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shop_name TEXT NOT NULL,
      owner_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL UNIQUE,
      preferred_language TEXT NOT NULL DEFAULT 'en',
      upi_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      customer_code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      phone TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL,
      product_purchased TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'General Retail',
      total_credit REAL NOT NULL,
      amount_paid REAL NOT NULL DEFAULT 0,
      remaining_balance REAL NOT NULL,
      initial_payment_status TEXT NOT NULL,
      purchase_date TEXT NOT NULL,
      monthly_due_day INTEGER NOT NULL,
      statement_token TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      customer_id INTEGER NOT NULL,
      transaction_type TEXT NOT NULL,
      payment_mode TEXT NOT NULL,
      amount REAL NOT NULL,
      balance_after REAL NOT NULL,
      reference_note TEXT NOT NULL,
      transaction_date TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      customer_id INTEGER NOT NULL,
      due_date TEXT NOT NULL,
      due_amount REAL NOT NULL,
      status TEXT NOT NULL,
      channel TEXT NOT NULL DEFAULT 'WhatsApp',
      language TEXT NOT NULL DEFAULT 'en',
      message_text TEXT NOT NULL,
      sent_at TEXT,
      created_at TEXT NOT NULL,
      UNIQUE(customer_id, due_date),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
    );
  `);

  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    seedDatabase();
  }
  syncMonthlyReminders();
}

function seedDatabase(): void {
  const today = getTodayIsoDate();
  const nowDate = new Date();
  const todayDay = Math.min(nowDate.getDate(), 28);
  const upcomingDay1 = ((todayDay + 2 - 1) % 28) + 1;
  const upcomingDay2 = ((todayDay + 5 - 1) % 28) + 1;
  const pastDay = ((todayDay - 4 + 28 - 1) % 28) + 1;

  const insertUser = db.prepare(`
    INSERT INTO users (shop_name, owner_name, email, phone, preferred_language, upi_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const userRes = insertUser.run(
    'Sri Murugan Retail & Appliances',
    'Karthik Sundaram',
    'karthik@srimuruganstore.in',
    '+91 98401 22410',
    'en',
    'srimurugan.shop@okicici',
    `${getMonthOffsetDate(5, 1)}T09:00:00`
  );
  const userId = Number(userRes.lastInsertRowid);

  const seedCustomers = [
    {
      code: 'CUST-1001',
      name: 'Arunachalam Pillai',
      phone: '+91 98412 45101',
      email: 'arun.pillai@example.com',
      product: 'Samsung 253L Frost-Free Refrigerator',
      category: 'Home Appliances',
      totalCredit: 26500,
      amountPaid: 14500,
      initialPaid: 8000,
      purchaseDate: getMonthOffsetDate(3, todayDay),
      dueDay: todayDay,
      token: 'stmt-arun-1001',
      payments: [
        { mode: 'GPay', amount: 4000, date: `${getMonthOffsetDate(2, todayDay)}T11:20:00`, note: 'Monthly installment 1 via GPay' },
        { mode: 'Cash in-hand', amount: 2500, date: `${today}T10:15:00`, note: 'Counter cash installment' },
      ],
    },
    {
      code: 'CUST-1002',
      name: 'Meenakshi Sundaresan',
      phone: '+91 98422 78219',
      email: 'meenakshi.s@example.com',
      product: 'Preethi Zodiac Mixer Grinder & Cookware',
      category: 'Kitchen & Dining',
      totalCredit: 11200,
      amountPaid: 6200,
      initialPaid: 4200,
      purchaseDate: today,
      dueDay: todayDay,
      token: 'stmt-meenakshi-1002',
      payments: [
        { mode: 'UPI', amount: 2000, date: `${today}T13:40:00`, note: 'UPI instant part payment' },
      ],
    },
    {
      code: 'CUST-1003',
      name: 'Senthil Nathan K',
      phone: '+91 94431 61904',
      email: 'senthil.nathan@example.com',
      product: 'Monthly Provision & Rice Bulk Pack (3 Bags)',
      category: 'Groceries & Staples',
      totalCredit: 8400,
      amountPaid: 3400,
      initialPaid: 1400,
      purchaseDate: getMonthOffsetDate(1, upcomingDay1),
      dueDay: upcomingDay1,
      token: 'stmt-senthil-1003',
      payments: [
        { mode: 'Cash in-hand', amount: 2000, date: `${getOffsetIsoDate(-6)}T17:10:00`, note: 'Cash paid at shop desk' },
      ],
    },
    {
      code: 'CUST-1004',
      name: 'Lakshmi Narayanan',
      phone: '+91 97901 33088',
      email: 'lakshmi.n@example.com',
      product: 'Crompton Inverter Ceiling Fans (3 Units)',
      category: 'Electricals',
      totalCredit: 13800,
      amountPaid: 13800,
      initialPaid: 5800,
      purchaseDate: getMonthOffsetDate(4, 12),
      dueDay: 12,
      token: 'stmt-lakshmi-1004',
      payments: [
        { mode: 'GPay', amount: 4500, date: `${getMonthOffsetDate(2, 12)}T15:05:00`, note: 'GPay monthly dues cleared' },
        { mode: 'UPI', amount: 3500, date: `${getOffsetIsoDate(-2)}T18:30:00`, note: 'Final settlement via UPI' },
      ],
    },
    {
      code: 'CUST-1005',
      name: 'Vigneshwaran Raj',
      phone: '+91 90032 19455',
      email: 'vignesh.raj@example.com',
      product: 'Redmi Note 14 Pro Retail Bundle',
      category: 'Mobile & Electronics',
      totalCredit: 21000,
      amountPaid: 9000,
      initialPaid: 5000,
      purchaseDate: getMonthOffsetDate(2, todayDay),
      dueDay: todayDay,
      token: 'stmt-vignesh-1005',
      payments: [
        { mode: 'GPay', amount: 4000, date: `${getMonthOffsetDate(1, todayDay)}T12:45:00`, note: 'GPay EMI #1' },
      ],
    },
    {
      code: 'CUST-1006',
      name: 'Anitha Krishnan',
      phone: '+91 98940 55112',
      email: 'anitha.krishnan@example.com',
      product: 'Festival Silk Sarees & Textile Bundle',
      category: 'Apparel & Textiles',
      totalCredit: 15600,
      amountPaid: 7600,
      initialPaid: 4600,
      purchaseDate: today,
      dueDay: upcomingDay2,
      token: 'stmt-anitha-1006',
      payments: [
        { mode: 'Cash in-hand', amount: 3000, date: `${today}T11:50:00`, note: 'Cash advance at billing counter' },
      ],
    },
    {
      code: 'CUST-1007',
      name: 'Balamurugan T',
      phone: '+91 94425 88320',
      email: 'balamurugan.t@example.com',
      product: 'Bosch Power Drill & Hardware Kit',
      category: 'Hardware & Tools',
      totalCredit: 9500,
      amountPaid: 5500,
      initialPaid: 3000,
      purchaseDate: getMonthOffsetDate(5, pastDay),
      dueDay: pastDay,
      token: 'stmt-bala-1007',
      payments: [
        { mode: 'UPI', amount: 2500, date: `${getMonthOffsetDate(3, pastDay)}T16:25:00`, note: 'UPI payment received' },
      ],
    },
    {
      code: 'CUST-1008',
      name: 'Kavitha Selvam',
      phone: '+91 99441 72019',
      email: 'kavitha.selvam@example.com',
      product: 'Monthly Dry Fruits & Oil Tin Combo',
      category: 'Groceries & Staples',
      totalCredit: 6200,
      amountPaid: 4200,
      initialPaid: 2200,
      purchaseDate: getMonthOffsetDate(1, pastDay),
      dueDay: pastDay,
      token: 'stmt-kavitha-1008',
      payments: [
        { mode: 'GPay', amount: 2000, date: `${today}T09:45:00`, note: 'Morning GPay transfer' },
      ],
    },
  ];

  const insertCustomer = db.prepare(`
    INSERT INTO customers (
      user_id, customer_code, name, phone, email, product_purchased, category,
      total_credit, amount_paid, remaining_balance, initial_payment_status,
      purchase_date, monthly_due_day, statement_token, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertTx = db.prepare(`
    INSERT INTO transactions (
      user_id, customer_id, transaction_type, payment_mode, amount, balance_after, reference_note, transaction_date
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const c of seedCustomers) {
    const remaining = Math.max(0, c.totalCredit - c.amountPaid);
    const status =
      c.initialPaid >= c.totalCredit
        ? 'PAID_FULL'
        : c.initialPaid > 0
          ? 'PARTIAL'
          : 'CREDIT_ONLY';

    const res = insertCustomer.run(
      userId,
      c.code,
      c.name,
      c.phone,
      c.email,
      c.product,
      c.category,
      c.totalCredit,
      c.amountPaid,
      remaining,
      status,
      c.purchaseDate,
      c.dueDay,
      c.token,
      `${c.purchaseDate}T09:30:00`
    );
    const customerId = Number(res.lastInsertRowid);

    insertTx.run(
      userId,
      customerId,
      'CREDIT_ISSUED',
      'Store Credit',
      c.totalCredit,
      c.totalCredit,
      `Credit billed for ${c.product}`,
      `${c.purchaseDate}T09:30:00`
    );

    let runningBalance = c.totalCredit;
    if (c.initialPaid > 0) {
      runningBalance = Math.max(0, runningBalance - c.initialPaid);
      insertTx.run(
        userId,
        customerId,
        'PAYMENT_RECEIVED',
        'Cash in-hand',
        c.initialPaid,
        runningBalance,
        `Initial down payment for ${c.product}`,
        `${c.purchaseDate}T09:35:00`
      );
    }

    for (const p of c.payments) {
      runningBalance = Math.max(0, runningBalance - p.amount);
      insertTx.run(
        userId,
        customerId,
        'PAYMENT_RECEIVED',
        p.mode,
        p.amount,
        runningBalance,
        p.note,
        p.date
      );
    }
  }

  // Seed one historical sent reminder so the Sent Log also has real data
  const bala = db.prepare('SELECT id, user_id, remaining_balance, product_purchased, name FROM customers WHERE customer_code = ?').get('CUST-1007') as {
    id: number;
    user_id: number;
    remaining_balance: number;
    product_purchased: string;
    name: string;
  } | undefined;

  if (bala) {
    const prevDueDate = getMonthOffsetDate(1, pastDay);
    db.prepare(`
      INSERT OR IGNORE INTO reminders (
        user_id, customer_id, due_date, due_amount, status, channel, language, message_text, sent_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      bala.user_id,
      bala.id,
      prevDueDate,
      bala.remaining_balance,
      'SENT',
      'WhatsApp',
      'en',
      `Hello ${bala.name}, gentle monthly credit reminder from Sri Murugan Retail & Appliances. Your pending balance for ${bala.product_purchased} is Rs.${bala.remaining_balance.toLocaleString('en-IN')} (Due: ${prevDueDate}). Thank you!`,
      `${prevDueDate}T10:00:00`,
      `${prevDueDate}T08:00:00`
    );
  }
}

export function buildReminderMessage(
  name: string,
  product: string,
  amount: number,
  dueDate: string,
  shopName: string,
  language: 'en' | 'ta'
): string {
  const formattedAmt = `Rs.${Math.round(amount).toLocaleString('en-IN')}`;
  if (language === 'ta') {
    return `\u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD ${name}, ${shopName} \u0B95\u0B9F\u0BC8\u0BAF\u0BBF\u0BB2\u0BBF\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1 \u0BAE\u0BBE\u0BA4\u0BBE\u0BA8\u0BCD\u0BA4\u0BBF\u0BB0 \u0B95\u0B9F\u0BA9\u0BCD \u0BA8\u0BBF\u0BA9\u0BC8\u0BB5\u0BC2\u0B9F\u0BCD\u0B9F\u0BB2\u0BCD. ${product} \u0B95\u0BC1\u0BB1\u0BBF\u0BA4\u0BCD\u0BA4 \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8\u0BA4\u0BCD \u0BA4\u0BCA\u0B95\u0BC8 ${formattedAmt} (\u0B95\u0B9F\u0BC8\u0B9A\u0BBF \u0BA4\u0BC7\u0BA4\u0BBF: ${dueDate}). \u0BA8\u0BA9\u0BCD\u0BB1\u0BBF!`;
  }
  return `Hello ${name}, gentle monthly credit reminder from ${shopName}. Your pending balance for ${product} is ${formattedAmt} (Due Date: ${dueDate}). Please pay via GPay/UPI or Cash. Thank you!`;
}

export function syncMonthlyReminders(): { created: number } {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const todayDay = now.getDate();
  const todayStr = getTodayIsoDate();

  const shop = db.prepare('SELECT id, shop_name, preferred_language FROM users LIMIT 1').get() as {
    id: number;
    shop_name: string;
    preferred_language: string;
  } | undefined;
  if (!shop) return { created: 0 };

  const customers = db
    .prepare('SELECT * FROM customers WHERE remaining_balance > 0')
    .all() as Array<{
    id: number;
    user_id: number;
    name: string;
    product_purchased: string;
    remaining_balance: number;
    monthly_due_day: number;
  }>;

  const insertReminder = db.prepare(`
    INSERT OR IGNORE INTO reminders (
      user_id, customer_id, due_date, due_amount, status, channel, language, message_text, sent_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?)
  `);

  const updateAmount = db.prepare(`
    UPDATE reminders SET due_amount = ?, status = ? WHERE customer_id = ? AND due_date = ? AND status IN ('DUE_TODAY', 'UPCOMING')
  `);

  let created = 0;
  for (const c of customers) {
    const dueDay = Math.min(Math.max(1, c.monthly_due_day), 28);
    const dueDateStr = `${year}-${String(month).padStart(2, '0')}-${String(dueDay).padStart(2, '0')}`;
    const diffDays = dueDay - todayDay;

    // Queue reminders if due today, overdue within this month, or upcoming within 7 days
    if (diffDays <= 7) {
      const status = diffDays <= 0 ? 'DUE_TODAY' : 'UPCOMING';
      const lang = shop.preferred_language === 'ta' ? 'ta' : 'en';
      const msg = buildReminderMessage(
        c.name,
        c.product_purchased,
        c.remaining_balance,
        dueDateStr,
        shop.shop_name,
        lang
      );

      const res = insertReminder.run(
        c.user_id,
        c.id,
        dueDateStr,
        c.remaining_balance,
        status,
        'WhatsApp',
        lang,
        msg,
        `${todayStr}T08:00:00`
      );
      if (res.changes > 0) {
        created += 1;
      } else {
        updateAmount.run(c.remaining_balance, status, c.id, dueDateStr);
      }
    }
  }

  return { created };
}
