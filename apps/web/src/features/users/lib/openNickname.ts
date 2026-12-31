import { Permissions } from '@discord-react/core';
import { userModals } from '@/features/users/modals';
import { client } from '@/shared/lib/client';
import { canInGuild, getGuild, getPerson } from '@/shared/lib/guildData';

/** Changes what someone is called in a server. */
export const openNickname = (guildId: string, userId: string) => {
  const guild = getGuild(guildId);
  const user = getPerson(userId, guildId);

  if (!guild || !user) {
    return;
  }

  const isMe = client.stores.currentUser.getState().user?.id === userId;
  const needed = isMe ? [Permissions.ChangeNickname, Permissions.ManageNicknames] : [Permissions.ManageNicknames];

  void userModals.nickname.open({
    guildId,
    user,
    isMe,
    canChange: needed.some((permission) => canInGuild(guild, permission)),
  });
};
