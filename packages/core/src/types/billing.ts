import type { LibraryEntry } from './library';

/** What's shown of a way to pay. The rest of Discord's answer, like the address, is left out when it's loaded. */
export interface PaymentSource {
  id: string;

  /** One of `PaymentSourceType`. */
  type: number;

  invalid: boolean;
  isDefault: boolean;

  /** Of a card. */
  brand?: string;

  last4?: string;
  expiresMonth?: number;
  expiresYear?: number;

  /** It's the bank account of a Stripe Link account, not a card. */
  isBankAccount?: boolean;

  email?: string;
  username?: string;
  bank?: string;
}

export interface SubscriptionItem {
  id: string;
  plan_id: string;
  quantity: number;
}

/** What the user pays for again and again. */
export interface Subscription {
  id: string;

  /** One of `SubscriptionType`. */
  type: number;

  /** One of `SubscriptionStatus`. */
  status: number;

  items: SubscriptionItem[];
  currency: string;
  created_at: string;
  current_period_start: string;
  current_period_end: string;
  payment_source_id?: string | null;

  /** One of `PaymentGateway`. Missing when it was bought on Discord itself. */
  payment_gateway?: number | null;

  trial_ends_at?: string | null;
  pause_ends_at?: string | null;
  pause_reason?: number | null;

  /** What changes with the next payment. */
  renewal_mutations?: { items: SubscriptionItem[] } | null;

  metadata?: {
    grace_period_expires_date?: string;
    apple_grace_period_expires_date?: string;
    google_grace_period_expires_date?: string;
    google_original_expires_date?: string;
  } | null;

  latest_invoice?: Partial<SubscriptionInvoice> | null;
}

/** What a payment of a subscription is made of. */
/** One length of time that something is sold for. */
export interface StorePlan {
  id: string;

  /** See `PlanInterval`. */
  interval: number;

  interval_count: number;

  price?: number;
  currency?: string;

  /** By what it's bought for. 0 is for an ordinary subscription. */
  prices?: Record<string, { country_prices: { prices: { amount: number; currency: string }[] } }>;
}

export interface SubscriptionInvoice {
  id: string;
  status?: number;

  /** In the smallest unit of the currency. */
  total: number;

  subtotal: number;
  tax: number;
  tax_inclusive?: boolean;
  currency: string;

  invoice_items: {
    id: string;
    subscription_plan_id: string;
    amount: number;
    quantity: number;
  }[];

  subscription_period_start: string;
  subscription_period_end: string;
}

/** The product of a receipt. */
export interface ReceiptSku {
  id: string;
  name: string;
  application?: LibraryEntry['application'] & { guild_id?: string };
}

export interface ReceiptPayment {
  id: string;
  amount: number;
  currency: string;

  /** One of `PaymentStatus`. */
  status?: number;

  payment_gateway?: number | null;
  payment_source: PaymentSource | null;

  /** One of `PaymentTag`. */
  tag?: number | null;
}

/** Something that the user paid for. */
export interface Receipt {
  id: string;
  created_at: string;
  description: string;

  /** In the smallest unit of the currency, like all amounts. */
  subtotal?: number | null;

  tax: number;
  total: number;
  net: number;
  amount_refunded: number;
  currency: string;

  /** One of `ReceiptStatus`. */
  status: number;

  /** One of `ReceiptIcon`. */
  icon: number;

  is_gift?: boolean;
  has_invoice_url?: boolean;
  has_refund_invoice_urls?: boolean;
  payments: ReceiptPayment[];
  sku?: ReceiptSku | null;

  subscription?: {
    /** One of `SubscriptionType`. */
    type: number;

    plans: { plan_id: string; quantity: number }[];
    plan_name?: string | null;

    /** One of `PlanInterval`. */
    interval?: number;
  } | null;

  /** Of a product that a server sells. */
  guild_product?: { guild_id?: string | null; listing_id: string; delisted?: boolean } | null;

  game_item?: {
    /** One of `GameItemStatus`. */
    status: number;

    gift_recipient?: { id: string; username: string; global_name?: string | null } | null;
  } | null;

  /** Whether the money can be asked back. */
  refund?: {
    /** One of `RefundPolicy`. */
    policy: number;

    eligible: boolean;
    window?: { days: number; days_since_purchase: number } | null;
  } | null;
}

export interface ReceiptPage {
  receipts: Receipt[];

  /** For the next page. */
  cursor: string | null;
}

/** Where the invoices of a payment are. */
export interface InvoiceLinks {
  invoiceLink: string;
  refundInvoiceLinks: string[];
}
