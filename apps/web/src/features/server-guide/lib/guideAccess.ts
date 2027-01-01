import {
  ChannelFlags,
  ClientGuildFeature,
  DAY,
  GuildFeature,
  hasChannelFlag,
  hasGuildFeature,
  MemberFlags,
  type Channel,
  type Guild,
  type Member,
} from '@discord/core';

/** The guide is only for new members after this, unless it has resources. */
const NEW_MEMBER_TIME = 7 * DAY;

const FEATURES = [GuildFeature.Community, ClientGuildFeature.GuildOnboarding, ClientGuildFeature.GuildServerGuide];

type Flagged = Pick<Member, 'flags'> | undefined;

const hasFlag = (member: Flagged, flag: MemberFlags) => ((member?.flags ?? 0) & flag) !== 0;

export const hasServerGuide = (guild: Guild | undefined): guild is Guild => {
  return guild !== undefined && FEATURES.every((feature) => hasGuildFeature(guild, feature));
};

export const hasStartedTasks = (member: Flagged) => hasFlag(member, MemberFlags.StartedHomeActions);
export const hasFinishedTasks = (member: Flagged) => hasFlag(member, MemberFlags.CompletedHomeActions);

/** Whether the user just joined and didn't do everything that new members are asked to do. */
export const isNewMember = (member: Member | undefined) => {
  if (!member?.joined_at || hasFinishedTasks(member)) {
    return false;
  }

  return Date.now() - Date.parse(member.joined_at) < NEW_MEMBER_TIME;
};

/** It's a page of the server guide. */
export const isResource = (channel: Channel) => hasChannelFlag(channel, ChannelFlags.IsGuildResourceChannel);
