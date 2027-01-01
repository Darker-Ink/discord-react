import type { LoginIssue } from '@discord-react/core';
import { t, type PlainMessage } from '@discord-react/intl';

/** An account that can be had back, by logging in once more. */
export type RestorableIssue = Extract<LoginIssue, 'disabled' | 'scheduled-for-deletion'>;

export const RESTORABLE_TEXTS: Record<RestorableIssue, { title: PlainMessage; description: PlainMessage }> = {
  disabled: {
    title: t.ACCOUNT_DISABLED_TITLE,
    description: t.ACCOUNT_DISABLED_DESCRIPTION,
  },

  'scheduled-for-deletion': {
    title: t.ACCOUNT_SCHEDULED_FOR_DELETION_TITLE,
    description: t.ACCOUNT_SCHEDULED_FOR_DELETION_DESCRIPTION,
  },
};
