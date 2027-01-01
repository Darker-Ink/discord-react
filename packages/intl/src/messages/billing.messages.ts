import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './billing' };

export default defineMessages({
  ACTION_NEEDED: 'Action Needed',
  APPLICATION_SUBSCRIPTION_FROM_DELETED_APPLICATION: 'Premium subscription from a deleted application',
  ATTACH_PAYMENT_SOURCE_PROMPT_OPTION: 'Attach a payment method to continue',
  BANK_ACCOUNT_ADDED_ON: 'Bank Account added on {date}',
  BILLING_ACCOUNT_CREDIT_DESCRIPTION_WITH_PROMOTION:
    'When you accept a gift while you have a running subscription, redeem a promotion, or accept a gift that differs from your current subscription, it will appear here as credit.',
  BILLING_ADDITIONAL_INFORMATION_TITLE: 'Additional Information',
  BILLING_ADD_PAYMENT_METHOD: 'Add Payment Method',
  BILLING_APPLICATION_CONSUMABLE_REFUND_TEXT_UNABLE:
    'In-game content cannot be refunded. If there is an issue with your purchase, [please contact our support.]({supportURL})',
  BILLING_APPLICATION_REFUND_POLICY_TEXT:
    'A refund can be requested if this purchase was made in the last {dateLimit, number} days. [Our friendly help desk will help you get your coins back.]({supportURL})',
  BILLING_APPLICATION_REFUND_POLICY_TEXT_UNABLE:
    "We're sorry, this purchase is not eligible for refunds. A refund can be requested if this purchase was made in the last {dateLimit, number} days.",
  BILLING_COLLECTIBLES_REFUND_TEXT_UNABLE: "We're sorry, this purchase is not eligible for refunds.",
  BILLING_CONNECT_YOUR_ACCOUNT: 'Connect Your Account',
  BILLING_DOWNLOAD_INVOICE: 'Download extended purchase receipt',
  BILLING_DOWNLOAD_INVOICE_UNAVAILABLE_APPLE:
    "Invoices aren't available for App Store purchases. You can find your receipt in your App Store purchase history.",
  BILLING_DOWNLOAD_INVOICE_UNAVAILABLE_GOOGLE:
    "Invoices aren't available for Google Play purchases. You can find your receipt in your Google Play order history.",
  BILLING_DOWNLOAD_INVOICE_VAT: 'Download Tax Invoice',
  BILLING_DOWNLOAD_REFUND_INVOICE: 'Download VAT Credit Note',
  BILLING_EXTERNAL_DESCRIPTION:
    '{paymentGatewayName} transactions will not be listed below. To view {paymentGatewayName} transaction history or to change your {paymentGatewayName} payment method, [visit your {paymentGatewayName} Billing settings]({billingHistoryLink}).',
  BILLING_EXTERNAL_HEADER: 'You subscribed through {paymentGatewayName}',
  BILLING_GIFT_CLAIMED_DESCRIPTION: 'This purchase was claimed by **{username}**',
  BILLING_GIFT_PURCHASE_TOOLTIP: 'This was a gift',
  BILLING_GIFT_REFUND_TEXT:
    'A refund can be requested if this purchase was made in the last {dateLimit, number} days and the gift has not been redeemed. [Our friendly help desk will help you get your coins back.]({supportURL})',
  BILLING_GIFT_REFUND_TEXT_UNABLE:
    "We're sorry, this purchase is not eligible for refunds. A refund can be requested if this purchase was made in the last {dateLimit, number} days and the gift has not been redeemed.",
  BILLING_GIFT_UNCLAIMED_DESCRIPTION:
    'This gift has not been claimed yet. You can resend this gift to anyone (including yourself) by generating a new link through the gift inventory page.',
  BILLING_GIFT_UNCLAIMED_UNFULFILLED_DESCRIPTION:
    'This gift was claimed by **{username}** but could not be fulfilled. This could be due to **{username}** already owning the item or the item being unavailable on their platform. A refund has been issued.',
  BILLING_MANAGED_BY_PAYMENT_GATEWAY: 'Your subscription is handled by {paymentGatewayName}',
  BILLING_MANAGE_BILLING: 'Change Payment Method',
  BILLING_MANAGE_SUBSCRIPTION: 'Manage Subscription',
  BILLING_NO_PAYMENT_METHOD: 'No payment method saved',
  BILLING_NO_PAYMENT_METHOD_DESCRIPTION: 'Checkout faster by saving a payment method',
  BILLING_PAYMENT_BREAKDOWN_NET: 'Net',
  BILLING_PAYMENT_BREAKDOWN_REFUNDED: 'Refunded',
  BILLING_PAYMENT_BREAKDOWN_TAXES: 'Taxes',
  BILLING_PAYMENT_BREAKDOWN_TOTAL: 'Total',
  BILLING_PAYMENT_HISTORY: 'Transaction History',
  BILLING_PAYMENT_HISTORY_EMPTY: "You haven't made any transactions yet.",
  BILLING_PAYMENT_ID: 'Payment ID',
  BILLING_PAYMENT_ID_COPIED: 'Copied!',
  BILLING_PAYMENT_ID_COPY: 'Copy',
  BILLING_PAYMENT_PREMIUM_DESCRIPTION:
    'These are your current subscriptions. They will be billed on the same billing cycle. You can update any subscription at any time.',
  BILLING_PAYMENT_PREMIUM_TERMS_LEGALESE_MONTHLY:
    'By purchasing a Discord subscription, you agree to our [Terms of Service]({termsUrl}), [Paid Services Terms]({paidURL}), and [Privacy Policy]({privacyUrl}). Nitro and Server Boost are auto-recurring subscriptions. You authorize Discord to immediately charge the payment method provided at {price} and to continue to do so automatically monthly until you cancel. Prices subject to change with notice to you. You may cancel anytime.',
  BILLING_PAYMENT_PREMIUM_TERMS_LEGALESE_MULTI_MONTH:
    'By purchasing a Discord subscription, you agree to our [Terms of Service]({termsUrl}), [Paid Services Terms]({paidURL}), and [Privacy Policy]({privacyUrl}). Nitro and Server Boost are auto-recurring subscriptions. You authorize Discord to immediately charge the payment method provided at {price} and to continue to do so automatically every {intervalCount} months until you cancel. Prices subject to change with notice to you. You may cancel anytime.',
  BILLING_PAYMENT_PREMIUM_TERMS_LEGALESE_YEARLY:
    'By purchasing a Discord subscription, you agree to our [Terms of Service]({termsUrl}), [Paid Services Terms]({paidURL}), and [Privacy Policy]({privacyUrl}). Nitro and Server Boost are auto-recurring subscriptions. You authorize Discord to immediately charge the payment method provided at {price} and to continue to do so automatically yearly until you cancel. Prices subject to change with notice to you. You may cancel anytime.',
  BILLING_PAYMENT_SOURCES: 'Payment Methods',
  BILLING_PAYMENT_TABLE_HEADER_AMOUNT: 'Amount',
  BILLING_PAYMENT_TABLE_HEADER_DATE: 'Date',
  BILLING_PAYMENT_TABLE_HEADER_DESCRIPTION: 'Description',
  BILLING_PAY_FOR_IT_WITH: 'Pay for it With',
  BILLING_PREMIUM_REFUND_TEXT:
    'A refund can be requested if this purchase was made in the last {dateLimit, number} days. [Our friendly help desk will help you get your coins back.]({supportURL})',
  BILLING_PREMIUM_REFUND_TEXT_UNABLE:
    "We're sorry, this purchase is not eligible for refunds. A refund can be requested if this purchase was made in the last {dateLimit, number} days.",
  BILLING_PRICE_PER_MONTH: '{price} / Month',
  BILLING_PRICE_PER_MULTI_MONTHS: '{price} every {intervalCount} months',
  BILLING_PRICE_PER_YEAR: '{price} / Year',
  BILLING_PURCHASE_DETAILS_HEADER: 'Purchase Details',
  BILLING_PURCHASE_UNCLAIMED_DESCRIPTION:
    'Connect your {applicationName} and Discord accounts to apply **{skuName}** to your in-game account.',
  BILLING_REFUND_DESCRIPTION: '{applicationName} was unable to fulfill this purchase. A refund has been issued.',
  BILLING_REFUND_HEADER: 'Issues with your purchase?',
  BILLING_REFUND_PURCHASE_DATE: '{daysSincePurchase, plural, =0 {Today} one {# day ago} other {# days ago}}',
  BILLING_REFUND_PURCHASE_DATE_SUBHEADER: 'Purchase Date',
  BILLING_REFUND_REPORT_A_PROBLEM: 'Report a problem',
  BILLING_SECURE_TOOLTIP: 'Your payment methods are encrypted and stored with a secure payment processing service.',
  BILLING_STEP_PAYMENT: 'Payment',
  BILLING_STORE_COUNTRY: 'Country/Region',
  BILLING_STORE_COUNTRY_LEARN_MORE: 'Learn More',
  BILLING_STORE_COUNTRY_MODAL_BODY:
    'Your Country/Region determines your pricing, available payment methods, and which gift cards you can redeem. You can change it once every 90 days.',
  BILLING_STORE_COUNTRY_SUBTITLE: 'Country/Region: {country}',
  BILLING_SUBSCRIPTION_CREDIT: 'Subscription Credit',
  BILLING_TAG_CANCELED: 'Canceled',
  BILLING_TAG_CLAIMED: 'Claimed',
  BILLING_TAG_FAILED: 'Failed',
  BILLING_TAG_PARTIALLY_REFUNDED: 'Partially Refunded',
  BILLING_TAG_PENDING: 'Pending',
  BILLING_TAG_REDEEMED: 'Redeemed',
  BILLING_TAG_REFUNDED: 'Refunded',
  BILLING_TAG_REVERSED: 'Reversed',
  BILLING_TAG_UNCLAIMED: 'Unclaimed',
  CANCEL_PAUSE: 'Cancel Pause',
  DUPLICATE_SUBSCRIPTIONS_BANNER:
    'You currently have multiple active Nitro subscriptions. For instructions on how cancel your duplicate subscriptions, please [click here]({helpCenterLink}).',
  GIFT_CARD_BALANCE: 'Gift Card Balance',
  GIFT_INVENTORY: 'Gift Inventory',
  GUILD_BOOSTING_DISABLED_HEADER: 'You cannot manage Server Boosts while your Nitro subscription is paused.',
  GUILD_PRODUCT_BILLING_CONTACT_SUPPORT: 'Contact Support',
  GUILD_PRODUCT_BILLING_DELISTED_PRODUCT: 'Delisted Product',
  GUILD_PRODUCT_BILLING_PRODUCT_UNAVAILABLE:
    'This product is no longer available for access and its benefits have been voided. Submit a request with any questions.',
  GUILD_PRODUCT_BILLING_SERVER_NAME: 'Server Name',
  INVALID_PAYMENT_METHOD_BANNER:
    'Your payment method failed, update your payment details to continue your Nitro subscription.',
  MISSING_PAYMENT_METHOD_BANNER:
    'Your Nitro sub is about to expire. Enter a valid payment method to keep your subscription.',
  MONTHLY_APPLICATION_SUBSCRIPTION_V2: 'Monthly Subscription ({tier})',
  MONTHLY_GUILD_SUBSCRIPTION: 'Monthly Subscription ({planName})',
  NETWORK_ERROR_CONNECTION: 'A network error has occurred. Please check your connection and try again.',
  PAGINATOR_CURRENT_PAGE: 'Page {currentPage, number}',
  PAST_DUE_CTA: 'Restore Subscription',
  PAYMENT_SOURCE_APPLE: 'Apple',
  PAYMENT_SOURCE_BANCONTACT: 'Bancontact',
  PAYMENT_SOURCE_CARD_ENDING: '{brand} ending in **{last_4}**',
  PAYMENT_SOURCE_CARD_ENDING_IN: 'Card ending in {last4}',
  PAYMENT_SOURCE_CARD_EXPIRES: 'Expires {month} {year}',
  PAYMENT_SOURCE_CASH_APP_PAY: 'Cash App Pay',
  PAYMENT_SOURCE_EPS_WITH_BANK: 'EPS with **{bank}**',
  PAYMENT_SOURCE_GCASH: 'GCash',
  PAYMENT_SOURCE_GIROPAY: 'Giropay',
  PAYMENT_SOURCE_GOPAY_WALLET: 'GoPay',
  PAYMENT_SOURCE_GRABPAY: 'GrabPay',
  PAYMENT_SOURCE_IDEAL: 'iDEAL',
  PAYMENT_SOURCE_IDEAL_WITH_BANK: 'iDEAL with **{bank}**',
  PAYMENT_SOURCE_INVALID: 'Invalid',
  PAYMENT_SOURCE_KAKAOPAY: 'KaKaoPay',
  PAYMENT_SOURCE_MOMO_WALLET: 'MoMo Wallet',
  PAYMENT_SOURCE_PAYPAL: 'PayPal',
  PAYMENT_SOURCE_PAYSAFE_CARD: 'Paysafecard',
  PAYMENT_SOURCE_PIX: 'Pix',
  PAYMENT_SOURCE_PIX_AUTOMATICO: 'Pix Automático',
  PAYMENT_SOURCE_PRZELEWY24: 'Przelewy24',
  PAYMENT_SOURCE_SOFORT: 'Sofort',
  PAYMENT_SOURCE_SUBSCRIPTION: 'Subscription',
  PAYMENT_SOURCE_UNKNOWN: 'Unknown',
  PAYMENT_SOURCE_VENMO: 'Venmo',
  PREMIUM_CANCEL_CONFIRM_BUTTON: 'Cancel Subscription',
  PREMIUM_CANCEL_OR_EXTEND_PAUSE_SUBSCRIPTION: 'Cancel or Pause Subscription',
  PREMIUM_GUILD_PERKS_MODAL_MANAGE_YOUR_SUBSCRIPTIONS: 'Manage Boosts',
  PREMIUM_GUILD_PLAN_3_MONTH: 'Server Boost 3 Month',
  PREMIUM_GUILD_PLAN_6_MONTH: 'Server Boost 6 Month',
  PREMIUM_GUILD_PLAN_MONTH: 'Server Boost Monthly',
  PREMIUM_GUILD_PLAN_SINGLE_MONTH: 'Single Month Server Boost(s)',
  PREMIUM_GUILD_PLAN_SINGLE_YEAR: 'Single Year Server Boost(s)',
  PREMIUM_GUILD_PLAN_YEAR: 'Server Boost Yearly',
  PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO:
    '**{quantity}x** {quantity, plural, one {Server Boost} other {Server Boosts}} - **{rate}**',
  PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_NO_PRICE:
    '**{quantity}x** {quantity, plural, one {Server Boost} other {Server Boosts}}',
  PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_PARTIAL_PENDING_CANCELATION:
    '**{activeQuantity}x** {activeQuantity, plural, one {Server Boost} other {Server Boosts}} - **{rate}** ({pendingQuantity, plural, one {# pending cancellation} other {# pending cancellations}})',
  PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_PARTIAL_PENDING_CANCELATION_NO_PRICE:
    '**{activeQuantity}x** {activeQuantity, plural, one {Server Boost} other {Server Boosts}} ({pendingQuantity, plural, one {# pending cancellation} other {# pending cancellations}})',
  PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_PARTIAL_PENDING_CANCELATION_TAX_EXCLUSIVE:
    '**{activeQuantity}x** {activeQuantity, plural, one {Server Boost} other {Server Boosts}} - **{rate}** + applicable taxes ({pendingQuantity, plural, one {# pending cancellation} other {# pending cancellations}})',
  PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_PENDING_CANCELATION:
    '**{quantity}x** {quantity, plural, one {Server Boost} other {Server Boosts}} - **{rate}** (Pending Cancellation)',
  PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_PENDING_CANCELATION_NO_PRICE:
    '**{quantity}x** {quantity, plural, one {Server Boost} other {Server Boosts}} (Pending Cancellation)',
  PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_PENDING_CANCELATION_TAX_EXCLUSIVE:
    '**{quantity}x** {quantity, plural, one {Server Boost} other {Server Boosts}} - **{rate}** + applicable taxes (Pending Cancellation)',
  PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_TAX_EXCLUSIVE:
    '**{quantity}x** {quantity, plural, one {Server Boost} other {Server Boosts}} - **{rate}** + applicable taxes',
  PREMIUM_PENDING_PLAN_CHANGE_NOTICE:
    'Your plan change is pending. **{planName}** will start on **{date, date, medium}**.',
  PREMIUM_PLAN_3_MONTH_TIER_2: 'Nitro 3 Month',
  PREMIUM_PLAN_6_MONTH_TIER_2: 'Nitro 6 Month',
  PREMIUM_PLAN_MONTH: 'Nitro Monthly',
  PREMIUM_PLAN_MONTH_TIER_0: 'Nitro Basic Monthly',
  PREMIUM_PLAN_MONTH_TIER_1: 'Nitro Classic Monthly',
  PREMIUM_PLAN_MONTH_TIER_2: 'Nitro Monthly',
  PREMIUM_PLAN_ONE_MONTH_TIER_0: '1 Month Nitro Basic',
  PREMIUM_PLAN_ONE_MONTH_TIER_1: '1 Month Nitro Classic',
  PREMIUM_PLAN_ONE_MONTH_TIER_2: '1 Month Nitro',
  PREMIUM_PLAN_ONE_YEAR_TIER_0: '1 Year Nitro Basic',
  PREMIUM_PLAN_ONE_YEAR_TIER_1: '1 Year Nitro Classic',
  PREMIUM_PLAN_ONE_YEAR_TIER_2: '1 Year Nitro',
  PREMIUM_PLAN_YEAR: 'Nitro Yearly',
  PREMIUM_PLAN_YEAR_TIER_0: 'Nitro Basic Yearly',
  PREMIUM_PLAN_YEAR_TIER_1: 'Nitro Classic Yearly',
  PREMIUM_PLAN_YEAR_TIER_2: 'Nitro Yearly',
  PREMIUM_SETTINGS_BILLING_INFO: 'Billing Information',
  PREMIUM_SETTINGS_CANCELLED_INFO: 'Your subscription will end on **{endDate, date, medium}**.',
  PREMIUM_SETTINGS_PAST_DUE_INFO:
    'Your **{price}** subscription is past due. Please update your payment info or your subscription will end on **{endDate, date, medium}**.',
  PREMIUM_SETTINGS_PAST_DUE_INFO_EXTERNAL:
    'Your subscription is past due. Please [update your payment info for {paymentGatewayName}]({paymentSourceLink}) or your subscription will end on **{endDate, date, medium}**.',
  PREMIUM_SETTINGS_PAUSED_INFO: 'Your subscription will resume pending payment.',
  PREMIUM_SETTINGS_PAUSE_ENDS_AT_INFO:
    'Your subscription is currently on pause and will automatically resume on **{resumeDate, date, medium}**.',
  PREMIUM_SETTINGS_PAUSE_PENDING_INFO:
    'Your subscription will pause on **{pauseDate, date, medium}** and automatically resume on **{resumeDate, date, medium}**.',
  PREMIUM_SETTINGS_RENEWAL_INFO:
    "Your subscriptions will automatically renew on **{renewalDate, date, medium}** and you'll be charged **{price}**.",
  PREMIUM_SETTINGS_RENEWAL_INFO_EXTERNAL:
    'Your subscriptions will automatically renew on **{renewalDate, date, medium}**. Please [visit your {paymentGatewayName} Subscription settings]({subscriptionManagementLink}) for more details.',
  PREMIUM_SUBSCRIPTION_CREDIT: '{planName} Credit',
  PREMIUM_SUBSCRIPTION_CREDIT_APPLIED_MISMATCHED_PLAN:
    'This credit will apply once you sign up for a {planName} subscription.',
  PREMIUM_SUBSCRIPTION_CREDIT_APPLIED_ON: 'Credit will be applied on {date, date, medium}.',
  PREMIUM_SUBSCRIPTION_CREDIT_COUNT_MONTHS: '{count, plural, one {# Month} other {# Months}}',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_NITRO_PAUSED:
    'You have paused your Nitro subscription until **{resumeDate, date, medium}**. Once your subscription resumes you will regain access to Nitro',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_NITRO_PAUSE_PENDING:
    'Your subscription will pause on **{pauseDate, date, medium}** for **{pauseDuration} days**. You can cancel the pause anytime to avoid interruption to your Nitro subscription',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_NITRO_PAUSE_PENDING_NO_DURATION:
    'Your subscription will pause on **{pauseDate, date, medium}**. You can cancel pause now to avoid interruption to your Nitro subscription',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_PAST_DUE_WITH_HC_LINK:
    'Your subscription is **past due** and will **end on {endDate}**. [Learn more](onClick).',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_0: 'You have custom emoji, bigger uploads, and more for **{price}**',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_0_NO_PRICE: 'You have custom emoji, bigger uploads, and more',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_0_PENDING_CANCELATION:
    'You have custom emoji, bigger uploads, and more for **{price}** (Pending Cancellation)',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_0_PENDING_CANCELATION_NO_PRICE:
    'You have custom emoji, bigger uploads, and more (Pending Cancellation)',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_0_PENDING_CANCELATION_TAX_EXCLUSIVE:
    'You have custom emoji, bigger uploads, and more for **{price}** + applicable taxes (Pending Cancellation)',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_0_TAX_EXCLUSIVE:
    'You have custom emoji, bigger uploads, and more for **{price}** + applicable taxes',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_1: 'You have chat perks and a Boost discount for **{price}**',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_1_NO_PRICE: 'You have chat perks and a Boost discount',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_1_PENDING_CANCELATION:
    'You have chat perks and a Boost discount for **{price}** (Pending Cancellation)',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_1_PENDING_CANCELATION_NO_PRICE:
    'You have chat perks and a Boost discount (Pending Cancellation)',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_1_PENDING_CANCELATION_TAX_EXCLUSIVE:
    'You have chat perks and a Boost discount for **{price}** + applicable taxes (Pending Cancellation)',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_1_TAX_EXCLUSIVE:
    'You have chat perks and a Boost discount for **{price}** + applicable taxes',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_2:
    'You have premium chat, **{num, number}x** Boosts, and a Boost discount for **{price}**',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_2_NO_PRICE:
    'You have premium chat, **{num, number}x** Boosts, and a Boost discount',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_2_PENDING_CANCELATION:
    'You have premium chat, **{num, number}x** Boosts, and a Boost discount for **{price}** (Pending Cancellation)',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_2_PENDING_CANCELATION_NO_PRICE:
    'You have premium chat, **{num, number}x** Boosts, and a Boost discount (Pending Cancellation)',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_2_PENDING_CANCELATION_TAX_EXCLUSIVE:
    'You have premium chat, **{num, number}x** Boosts, and a Boost discount for **{price}** + applicable taxes (Pending Cancellation)',
  PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_2_TAX_EXCLUSIVE:
    'You have premium chat, **{num, number}x** Boosts, and a Boost discount for **{price}** + applicable taxes',
  PREMIUM_SWITCH_PLANS: 'Switch Plans',
  PREMIUM_SWITCH_PLAN_DISABLED_IN_TRIAL: 'You cannot switch plans during your trial.',
  PREMIUM_SWITCH_PLAN_DISABLED_PENDING_MUTATION_PLAN:
    'You have to cancel your pending plan change before choosing another plan.',
  PREMIUM_SWITCH_PLAN_DISABLED_PENDING_MUTATION_PREMIUM_GUILD_SUBSCRIPTION:
    'You have a pending boost cancellation. You have to uncancel it before switching plans.',
  PREMIUM_TIER_0: 'Nitro Basic',
  PREMIUM_TIER_1: 'Nitro Classic',
  RESUBSCRIBE: 'Re-subscribe',
  RESUME: 'Resume Subscription',
  SUBSCRIPTIONS_TITLE: 'Subscriptions',
  USER_SETTINGS_NO_SUBSCRIPTIONS: 'You have no active subscriptions',
  USER_SETTINGS_NO_SUBSCRIPTION_CREDIT: 'You have no unused credits',
  USER_SETTINGS_SUBSCRIPTIONS_HEADER: 'Your Subscriptions',
  VIRTUAL_CURRENCY_ORBS: 'Orbs',
  YEARLY_GUILD_SUBSCRIPTION: 'Yearly Subscription ({planName})',
});
