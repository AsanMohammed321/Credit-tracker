import type { Language } from '../types';

export interface TranslationDictionary {
  brandName: string;
  navDashboard: string;
  navCustomers: string;
  navPayments: string;
  navTransactions: string;
  navReminders: string;
  navReports: string;
  navSettings: string;
  quickAddCustomer: string;
  quickRecordPayment: string;
  totalReceivedTitle: string;
  totalRemainingTitle: string;
  ofTotalBilled: string;
  activeAccounts: string;
  totalBilledLabel: string;
  todaysActivity: string;
  todaysActivitySubtitle: string;
  noActivityToday: string;
  customerName: string;
  customerId: string;
  phoneNumber: string;
  emailAddress: string;
  productPurchased: string;
  category: string;
  totalCredit: string;
  amountPaid: string;
  initialPaid: string;
  remainingBalance: string;
  purchaseDate: string;
  monthlyDueDay: string;
  paymentStatus: string;
  paymentMode: string;
  date: string;
  actions: string;
  paidFull: string;
  partialPaid: string;
  creditOnly: string;
  addCustomerTitle: string;
  addCustomerSubtitle: string;
  autoComputedBalance: string;
  saveCustomer: string;
  cancel: string;
  searchCustomersPlaceholder: string;
  noCustomersFound: string;
  totalPaymentsCollected: string;
  totalPendingCredit: string;
  shareStatementLink: string;
  viewStatement: string;
  recordManualPayment: string;
  lookupCustomerHint: string;
  enterCustomerIdOrSelect: string;
  paymentAmount: string;
  paymentNote: string;
  submitPayment: string;
  allTransactions: string;
  onlineOnly: string;
  cashInHandOnly: string;
  cashInHand: string;
  creditIssued: string;
  paymentReceived: string;
  storeCredit: string;
  searchTransactions: string;
  noTransactionsFound: string;
  remindersTitle: string;
  remindersSubtitle: string;
  syncDueReminders: string;
  dueTodayAlerts: string;
  upcomingDue: string;
  sentHistory: string;
  sendViaWhatsApp: string;
  logSmsSent: string;
  dismissReminder: string;
  dueDateLabel: string;
  dueAmountLabel: string;
  messagePreview: string;
  noRemindersInGroup: string;
  reportsTitle: string;
  reportsSubtitle: string;
  monthlyTrendsChart: string;
  creditGivenLabel: string;
  collectedLabel: string;
  profitLossLabel: string;
  mindMapTitle: string;
  mindMapSubtitle: string;
  collectedBreakdown: string;
  pendingBreakdown: string;
  dueTodayRisk: string;
  settingsTitle: string;
  settingsSubtitle: string;
  shopNameLabel: string;
  ownerNameLabel: string;
  upiIdLabel: string;
  preferredLanguageLabel: string;
  saveSettings: string;
  statementTitle: string;
  copyLink: string;
  linkCopied: string;
  shareWhatsApp: string;
  printPdf: string;
  downloadStatement: string;
  backToApp: string;
  englishLabel: string;
  tamilLabel: string;
  upiQrTitle: string;
  upiQrSubtitle: string;
  payViaUpiNow: string;
  copyUpiLink: string;
  upiLinkCopied: string;
  saveUpiDetails: string;
  upiDetailsSaved: string;
}

