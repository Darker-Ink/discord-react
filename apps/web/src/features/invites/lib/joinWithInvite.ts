import { ActivityRestriction, ME, type Invite } from '@discord/core';
import { getPrivacy, savePrivacy } from '@/features/guilds/lib/serverPrivacy';
import { client } from '@/shared/lib/client';
import { openServer } from '@/shared/lib/openServer';
import { waitForState } from '@/shared/lib/waitForState';
import { goToInvite } from './goToInvite';

/** What can be chosen before joining a server. */
export interface JoinSettings {
  nickname: string;
  allowsDirectMessages: boolean;
  showsActivity: boolean;
}

// Where an invite was used, in Discord's words. They aren't shown.
// eslint-disable-next-line text/no-hardcoded-text
const MODAL_LOCATION = 'Desktop Invite Modal';

// eslint-disable-next-line text/no-hardcoded-text
const MESSAGE_LOCATION = 'Invite Button Embed';

/** From here on people don't see what the user is doing, when that's how the user wants it in large servers. */
const LARGE_SERVER_MEMBERS = 200;

export const getDefaultJoinSettings = (memberCount: number): JoinSettings => {
  const restriction = client.settings.get('defaultGuildsActivityRestricted');

  return {
    nickname: '',
    allowsDirectMessages: !client.settings.get('defaultGuildsRestrictedV2'),

    showsActivity:
      restriction !== ActivityRestriction.ACTIVITY_STATUS_ON &&
      (restriction !== ActivityRestriction.ACTIVITY_STATUS_ON_FOR_LARGE_GUILDS || memberCount <= LARGE_SERVER_MEMBERS),
  };
};

/** The member has to be there and have agreed to the rules before they can have a nickname. */
const setNickname = async (guildId: string, nickname: string) => {
  const { currentUser, members } = client.stores;
  const userId = currentUser.getState().user?.id ?? '';

  await waitForState(members, (state) => state.members[guildId]?.[userId]?.pending === false);
  await client.moderation.updateMember(guildId, ME, { nick: nickname });
};

/** The group comes over the gateway, like a server. */
const openGroup = async (invite: Invite) => {
  await waitForState(client.stores.channels, ({ channels }) => (invite.channel?.id ?? '') in channels);
  goToInvite(invite);
};

const join = async (key: string, location: string) => {
  const joined = await client.invites.accept(key, location);

  if (joined.guild) {
    void openServer(joined.guild.id, joined.target_channel_id ?? joined.channel?.id);
  } else if (joined.channel) {
    void openGroup(joined);
  }
};

/** Joins and goes there. `key` is what comes after the last slash of the link. */
export const joinWithInvite = async (key: string, { guild }: Invite, settings: JoinSettings) => {
  await join(key, MODAL_LOCATION);

  if (!guild) {
    return;
  }

  savePrivacy(guild.id, {
    ...getPrivacy(guild.id),
    directMessages: settings.allowsDirectMessages,
    shareActivity: settings.showsActivity,
  });

  if (settings.nickname) {
    void setNickname(guild.id, settings.nickname);
  }
};

/** The button under a message, which joins right away. */
export const joinFromMessage = ({ code }: { code: string }) => join(code, MESSAGE_LOCATION);
