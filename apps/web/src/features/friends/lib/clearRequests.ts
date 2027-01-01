import { intl, t } from '@discord-react/intl';
import { AccessibilityAnnouncer } from 'discord-mana';
import { defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';

const clear = async () => {
  try {
    await client.relationships.clearRequests();
  } catch {
    AccessibilityAnnouncer.announce(intl.string(t.A11Y_ANNOUNCEMENT_GENERIC_FAIL));
  }
};

/** Asks before all the friend requests are turned down. */
export const clearRequests = defineConfirm(({ count }: { count: number }) => ({
  title: intl.string(t.REDESIGN_CLEAR_INCOMING_REQUESTS_TITLE),
  subtitle: intl.formatToPlainString(t.REDESIGN_CLEAR_INCOMING_REQUESTS_BODY, { incomingRequestCount: count }),
  confirmText: intl.string(t.CONFIRM),
  onConfirm: clear,
}));
