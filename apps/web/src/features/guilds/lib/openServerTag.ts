import type { Guild } from '@discord/core';
import { guildModals } from '@/features/guilds/modals';
import { editProfile } from '@/features/user-profile';
import { client } from '@/shared/lib/client';

/** Offers the tag of a server to show next to the own name. */
export const openServerTag = ({ id, name, icon, profile }: Guild) => {
  const own = client.stores.currentUser.getState().user?.primary_guild;

  void guildModals.adoptTag.open({
    guild: { id, name, icon },
    tag: { tag: profile?.tag ?? '', badge: profile?.badge ?? null },
    isAdopted: own?.identity_guild_id === id && own.identity_enabled === true,
    onEditProfile: editProfile,
  });
};
