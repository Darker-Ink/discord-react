import { CodedLinkTypes, getCodedLinks } from 'discord-mana';
import { intl, t } from '@discord/i18n';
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
      return intl.string(t.INVITE_STREAM_HEADER);

    case 'activity':
      return intl.formatToPlainString(t.EMBEDDED_ACTIVITIES_INVITE_FRIENDS_TO_ACTIVITY_NAME, {
        applicationName: target.application.name,
      });

    case 'event':
      return intl.string(t.GUILD_EVENT_INVITE_MODAL_TITLE);

    default:
      return channel?.type === ChannelType.GuildStageVoice
        ? intl.string(t.STAGE_CHANNEL_INVITE_TO_STAGE_MODAL_HEADER)
        : intl.formatToPlainString(t.INSTANT_INVITE_MODAL_TITLE, { name: guild.name });
  }
};

const getLinkLabel = (channel?: ChannelSummary, target?: InviteTarget) => {
  switch (target?.type) {
    case 'stream':
      return intl.string(t.INVITE_STREAM_FOOTER_LINK_HEADER);

    case 'activity':
      return intl.string(t.EMBEDDED_ACTIVITIES_INVITE_ACTIVITY_FOOTER_LINK_HEADER);

    case 'event':
      return intl.string(t.GUILD_EVENT_INVITE_MODAL_FOOTER);

    default:
      return channel?.type === ChannelType.GuildStageVoice
        ? intl.string(t.STAGE_CHANNEL_INVITE_TO_STAGE_MODAL_FOOTER)
        : intl.string(t.INVITE_FOOTER_LINK_HEADER);
  }
};

const getShareText = (isOwner: boolean, target?: InviteTarget) => {
  switch (target?.type) {
    case 'stream':
      return intl.string(t.INVITE_SHARE_LINK_TO_STREAM);

    case 'activity':
      return intl.string(t.EMBEDDED_ACTIVITIES_SHARE_LINK_TO_ACTIVITY);

    default:
      return isOwner ? intl.string(t.INVITE_SHARE_LINK_OWN_SERVER) : intl.string(t.SHARE_INVITE_LINK_FOR_ACCESS);
  }
};

interface InviteTextOptions {
  guild: InvitingGuild;
  channel?: ChannelSummary;
  target?: InviteTarget;
  isOwner: boolean;
}

export const getInviteText = ({ guild, channel, target, isOwner }: InviteTextOptions) => ({
  title: isHub(guild) ? intl.string(t.HUB_INVITE_HEADER) : getTitle(guild, channel, target),

  /** Above the link, under the list of friends. */
  linkLabel: getLinkLabel(channel, target),

  /** Above the link when there are no friends to list. */
  shareText: getShareText(isOwner, target),
});

export const getInviteUrl = (code: string, target?: InviteTarget) => {
  return `https://discord.gg/${code}${target?.type === 'event' ? `?event=${target.eventId}` : ''}`;
};

/** What comes after the last slash of an invite link, with the event or channel it leads to. */
export const getInviteKey = (url: string) => {
  return getCodedLinks(url).find(({ type }) => type === CodedLinkTypes.INVITE)?.code;
};