const en: TranslationDictionary = {
  brandName: 'Credit Tracker',
  navDashboard: 'Dashboard',
  navCustomers: 'Customers',
  navPayments: 'Payments',
  navTransactions: 'Transactions',
  navReminders: 'Reminders',
  navReports: 'Reports',
  navSettings: 'Settings',
  quickAddCustomer: 'Add Customer',
  quickRecordPayment: 'Manual Payment',
  totalReceivedTitle: 'Total Amount Received',
  totalRemainingTitle: 'Total Remaining Credit',
  ofTotalBilled: 'of total billed credit',
  activeAccounts: 'active credit accounts',
  totalBilledLabel: 'Total Credit Issued',
  todaysActivity: "Today's Activity",
  todaysActivitySubtitle: 'Customer purchases and payments recorded today',
  noActivityToday: 'No credit or payment activity logged today yet.',
  customerName: 'Customer Name',
  customerId: 'Customer ID',
  phoneNumber: 'Phone Number',
  emailAddress: 'Email Address',
  productPurchased: 'Product Purchased',
  category: 'Category',
  totalCredit: 'Total Credit Amount',
  amountPaid: 'Amount Paid',
  initialPaid: 'Initial Paid',
  remainingBalance: 'Remaining Balance',
  purchaseDate: 'Purchase Date',
  monthlyDueDay: 'Monthly Due Day',
  paymentStatus: 'Initial Status',
  paymentMode: 'Payment Mode',
  date: 'Date',
  actions: 'Actions',
  paidFull: 'Paid Full',
  partialPaid: 'Partial',
  creditOnly: 'Credit Only',
  addCustomerTitle: 'New Customer Credit Record',
  addCustomerSubtitle: 'Remaining balance is calculated automatically.',
  autoComputedBalance: 'Auto-Computed Remaining Balance',
  saveCustomer: 'Save Customer Record',
  cancel: 'Cancel',
  searchCustomersPlaceholder: 'Search by name, phone, ID, or product...',
  noCustomersFound: 'No matching customer records found.',
  totalPaymentsCollected: 'Total Payments Collected',
  totalPendingCredit: 'Total Pending Credit',
  shareStatementLink: 'Share Statement',
  viewStatement: 'Statement',
  recordManualPayment: 'Record Manual Payment',
  lookupCustomerHint: 'Enter Customer ID (e.g. CUST-1001 or 1) or choose from list',
  enterCustomerIdOrSelect: 'Select or enter Customer ID',
  paymentAmount: 'Payment Amount',
  paymentNote: 'Reference / Receipt Note',
  submitPayment: 'Confirm Payment',
  allTransactions: 'All',
  onlineOnly: 'Online (UPI / GPay)',
  cashInHandOnly: 'Cash in-hand',
  cashInHand: 'Cash in-hand',
  creditIssued: 'Credit Given',
  paymentReceived: 'Payment Received',
  storeCredit: 'Store Credit',
  searchTransactions: 'Search customer, note, or code...',
  noTransactionsFound: 'No transactions match this filter.',
  remindersTitle: 'Reminders & Messaging',
  remindersSubtitle: 'Monthly due date tracking and WhatsApp/SMS dispatch queue',
  syncDueReminders: 'Check Due Dates Now',
  dueTodayAlerts: 'Due Today & Overdue',
  upcomingDue: 'Upcoming This Week',
  sentHistory: 'Sent Message Log',
  sendViaWhatsApp: 'Send WhatsApp',
  logSmsSent: 'Send SMS',
  dismissReminder: 'Dismiss',
  dueDateLabel: 'Due Date',
  dueAmountLabel: 'Due Amount',
  messagePreview: 'Message Preview',
  noRemindersInGroup: 'No reminders in this queue.',
  reportsTitle: 'Reports & Analytics',
  reportsSubtitle: 'Monthly credit issued, payments collected, and cash-flow structure',
  monthlyTrendsChart: 'Monthly Credit, Collection & Net Margin Trends',
  creditGivenLabel: 'Credit Given',
  collectedLabel: 'Payments Collected',
  profitLossLabel: 'Net Cash Margin',
  mindMapTitle: 'Cash-Flow Mind Map',
  mindMapSubtitle: 'Visual breakdown of total credit into collected channels and pending categories',
  collectedBreakdown: 'Collected Payments',
  pendingBreakdown: 'Pending Balance',
  dueTodayRisk: 'Due Today / Priority',
  settingsTitle: 'Shop Settings & Language',
  settingsSubtitle: 'Configure retail store identity, UPI handle, and default language',
  shopNameLabel: 'Shop Name',
  ownerNameLabel: 'Owner Name',
  upiIdLabel: 'Shop UPI ID',
  preferredLanguageLabel: 'Interface & Reminder Language',
  saveSettings: 'Save Shop Settings',
  statementTitle: 'Customer Credit Statement',
  copyLink: 'Copy Share Link',
  linkCopied: 'Statement link copied',
  shareWhatsApp: 'Share via WhatsApp',
  printPdf: 'Print / Save PDF',
  downloadStatement: 'Download Summary',
  backToApp: 'Back to Credit Tracker',
  englishLabel: 'English',
  tamilLabel: 'Tamil',
  upiQrTitle: 'Instant UPI QR Payment',
  upiQrSubtitle: 'Scan with GPay, PhonePe, or Paytm to pay exact pending amount',
  payViaUpiNow: 'Pay Now via UPI App',
  copyUpiLink: 'Copy UPI Link',
  upiLinkCopied: 'UPI pay link copied',
  saveUpiDetails: 'Save UPI Details',
  upiDetailsSaved: 'UPI details saved',
};

