import type { BulkResult } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { showToast } from 'discord-mana';

interface BulkTexts {
  success: typeof t.MEMBER_SAFETY_BULK_ROLE_SUCCESS_TOAST;

  /** For when it didn't work for some of them. */
  partial: typeof t.MEMBER_SAFETY_BULK_ROLE_PARTIAL_TOAST;

  failed: PlainMessage;
}

export const showFailure = () => {
  showToast({
    text: intl.string(t.APPLICATION_STORE_LISTING_PURCHASE_GENERIC_ERROR),
    variant: 'critical',
  });
};

/** Waits for a change to many members and tells how many of them it worked for. */
export const showBulkResult = async (pending: Promise<BulkResult>, texts: BulkTexts) => {
  const result = await pending.catch(() => null);

  // The stand-in for requests answers with nothing.
  if (result === undefined) {
    return;
  }

  const succeeded = result ? result.applied_user_ids.length + result.unchanged_user_ids.length : 0;
  const failed = result?.failed.length ?? 0;

  if (succeeded === 0) {
    showToast({ text: intl.string(texts.failed), variant: 'critical' });
  } else if (failed > 0) {
    showToast({ text: intl.formatToPlainString(texts.partial, { succeeded, failed }) });
  } else {
    showToast({ text: intl.formatToPlainString(texts.success, { count: succeeded }), variant: 'success' });
  }
};
