import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AccessibilityAnnouncer, showToast } from 'discord-mana';
import { unignoreUser } from '@/features/users';
import type { Restriction } from '@/features/settings/pages/messaging-permissions/hooks/useRestrictedPeople';
import { client } from '@/shared/lib/client';

const unblock = async (user: User) => {
  try {
    await client.relationships.remove(user.id);

    AccessibilityAnnouncer.announce(
      intl.formatToPlainString(t.UNBLOCKED_USER_SUCCESS_TOAST, { username: user.global_name ?? user.username }),
    );

    return true;
  } catch {
    AccessibilityAnnouncer.announce(intl.string(t.A11Y_ANNOUNCEMENT_GENERIC_FAIL));
    showToast({ text: intl.string(t.SELF_REMEDIATION_ERROR_GENERIC_TOAST), variant: 'critical' });

    return false;
  }
};

/** Unblocks or stops ignoring someone. Says whether it worked. */
export const allowAgain = (user: User, restriction: Restriction) => {
  return restriction === 'blocked' ? unblock(user) : unignoreUser(user);
};