const ta: TranslationDictionary = {
  brandName: '\u0B95\u0B9F\u0BA9\u0BCD \u0B95\u0BA3\u0B95\u0BCD\u0B95\u0BC1',
  navDashboard: '\u0BAE\u0BC1\u0B95\u0BAA\u0BCD\u0BAA\u0BC1',
  navCustomers: '\u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD\u0B95\u0BB3\u0BCD',
  navPayments: '\u0B95\u0B9F\u0BCD\u0B9F\u0BA3\u0B99\u0BCD\u0B95\u0BB3\u0BCD',
  navTransactions: '\u0BAA\u0BB0\u0BBF\u0BB5\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BA9\u0BC8\u0B95\u0BB3\u0BCD',
  navReminders: '\u0BA8\u0BBF\u0BA9\u0BC8\u0BB5\u0BC2\u0B9F\u0BCD\u0B9F\u0BB2\u0BCD\u0B95\u0BB3\u0BCD',
  navReports: '\u0B85\u0BB1\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0B95\u0BB3\u0BCD',
  navSettings: '\u0B85\u0BAE\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BCD',
  quickAddCustomer: '\u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD',
  quickRecordPayment: '\u0B95\u0B9F\u0BCD\u0B9F\u0BA3\u0BAE\u0BCD \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1',
  totalReceivedTitle: '\u0BAE\u0BCA\u0BA4\u0BCD\u0BA4\u0BAE\u0BCD \u0BAA\u0BC6\u0BB1\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0BA4\u0BCA\u0B95\u0BC8',
  totalRemainingTitle: '\u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8 \u0B95\u0B9F\u0BA9\u0BCD \u0BA4\u0BCA\u0B95\u0BC8',
  ofTotalBilled: '\u0BAE\u0BCA\u0BA4\u0BCD\u0BA4 \u0B95\u0B9F\u0BA9\u0BBF\u0BB2\u0BCD',
  activeAccounts: '\u0BA8\u0B9F\u0BAA\u0BCD\u0BAA\u0BC1 \u0B95\u0B9F\u0BA9\u0BCD \u0B95\u0BA3\u0B95\u0BCD\u0B95\u0BC1\u0B95\u0BB3\u0BCD',
  totalBilledLabel: '\u0BB5\u0BB4\u0B99\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0BAE\u0BCA\u0BA4\u0BCD\u0BA4 \u0B95\u0B9F\u0BA9\u0BCD',
  todaysActivity: '\u0B87\u0BA9\u0BCD\u0BB1\u0BC8\u0BAF \u0B9A\u0BC6\u0BAF\u0BB2\u0BCD\u0BAA\u0BBE\u0B9F\u0BC1',
  todaysActivitySubtitle: '\u0B87\u0BA9\u0BCD\u0BB1\u0BC1 \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1 \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0B95\u0B9F\u0BA9\u0BCD \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD \u0B95\u0B9F\u0BCD\u0B9F\u0BA3\u0B99\u0BCD\u0B95\u0BB3\u0BCD',
  noActivityToday: '\u0B87\u0BA9\u0BCD\u0BB1\u0BC1 \u0B8E\u0BA8\u0BCD\u0BA4 \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1\u0BAE\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8.',
  customerName: '\u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0BAA\u0BC6\u0BAF\u0BB0\u0BCD',
  customerId: '\u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0B8E\u0BA3\u0BCD',
  phoneNumber: '\u0BA4\u0BCA\u0BB2\u0BC8\u0BAA\u0BC7\u0B9A\u0BBF \u0B8E\u0BA3\u0BCD',
  emailAddress: '\u0BAE\u0BBF\u0BA9\u0BCD\u0BA9\u0B9E\u0BCD\u0B9A\u0BB2\u0BCD',
  productPurchased: '\u0BB5\u0BBE\u0B99\u0BCD\u0B95\u0BBF\u0BAF \u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD',
  category: '\u0BB5\u0B95\u0BC8',
  totalCredit: '\u0BAE\u0BCA\u0BA4\u0BCD\u0BA4 \u0B95\u0B9F\u0BA9\u0BCD \u0BA4\u0BCA\u0B95\u0BC8',
  amountPaid: '\u0B9A\u0BC6\u0BB2\u0BC1\u0BA4\u0BCD\u0BA4\u0BBF\u0BAF \u0BA4\u0BCA\u0B95\u0BC8',
  initialPaid: '\u0BAE\u0BC1\u0BA4\u0BB1\u0BCD \u0B95\u0B9F\u0BCD\u0B9F\u0BA3\u0BAE\u0BCD',
  remainingBalance: '\u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8 \u0BA4\u0BCA\u0B95\u0BC8',
  purchaseDate: '\u0BB5\u0BBE\u0B99\u0BCD\u0B95\u0BBF\u0BAF \u0BA4\u0BC7\u0BA4\u0BBF',
  monthlyDueDay: '\u0BAE\u0BBE\u0BA4 \u0BA4\u0BB5\u0BA3\u0BC8 \u0BA8\u0BBE\u0BB3\u0BCD',
  paymentStatus: '\u0BA8\u0BBF\u0BB2\u0BC8',
  paymentMode: '\u0B95\u0B9F\u0BCD\u0B9F\u0BA3 \u0BAE\u0BC1\u0BB1\u0BC8',
  date: '\u0BA4\u0BC7\u0BA4\u0BBF',
  actions: '\u0B9A\u0BC6\u0BAF\u0BB2\u0BCD\u0B95\u0BB3\u0BCD',
  paidFull: '\u0BAE\u0BC1\u0BB4\u0BC1 \u0B95\u0B9F\u0BCD\u0B9F\u0BA3\u0BAE\u0BCD',
  partialPaid: '\u0BAA\u0B95\u0BC1\u0BA4\u0BBF \u0B95\u0B9F\u0BCD\u0B9F\u0BA3\u0BAE\u0BCD',
  creditOnly: '\u0B95\u0B9F\u0BA9\u0BCD \u0BAE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD',
  addCustomerTitle: '\u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0B95\u0B9F\u0BA9\u0BCD \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1',
  addCustomerSubtitle: '\u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8 \u0BA4\u0BCA\u0B95\u0BC8 \u0BA4\u0BBE\u0BA9\u0BBE\u0B95\u0BB5\u0BC7 \u0B95\u0BA3\u0B95\u0BCD\u0B95\u0BBF\u0B9F\u0BAA\u0BCD\u0BAA\u0B9F\u0BC1\u0BAE\u0BCD.',
  autoComputedBalance: '\u0BA4\u0BBE\u0BA9\u0BBE\u0B95 \u0B95\u0BA3\u0B95\u0BCD\u0B95\u0BBF\u0B9F\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8',
  saveCustomer: '\u0BAA\u0BA4\u0BBF\u0BB5\u0BC1 \u0B9A\u0BC7\u0BAE\u0BBF',
  cancel: '\u0BB0\u0BA4\u0BCD\u0BA4\u0BC1',
  searchCustomersPlaceholder: '\u0BAA\u0BC6\u0BAF\u0BB0\u0BCD, \u0BA4\u0BCA\u0BB2\u0BC8\u0BAA\u0BC7\u0B9A\u0BBF \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 \u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD \u0BA4\u0BC7\u0B9F\u0BC1\u0B95...',
  noCustomersFound: '\u0BAA\u0BCA\u0BB0\u0BC1\u0BA4\u0BCD\u0BA4\u0BAE\u0BBE\u0BA9 \u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8.',
  totalPaymentsCollected: '\u0BAE\u0BCA\u0BA4\u0BCD\u0BA4\u0BAE\u0BCD \u0BB5\u0B9A\u0BC2\u0BB2\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0B95\u0B9F\u0BCD\u0B9F\u0BA3\u0BAE\u0BCD',
  totalPendingCredit: '\u0BAE\u0BCA\u0BA4\u0BCD\u0BA4 \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8 \u0B95\u0B9F\u0BA9\u0BCD',
  shareStatementLink: '\u0B85\u0BB1\u0BBF\u0B95\u0BCD\u0B95\u0BC8 \u0BAA\u0B95\u0BBF\u0BB0\u0BCD',
  viewStatement: '\u0B85\u0BB1\u0BBF\u0B95\u0BCD\u0B95\u0BC8',
  recordManualPayment: '\u0B95\u0B9F\u0BCD\u0B9F\u0BA3\u0BAE\u0BCD \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1 \u0B9A\u0BC6\u0BAF\u0BCD',
  lookupCustomerHint: '\u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD ID \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 \u0BAA\u0B9F\u0BCD\u0B9F\u0BBF\u0BAF\u0BB2\u0BBF\u0BB2\u0BCD \u0BA4\u0BC7\u0BB0\u0BCD\u0BB5\u0BC1 \u0B9A\u0BC6\u0BAF\u0BCD\u0B95',
  enterCustomerIdOrSelect: 'CUST-1001 \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 \u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0BA4\u0BC7\u0BB0\u0BCD\u0BB5\u0BC1',
  paymentAmount: '\u0B9A\u0BC6\u0BB2\u0BC1\u0BA4\u0BCD\u0BA4\u0BC1\u0BAE\u0BCD \u0BA4\u0BCA\u0B95\u0BC8',
  paymentNote: '\u0B95\u0BC1\u0BB1\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1 / \u0BB0\u0B9A\u0BC0\u0BA4\u0BC1',
  submitPayment: '\u0B95\u0B9F\u0BCD\u0B9F\u0BA3\u0BA4\u0BCD\u0BA4\u0BC8 \u0B89\u0BB1\u0BC1\u0BA4\u0BBF \u0B9A\u0BC6\u0BAF\u0BCD',
  allTransactions: '\u0B85\u0BA9\u0BC8\u0BA4\u0BCD\u0BA4\u0BC1\u0BAE\u0BCD',
  onlineOnly: '\u0B86\u0BA9\u0BCD\u0BB2\u0BC8\u0BA9\u0BCD (UPI / GPay)',
  cashInHandOnly: '\u0B95\u0BC8\u0BB0\u0BCA\u0B95\u0BCD\u0B95\u0BAE\u0BCD',
  cashInHand: '\u0B95\u0BC8\u0BB0\u0BCA\u0B95\u0BCD\u0B95\u0BAE\u0BCD',
  creditIssued: '\u0B95\u0B9F\u0BA9\u0BCD \u0BB5\u0BB4\u0B99\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1',
  paymentReceived: '\u0B95\u0B9F\u0BCD\u0B9F\u0BA3\u0BAE\u0BCD \u0BAA\u0BC6\u0BB1\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1',
  storeCredit: '\u0B95\u0B9F\u0BC8 \u0B95\u0B9F\u0BA9\u0BCD',
  searchTransactions: '\u0BAA\u0BC6\u0BAF\u0BB0\u0BCD \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 \u0B95\u0BC1\u0BB1\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1 \u0BA4\u0BC7\u0B9F\u0BC1\u0B95...',
  noTransactionsFound: '\u0BAA\u0BB0\u0BBF\u0BB5\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BA9\u0BC8\u0B95\u0BB3\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8.',
  remindersTitle: '\u0BA8\u0BBF\u0BA9\u0BC8\u0BB5\u0BC2\u0B9F\u0BCD\u0B9F\u0BB2\u0BCD\u0B95\u0BB3\u0BCD & \u0B9A\u0BC6\u0BAF\u0BCD\u0BA4\u0BBF\u0B95\u0BB3\u0BCD',
  remindersSubtitle: '\u0BAE\u0BBE\u0BA4\u0BBE\u0BA8\u0BCD\u0BA4\u0BBF\u0BB0 \u0BA4\u0BB5\u0BA3\u0BC8 \u0BA4\u0BC7\u0BA4\u0BBF \u0B95\u0BA3\u0BCD\u0B95\u0BBE\u0BA3\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1 \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD WhatsApp/SMS \u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1\u0BA4\u0BB2\u0BCD',
  syncDueReminders: '\u0BA4\u0BB5\u0BA3\u0BC8 \u0BA4\u0BC7\u0BA4\u0BBF \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD',
  dueTodayAlerts: '\u0B87\u0BA9\u0BCD\u0BB1\u0BC1 \u0BA4\u0BB5\u0BA3\u0BC8 & \u0BA4\u0BBE\u0BAE\u0BA4\u0BAE\u0BCD',
  upcomingDue: '\u0BB5\u0BB0\u0BC1\u0BAE\u0BCD \u0BA4\u0BB5\u0BA3\u0BC8\u0B95\u0BB3\u0BCD',
  sentHistory: '\u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0BAF \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1\u0B95\u0BB3\u0BCD',
  sendViaWhatsApp: 'WhatsApp \u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1',
  logSmsSent: 'SMS \u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1',
  dismissReminder: '\u0BA8\u0BC0\u0B95\u0BCD\u0B95\u0BC1',
  dueDateLabel: '\u0B95\u0B9F\u0BC8\u0B9A\u0BBF \u0BA4\u0BC7\u0BA4\u0BBF',
  dueAmountLabel: '\u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8 \u0BA4\u0BCA\u0B95\u0BC8',
  messagePreview: '\u0B9A\u0BC6\u0BAF\u0BCD\u0BA4\u0BBF \u0BAE\u0BC1\u0BA9\u0BCD\u0BA9\u0BCB\u0B9F\u0BCD\u0B9F\u0BAE\u0BCD',
  noRemindersInGroup: '\u0B87\u0BA8\u0BCD\u0BA4 \u0BAA\u0BBF\u0BB0\u0BBF\u0BB5\u0BBF\u0BB2\u0BCD \u0BA8\u0BBF\u0BA9\u0BC8\u0BB5\u0BC2\u0B9F\u0BCD\u0B9F\u0BB2\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8.',
  reportsTitle: '\u0B85\u0BB1\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0B95\u0BB3\u0BCD & \u0BAA\u0B95\u0BC1\u0BAA\u0BCD\u0BAA\u0BBE\u0BAF\u0BCD\u0BB5\u0BC1',
  reportsSubtitle: '\u0BAE\u0BBE\u0BA4\u0BBE\u0BA8\u0BCD\u0BA4\u0BBF\u0BB0 \u0B95\u0B9F\u0BA9\u0BCD, \u0BB5\u0B9A\u0BC2\u0BB2\u0BCD \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD \u0BAA\u0BA3 \u0B93\u0B9F\u0BCD\u0B9F \u0BB5\u0BB0\u0BC8\u0BAA\u0B9F\u0BAE\u0BCD',
  monthlyTrendsChart: '\u0BAE\u0BBE\u0BA4\u0BBE\u0BA8\u0BCD\u0BA4\u0BBF\u0BB0 \u0B95\u0B9F\u0BA9\u0BCD, \u0BB5\u0B9A\u0BC2\u0BB2\u0BCD & \u0BA8\u0BBF\u0B95\u0BB0 \u0BB2\u0BBE\u0BAA/\u0BA8\u0BB7\u0BCD\u0B9F \u0BAA\u0BCB\u0B95\u0BCD\u0B95\u0BC1',
  creditGivenLabel: '\u0BB5\u0BB4\u0B99\u0BCD\u0B95\u0BBF\u0BAF \u0B95\u0B9F\u0BA9\u0BCD',
  collectedLabel: '\u0BB5\u0B9A\u0BC2\u0BB2\u0BBF\u0BA4\u0BCD\u0BA4 \u0BA4\u0BCA\u0B95\u0BC8',
  profitLossLabel: '\u0BA8\u0BBF\u0B95\u0BB0 \u0BAA\u0BA3 \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1',
  mindMapTitle: '\u0BAA\u0BA3 \u0B93\u0B9F\u0BCD\u0B9F \u0BB5\u0BB0\u0BC8\u0BAA\u0B9F\u0BAE\u0BCD (Mind Map)',
  mindMapSubtitle: '\u0BAE\u0BCA\u0BA4\u0BCD\u0BA4 \u0B95\u0B9F\u0BA9\u0BCD \u0BB5\u0B9A\u0BC2\u0BB2\u0BCD \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8 \u0BAA\u0BBF\u0BB0\u0BBF\u0BB5\u0BC1\u0B95\u0BB3\u0BCD',
  collectedBreakdown: '\u0BB5\u0B9A\u0BC2\u0BB2\u0BBF\u0BA4\u0BCD\u0BA4 \u0B95\u0B9F\u0BCD\u0B9F\u0BA3\u0B99\u0BCD\u0B95\u0BB3\u0BCD',
  pendingBreakdown: '\u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8 \u0BA4\u0BCA\u0B95\u0BC8',
  dueTodayRisk: '\u0B87\u0BA9\u0BCD\u0BB1\u0BC1 \u0BA4\u0BB5\u0BA3\u0BC8',
  settingsTitle: '\u0B95\u0B9F\u0BC8 \u0B85\u0BAE\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BCD & \u0BAE\u0BCA\u0BB4\u0BBF',
  settingsSubtitle: '\u0B95\u0B9F\u0BC8 \u0BB5\u0BBF\u0BB5\u0BB0\u0B99\u0BCD\u0B95\u0BB3\u0BCD, UPI ID \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD \u0BAE\u0BCA\u0BB4\u0BBF \u0BA4\u0BC7\u0BB0\u0BCD\u0BB5\u0BC1',
  shopNameLabel: '\u0B95\u0B9F\u0BC8 \u0BAA\u0BC6\u0BAF\u0BB0\u0BCD',
  ownerNameLabel: '\u0B89\u0BB0\u0BBF\u0BAE\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0BAA\u0BC6\u0BAF\u0BB0\u0BCD',
  upiIdLabel: '\u0B95\u0B9F\u0BC8 UPI ID',
  preferredLanguageLabel: '\u0BAE\u0BCA\u0BB4\u0BBF \u0BA4\u0BC7\u0BB0\u0BCD\u0BB5\u0BC1',
  saveSettings: '\u0B85\u0BAE\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BC8 \u0B9A\u0BC7\u0BAE\u0BBF',
  statementTitle: '\u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0B95\u0B9F\u0BA9\u0BCD \u0B85\u0BB1\u0BBF\u0B95\u0BCD\u0B95\u0BC8',
  copyLink: '\u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1 \u0BA8\u0B95\u0BB2\u0BC6\u0B9F\u0BC1',
  linkCopied: '\u0B85\u0BB1\u0BBF\u0B95\u0BCD\u0B95\u0BC8 \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1 \u0BA8\u0B95\u0BB2\u0BC6\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1',
  shareWhatsApp: 'WhatsApp \u0BB5\u0BB4\u0BBF \u0BAA\u0B95\u0BBF\u0BB0\u0BCD',
  printPdf: '\u0B85\u0B9A\u0BCD\u0B9A\u0BBF\u0B9F\u0BC1 / PDF \u0B9A\u0BC7\u0BAE\u0BBF',
  downloadStatement: '\u0B9A\u0BC1\u0BB0\u0BC1\u0B95\u0BCD\u0B95\u0BAE\u0BCD \u0BAA\u0BA4\u0BBF\u0BB5\u0BBF\u0BB1\u0B95\u0BCD\u0B95\u0BC1',
  backToApp: '\u0BAE\u0BC1\u0B95\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0BA4\u0BBF\u0BB0\u0BC1\u0BAE\u0BCD\u0BAA\u0BC1',
  englishLabel: 'English',
  tamilLabel: '\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD',
  upiQrTitle: '\u0B89\u0B9F\u0BA9\u0B9F\u0BBF UPI QR \u0B95\u0B9F\u0BCD\u0B9F\u0BA3\u0BAE\u0BCD',
  upiQrSubtitle: 'GPay, PhonePe \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 Paytm \u0BAE\u0BC2\u0BB2\u0BAE\u0BCD \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8 \u0BA4\u0BCA\u0B95\u0BC8\u0BAF\u0BC8 \u0B9A\u0BC6\u0BB2\u0BC1\u0BA4\u0BCD\u0BA4 \u0BB8\u0BCD\u0B95\u0BC7\u0BA9\u0BCD \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BB5\u0BC1\u0BAE\u0BCD',
  payViaUpiNow: 'UPI \u0B86\u0BAA\u0BCD \u0BAE\u0BC2\u0BB2\u0BAE\u0BCD \u0B9A\u0BC6\u0BB2\u0BC1\u0BA4\u0BCD\u0BA4\u0BC1\u0B95',
  copyUpiLink: 'UPI \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1 \u0BA8\u0B95\u0BB2\u0BC6\u0B9F\u0BC1',
  upiLinkCopied: 'UPI \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1 \u0BA8\u0B95\u0BB2\u0BC6\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1',
  saveUpiDetails: 'UPI \u0BB5\u0BBF\u0BB5\u0BB0\u0BAE\u0BCD \u0B9A\u0BC7\u0BAE\u0BBF',
  upiDetailsSaved: 'UPI \u0BB5\u0BBF\u0BB5\u0BB0\u0BAE\u0BCD \u0B9A\u0BC7\u0BAE\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1',
};

