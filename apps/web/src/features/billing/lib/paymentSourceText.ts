import { getSnowflakeTime, PaymentSourceType, type PaymentSource } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import type { ReactNode } from 'react';
import { getBankName } from './banks';

const NAMES: Record<number, PlainMessage> = {
  [PaymentSourceType.PayPal]: t.PAYMENT_SOURCE_PAYPAL,
  [PaymentSourceType.Sofort]: t.PAYMENT_SOURCE_SOFORT,
  [PaymentSourceType.SepaDebit]: t.PAYMENT_SOURCE_SOFORT,
  [PaymentSourceType.Giropay]: t.PAYMENT_SOURCE_GIROPAY,
  [PaymentSourceType.Przelewy24]: t.PAYMENT_SOURCE_PRZELEWY24,
  [PaymentSourceType.PaysafeCard]: t.PAYMENT_SOURCE_PAYSAFE_CARD,
  [PaymentSourceType.GCash]: t.PAYMENT_SOURCE_GCASH,
  [PaymentSourceType.GrabPay]: t.PAYMENT_SOURCE_GRABPAY,
  [PaymentSourceType.MoMo]: t.PAYMENT_SOURCE_MOMO_WALLET,
  [PaymentSourceType.Venmo]: t.PAYMENT_SOURCE_VENMO,
  [PaymentSourceType.KakaoPay]: t.PAYMENT_SOURCE_KAKAOPAY,
  [PaymentSourceType.GoPay]: t.PAYMENT_SOURCE_GOPAY_WALLET,
  [PaymentSourceType.Bancontact]: t.PAYMENT_SOURCE_BANCONTACT,
  [PaymentSourceType.Ideal]: t.PAYMENT_SOURCE_IDEAL,
  [PaymentSourceType.CashApp]: t.PAYMENT_SOURCE_CASH_APP_PAY,
  [PaymentSourceType.Apple]: t.PAYMENT_SOURCE_APPLE,
  [PaymentSourceType.Wallet]: t.GIFT_CARD_BALANCE,
  [PaymentSourceType.Pix]: t.PAYMENT_SOURCE_PIX,
  [PaymentSourceType.PixAutomatico]: t.PAYMENT_SOURCE_PIX_AUTOMATICO,
};

const capitalize = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

/** When a bank account was added, which is all there is to tell it by. */
export const getAddedDate = ({ id }: PaymentSource) =>
  new Date(getSnowflakeTime(id)).toLocaleDateString(intl.currentLocale);

/** "Visa ending in 4242" */
export const getPaymentSourceName = (source: PaymentSource): ReactNode => {
  const { type, brand = '', last4, isBankAccount, bank } = source;

  if (isBankAccount) {
    return intl.formatToPlainString(t.BANK_ACCOUNT_ADDED_ON, { date: getAddedDate(source) });
  }

  if (type === PaymentSourceType.Card) {
    return intl.format(t.PAYMENT_SOURCE_CARD_ENDING, { brand: capitalize(brand), last_4: last4 });
  }

  const bankName = (bank ? getBankName(bank) : undefined) ?? intl.string(t.PAYMENT_SOURCE_UNKNOWN);

  if (type === PaymentSourceType.Eps) {
    return intl.format(t.PAYMENT_SOURCE_EPS_WITH_BANK, { bank: bankName });
  }

  if (type === PaymentSourceType.Ideal && bank) {
    return intl.format(t.PAYMENT_SOURCE_IDEAL_WITH_BANK, { bank: bankName });
  }

  return intl.string(NAMES[type] ?? t.PAYMENT_SOURCE_UNKNOWN);
};

const EMAIL_TYPES = new Set<number>([
  PaymentSourceType.PayPal,
  PaymentSourceType.Sofort,
  PaymentSourceType.SepaDebit,
  PaymentSourceType.Przelewy24,
]);

const formatMonth = (year: number, month: number) => {
  return new Date(year, month - 1).toLocaleDateString(intl.currentLocale, { month: 'short' });
};

/** What's under the name: when a card expires, or whose account it is. */
export const getPaymentSourceDetail = (source: PaymentSource) => {
  const { type, isBankAccount, expiresMonth = 1, expiresYear = 0, email, username } = source;

  if (type === PaymentSourceType.Card) {
    return isBankAccount
      ? undefined
      : intl.formatToPlainString(t.PAYMENT_SOURCE_CARD_EXPIRES, {
          month: formatMonth(expiresYear, expiresMonth),
          year: expiresYear,
        });
  }

  if (type === PaymentSourceType.Venmo) {
    return `@${username}`;
  }

  return type === PaymentSourceType.CashApp ? username : EMAIL_TYPES.has(type) ? email : undefined;
};

/** What it's called in a list to pick from: what tells it from the user's others of the same kind. */
export const getPaymentSourceOptionName = (source: PaymentSource) => {
  const { type, last4, isBankAccount } = source;

  if (type === PaymentSourceType.Card && !isBankAccount) {
    return intl.formatToPlainString(t.PAYMENT_SOURCE_CARD_ENDING_IN, { last4 });
  }

  const isAccount = EMAIL_TYPES.has(type) || type === PaymentSourceType.Venmo || type === PaymentSourceType.CashApp;

  return (
    (isAccount ? getPaymentSourceDetail(source) : undefined) ?? intl.string(NAMES[type] ?? t.PAYMENT_SOURCE_UNKNOWN)
  );
};
