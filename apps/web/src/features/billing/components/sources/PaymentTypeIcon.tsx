import { PaymentSourceType, type PaymentSource } from '@discord/core';
import {
  BankIcon,
  isThemeLight,
  PaymentTypeGiftCardIcon,
  PaymentTypeIDealWeroIcon,
  PaymentTypePixLogoIcon,
  useThemeContext,
  type IconProps,
} from 'discord-mana';
import type { ComponentType } from 'react';
import styles from './PaymentTypeIcon.module.css';

const pictures = import.meta.glob<string>('@/features/billing/assets/payment-types/*.svg', {
  eager: true,
  import: 'default',
});

const byName = Object.fromEntries(
  Object.entries(pictures).map(([path, url]) => [path.split('/').at(-1)!.replace('.svg', ''), url]),
);

const PICTURES: Record<number, string> = {
  [PaymentSourceType.PayPal]: 'paypal',
  [PaymentSourceType.Sofort]: 'sofort',
  [PaymentSourceType.SepaDebit]: 'sofort',
  [PaymentSourceType.Giropay]: 'giropay',
  [PaymentSourceType.Przelewy24]: 'przelewy24',
  [PaymentSourceType.PaysafeCard]: 'paysafecard',
  [PaymentSourceType.GCash]: 'gcash',
  [PaymentSourceType.GrabPay]: 'grabpay',
  [PaymentSourceType.MoMo]: 'momo-wallet',
  [PaymentSourceType.Venmo]: 'venmo',
  [PaymentSourceType.KakaoPay]: 'kakaopay',
  [PaymentSourceType.GoPay]: 'gopay-wallet',
  [PaymentSourceType.Bancontact]: 'bancontact',
  [PaymentSourceType.Eps]: 'eps',
  [PaymentSourceType.CashApp]: 'cash-app',
  [PaymentSourceType.Apple]: 'apple',
};

const ICONS: Record<number, ComponentType<IconProps>> = {
  [PaymentSourceType.Wallet]: PaymentTypeGiftCardIcon,
  [PaymentSourceType.Pix]: PaymentTypePixLogoIcon,
  [PaymentSourceType.PixAutomatico]: PaymentTypePixLogoIcon,
  [PaymentSourceType.Ideal]: PaymentTypeIDealWeroIcon,
};

const getPicture = ({ type, brand = '' }: PaymentSource, isLight: boolean) => {
  const name = type === PaymentSourceType.Card ? brand.replace(/[^a-z0-9_]/gi, '').toLowerCase() : PICTURES[type];

  return (isLight && byName[`${name}-light`]) || (byName[name] ?? byName.card);
};

/** The logo of a card or of another way to pay. */
export const PaymentTypeIcon = ({ source }: { source: PaymentSource }) => {
  const { theme } = useThemeContext();

  if (source.isBankAccount) {
    return <BankIcon />;
  }

  const Icon = ICONS[source.type];

  return Icon ? (
    <Icon size="lg" />
  ) : (
    <img className={styles.icon} src={getPicture(source, isThemeLight(theme))} width={32} height={22} alt="" />
  );
};
