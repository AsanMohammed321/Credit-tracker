export function buildUpiPaymentUri(params: {
  upiId: string;
  shopName: string;
  amount: number;
  note?: string;
}): string {
  // Sanitize UPI VPA while preserving '@' for universal GPay/PhonePe/Paytm compatibility
  const pa = params.upiId.trim().replace(/[^a-zA-Z0-9._@-]/g, '');
  const pn = encodeURIComponent(params.shopName.trim() || 'Shop');
  const cleanAmt = Math.max(0, Math.round((Number(params.amount) || 0) * 100) / 100);
  const am = cleanAmt.toFixed(2).replace(/\.00$/, '');

  const queryParts = [
    `pa=${pa}`,
    `pn=${pn}`,
    ...(cleanAmt > 0 ? [`am=${am}`] : []),
    'cu=INR',
    ...(params.note ? [`tn=${encodeURIComponent(params.note.trim())}`] : []),
  ];

  return `upi://pay?${queryParts.join('&')}`;
}

export function buildCustomerStatementUrl(statementToken: string): string {
  return `${window.location.origin}/statement/${encodeURIComponent(statementToken)}`;
}
