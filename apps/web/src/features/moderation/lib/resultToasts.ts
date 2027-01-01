import type { BulkResult } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { showToast } from 'discord-mana';
import { pluralize } from '@/shared/lib/pluralize';

interface BulkTexts {
  /** Goes before "3 members". */
  success: string;

  failed: string;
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
    showToast({ text: texts.failed, variant: 'critical' });
  } else if (failed > 0) {
    showToast({ text: `${texts.success} ${pluralize(succeeded, 'member')}, ${failed} failed` });
  } else {
    showToast({ text: `${texts.success} ${pluralize(succeeded, 'member')}`, variant: 'success' });
  }
};
