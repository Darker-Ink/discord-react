import { MemberFlags } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** Says for a name whether it's of a guest. */
export const useGuestNames = (guildId: string | undefined) => {
  const members = useClientStore('members', (state) => state.members[guildId ?? '']);

  return (userId: string, name: string) => {
    const isGuest = ((members?.[userId]?.flags ?? 0) & MemberFlags.IsGuest) !== 0;

    return isGuest ? `${name} ${intl.string(t.GUEST_NAME_SUFFIX)}` : name;
  };
};
