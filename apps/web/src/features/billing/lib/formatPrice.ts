import { intl } from '@discord/i18n';

const NO_DECIMALS = new Set('BIF BYR CLF CLP DJF GNF ISK JPY KMF KRW PYG RWF UGX UYI VND VUV XAF XOF XPF'.split(' '));

const THREE_DECIMALS = new Set('BHD IQD JOD KWD LYD OMR TND'.split(' '));

const getDecimals = (currency: string) => {
  if (NO_DECIMALS.has(currency)) {
    return 0;
  }

  return THREE_DECIMALS.has(currency) ? 3 : 2;
};

/** Amounts come in the smallest unit of their currency, like cents. */
export const formatPrice = (amount: number, currency: string) => {
  const code = currency.toUpperCase();

  return (amount / 10 ** getDecimals(code)).toLocaleString(intl.currentLocale, { style: 'currency', currency: code });
};