export function getTranslations(lang: Language): TranslationDictionary {
  return lang === 'ta' ? ta : en;
}

export function formatCurrency(amount: number): string {
  const rounded = Math.round((Number(amount) || 0) * 100) / 100;
  return `Rs.${rounded.toLocaleString('en-IN')}`;
}

export function formatStatementWhatsAppText(
  shopName: string,
  customerName: string,
  product: string,
  totalPaid: number,
  remaining: number,
  shareUrl: string,
  upiPayUrl: string,
  lang: Language
): string {
  if (lang === 'ta') {
    const baseLines = [
      `\u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD ${customerName}, ${shopName} \u0B95\u0B9F\u0BA9\u0BCD \u0B85\u0BB1\u0BBF\u0B95\u0BCD\u0B95\u0BC8`,
      `\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD: ${product}`,
      `\u0B9A\u0BC6\u0BB2\u0BC1\u0BA4\u0BCD\u0BA4\u0BBF\u0BAF\u0BA4\u0BC1: ${formatCurrency(totalPaid)} | \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8: ${formatCurrency(remaining)}`,
      '',
      `\u0B85\u0BB1\u0BBF\u0B95\u0BCD\u0B95\u0BC8 & PDF \u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95:`,
      shareUrl,
    ];
    if (remaining > 0 && upiPayUrl) {
      baseLines.push('', `\u0B89\u0B9F\u0BA9\u0B9F\u0BBF\u0BAF\u0BBE\u0B95 UPI (GPay / PhonePe / Paytm) \u0BAE\u0BC2\u0BB2\u0BAE\u0BCD \u0B9A\u0BC6\u0BB2\u0BC1\u0BA4\u0BCD\u0BA4:`, upiPayUrl);
    }
    return baseLines.join('\n');
  }

  const lines = [
    `Hello ${customerName}, here is your ${shopName} credit statement & PDF summary:`,
    `Product: ${product}`,
    `Total Paid: ${formatCurrency(totalPaid)} | Remaining Balance: ${formatCurrency(remaining)}`,
    '',
    `View Statement & Download PDF:`,
    shareUrl,
  ];
  if (remaining > 0 && upiPayUrl) {
    lines.push('', `Pay Now via UPI (GPay / PhonePe / Paytm):`, upiPayUrl);
  }
  return lines.join('\n');
}
