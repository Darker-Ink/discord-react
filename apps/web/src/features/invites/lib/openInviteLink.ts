import { getInviteState, type Guild, type Invite } from '@discord/core';
import { InviteTargetType } from 'discord-api-types/v10';
import { inviteModals } from '@/features/invites/modals';
import { client } from '@/shared/lib/client';
import { describeOwnMember, getChannel, getGuild } from '@/shared/lib/guildData';
import { goToInvite } from './goToInvite';
import { getInviteKey } from './inviteText';

/** Some invites give roles, so they can be worth it for members of the server too. */
const hasNewRoles = (guild: Guild, { roles = [] }: Invite) => {
  const ownRoles: string[] = describeOwnMember(guild).roles;

  return roles.some(({ id }) => !ownRoles.includes(id));
};

const isJoined = (invite: Invite) => {
  if (!invite.guild) {
    return getChannel(invite.channel?.id) !== undefined;
  }

  const guild = getGuild(invite.guild.id);

  return guild !== undefined && invite.target_type !== InviteTargetType.Stream && !hasNewRoles(guild, invite);
};

interface OpenInviteOptions {
  /** Asks Discord again when the invite is known already. */
  isFresh?: boolean;
}

/** Shows what an invite is for, or goes there when the user has joined already. */
export const openInviteLink = async (url: string, { isFresh = false }: OpenInviteOptions = {}) => {
  const key = getInviteKey(url);

  if (!key) {
    return;
  }

  const invite = await client.invites.load(key, { force: isFresh });

  if (!invite) {
    const state = getInviteState(client.stores.invites.getState().invites[key]);

    return inviteModals.invalidInvite.open({ isTemporary: state === 'failed' });
  }

  // Invites to be friends are only used from the chat.
  if (!invite.channel) {
    return;
  }

  return isJoined(invite) ? goToInvite(invite) : inviteModals.acceptInvite.open({ inviteKey: key, invite });
};
