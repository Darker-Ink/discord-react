import { ClientGuildFeature, hasGuildFeature, MemberFlags, type Guild, type Member } from '@discord/core';

/** Who joined before this was never held back. */
const BLOCKED_SINCE = Date.UTC(2023, 3, 26, 6);

type Flagged = Pick<Member, 'flags'> | undefined;

const hasFlag = (member: Flagged, flag: MemberFlags) => ((member?.flags ?? 0) & flag) !== 0;

export const hasCompletedOnboarding = (member: Flagged) => hasFlag(member, MemberFlags.CompletedOnboarding);

/** Whether the user left the questions of the server halfway. */
export const isHalfway = (guild: Guild | undefined, member: Flagged) => {
  return (
    guild !== undefined &&
    hasGuildFeature(guild, ClientGuildFeature.GuildOnboarding) &&
    hasFlag(member, MemberFlags.StartedOnboarding) &&
    !hasCompletedOnboarding(member)
  );
};

/** Whether the channels stay closed until the questions are answered. */
export const isBlocked = (guild: Guild | undefined, member: Member | undefined) => {
  return isHalfway(guild, member) && Date.parse(member?.joined_at ?? '') >= BLOCKED_SINCE;
};
