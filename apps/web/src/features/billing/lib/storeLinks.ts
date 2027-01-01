import { isBoughtFromApple, type Subscription } from '@discord/core';

const APPLE = {
  paymentSources: 'https://support.apple.com/HT201266',
  history: 'https://support.apple.com/HT201266',
  subscriptions: 'https://support.apple.com/HT202039',
};

const GOOGLE = {
  paymentSources: 'https://play.google.com/store/paymentmethods',
  history: 'https://play.google.com/store/account/orderhistory',
  subscriptions: 'https://play.google.com/store/account/subscriptions',
};

/** Where to manage what was bought in the app store of a phone. */
export const getStoreLinks = (subscription: Pick<Subscription, 'payment_gateway'>) => {
  return isBoughtFromApple(subscription) ? APPLE : GOOGLE;
};
