import type { PaymentSource, Receipt } from '@core/types';

/** How Discord sends a way to pay, without what nobody needs to see here. */
export interface RawPaymentSource {
  id: string;
  type: number;
  invalid?: boolean;
  default?: boolean;
  brand?: string;
  last_4?: string;
  expires_month?: number;
  expires_year?: number;
  email?: string;
  username?: string;
  bank?: string;
}

export type RawReceipt = Omit<Receipt, 'payments'> & {
  payments: (Omit<Receipt['payments'][number], 'payment_source'> & { payment_source?: RawPaymentSource | null })[];
};

/** Takes only what's shown. Addresses, tax numbers and the like aren't kept. */
export const toPaymentSource = (raw: RawPaymentSource): PaymentSource => ({
  id: raw.id,
  type: raw.type,
  invalid: raw.invalid ?? false,
  isDefault: raw.default ?? false,
  brand: raw.brand,
  last4: raw.last_4,
  expiresMonth: raw.expires_month,
  expiresYear: raw.expires_year,
  isBankAccount: raw.brand === 'link' && raw.last_4 === '0000',
  email: raw.email,
  username: raw.username,
  bank: raw.bank,
});

export const toReceipt = (raw: RawReceipt): Receipt => ({
  ...raw,

  payments: raw.payments.map((payment) => ({
    ...payment,
    currency: payment.currency ?? raw.currency,
    payment_source: payment.payment_source ? toPaymentSource(payment.payment_source) : null,
  })),
});
