import { ActivityType, type Member } from '@discord/core';
import { CollectibleTypes, type APIUserProfile, type APIUserProfileMetadata } from 'discord-mana';
import { getVisibleMember, getVisibleUser, type VisibleUserParts } from '@/shared/lib/visibleUser';

export interface VisibleProfileParts extends VisibleUserParts {
  badges: boolean;
  colors: boolean;
  effects: boolean;
  frames: boolean;
  connections: boolean;
}

/** Of the user, or what they have of their own in a server. */
const getVisibleMetadata = <Metadata extends APIUserProfileMetadata>(
  metadata: Metadata,
  { effects, frames }: VisibleProfileParts,
): Metadata => ({
  ...metadata,

  collectibles: metadata.collectibles?.filter(({ type }) => {
    return (effects || type !== CollectibleTypes.PROFILE_EFFECT) && (frames || type !== CollectibleTypes.PROFILE_FRAME);
  }),
});

/** Without what's turned off in the settings. */
export const getVisibleProfile = (
  profile: APIUserProfile,
  knownMember: Member | undefined,
  parts: VisibleProfileParts,
): APIUserProfile => {
  const { user_profile: metadata, guild_member_profile: memberMetadata } = profile;
  // What's known changes as soon as the gateway says it, unlike the loaded profile.
  const member = { ...profile.guild_member, ...knownMember } as NonNullable<APIUserProfile['guild_member']>;

  return {
    ...profile,
    is_plain: !parts.colors,
    badges: parts.badges ? profile.badges : [],
    connected_accounts: parts.connections ? profile.connected_accounts : [],
    user: getVisibleUser(profile.user, parts),
    user_profile: metadata && getVisibleMetadata(metadata, parts),
    guild_member: profile.guild_member || knownMember ? getVisibleMember(member, parts) : undefined,

    guild_member_profile: memberMetadata && {
      ...getVisibleMetadata(memberMetadata, parts),
      badges: parts.badges ? memberMetadata.badges : [],
    },
  };
};

/** With only the custom status left. */
export const withoutActivities = <Presence extends { activities?: { type: number }[] }>(presence: Presence) => ({
  ...presence,
  activities: presence.activities?.filter(({ type }) => type === ActivityType.Custom),
});
