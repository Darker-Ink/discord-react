import { ChannelType, GuildFeature, type APIGuild } from 'discord-api-types/v10';
import type { ChannelSummary } from '@/shared/lib/channels';

/** What the invite opens, when that's more than the server. */
export type InviteTarget =
  | { type: 'stream'; userId: string }
  | { type: 'activity'; application: { id: string; name: string } }
  | { type: 'event'; eventId: string };

export type InvitingGuild = Pick<APIGuild, 'id' | 'name' | 'owner_id' | 'features'> & {
  /** Its custom link. */
  vanity_url_code?: string | null;
};

export const isHub = ({ features }: InvitingGuild) => features.includes(GuildFeature.Hub);

const getTitle = (guild: InvitingGuild, channel?: ChannelSummary, target?: InviteTarget) => {
  switch (target?.type) {
    case 'stream':
      return 'Invite to Stream';

    case 'activity':
      return `Invite friends to ${target.application.name}`;

    case 'event':
      return 'Invite friends to event';

    default:
      return channel?.type === ChannelType.GuildStageVoice
        ? 'Invite friends to Stage'
        : `Invite friends to ${guild.name}`;
  }
};

const getLinkLabel = (channel?: ChannelSummary, target?: InviteTarget) => {
  switch (target?.type) {
    case 'stream':
      return 'Or, send a stream invite link to a friend';

    case 'activity':
      return 'Send an activity invite link to a friend';

    case 'event':
      return 'Or, send an event invite link to a friend';

    default:
      return channel?.type === ChannelType.GuildStageVoice
        ? 'Or, send a Stage invite link to a friend'
        : 'Or, send a server invite link to a friend';
  }
};

const getShareText = (isOwner: boolean, target?: InviteTarget) => {
  switch (target?.type) {
    case 'stream':
      return 'Share this link with others to grant access to this server and watch the stream';

    case 'activity':
      return 'Share this link with others to grant access to this server and join the activity';

    default:
      return isOwner
        ? 'Share this link with others to grant access to your server!'
        : 'Share this link with others to grant access to this server';
  }
};

interface InviteTextOptions {
  guild: InvitingGuild;
  channel?: ChannelSummary;
  target?: InviteTarget;
  isOwner: boolean;
}

export const getInviteText = ({ guild, channel, target, isOwner }: InviteTextOptions) => ({
  title: isHub(guild) ? 'Invite friends to the Student Hub for your school' : getTitle(guild, channel, target),

  /** Above the link, under the list of friends. */
  linkLabel: getLinkLabel(channel, target),

  /** Above the link when there are no friends to list. */
  shareText: getShareText(isOwner, target),
});

export const getInviteUrl = (code: string, target?: InviteTarget) => {
  return `https://discord.gg/${code}${target?.type === 'event' ? `?event=${target.eventId}` : ''}`;
};
