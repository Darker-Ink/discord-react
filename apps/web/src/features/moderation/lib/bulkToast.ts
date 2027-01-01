import type { BulkResult } from '@discord-react/core';
import { showToast } from 'discord-mana';
import { pluralize } from '@/shared/lib/pluralize';

interface BulkTexts {
  /** Goes before "3 members". */
  success: string;

  failed: string;
}

/** Waits for a change to many members and tells how many of them it worked for. */
export const showBulkResult = async (memberCount: number, pending: Promise<BulkResult>, texts: BulkTexts) => {
  const result = await pending.catch(() => null);

  if (result === null) {
    showToast({ text: texts.failed, variant: 'critical' });

    return;
  }

  // The stand-in for requests answers with nothing.
  const failed = result?.failed.length ?? 0;
  const succeeded = memberCount - failed;

  if (succeeded === 0) {
    showToast({ text: texts.failed, variant: 'critical' });
  } else if (failed > 0) {
    showToast({ text: `${texts.success} ${pluralize(succeeded, 'member')}, ${failed} failed` });
  } else {
    showToast({ text: `${texts.success} ${pluralize(succeeded, 'member')}`, variant: 'success' });
  }
};
