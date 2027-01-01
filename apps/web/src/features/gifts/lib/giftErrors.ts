import { APIError, ErrorCode, NitroType } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { client } from '@/shared/lib/client';

const TOO_MANY_REQUESTS = 429;

const TEXTS: Record<number, PlainMessage> = {
  [ErrorCode.GiftForSomeoneElse]: t.GIFT_CONFIRMATION_BODY_SELF_GIFT_NO_PAYMENT,
  [ErrorCode.GiftSubscriptionForSomeoneElse]: t.GIFT_CONFIRMATION_BODY_SELF_GIFT_NO_PAYMENT,
  [ErrorCode.GiftAlreadyClaimed]: t.GIFT_CONFIRMATION_BODY_CLAIMED,
  [ErrorCode.GiftAlreadyOwned]: t.GIFT_ERROR_OWNED,
  [ErrorCode.UnknownGift]: t.GIFT_CONFIRMATION_BODY_INVALID,
  [ErrorCode.GiftForManagedSubscription]: t.GIFT_CONFIRMATION_BODY_ERROR_SUBSCRIPTION_MANAGED,
  [ErrorCode.GiftWithOpenInvoice]: t.GIFT_CONFIRMATION_BODY_ERROR_INVOICE_OPEN,
  [ErrorCode.GiftRejected]: t.GIFT_CODE_SMITE_REJECT_HELP_TEXT,
  [ErrorCode.GiftWithUnusablePaymentSource]: t.GIFT_CODE_PAYMENT_SOURCE_INVALID,
};

/** Why a gift couldn't be accepted. */
export const getGiftErrorText = (error: unknown) => {
  if (!(error instanceof APIError)) {
    return intl.string(t.GIFT_CONFIRMATION_BODY_UNKNOWN_ERROR);
  }

  if (error.status === TOO_MANY_REQUESTS) {
    return intl.string(t.RATE_LIMITED_TRY_AGAIN);
  }

  if (error.code === ErrorCode.GiftForOtherSubscription) {
    const hasNitro = client.stores.currentUser.getState().user?.premium_type === NitroType.Nitro;

    return intl.formatToPlainString(t.GIFT_EMBED_BODY_SUBSCRIPTION_MISMATCH, {
      planName: intl.string(hasNitro ? t.PREMIUM_TIER_2 : t.PREMIUM_TIER_1),
    });
  }

  return intl.string(TEXTS[error.code] ?? t.GIFT_CONFIRMATION_BODY_UNKNOWN_ERROR);
};
