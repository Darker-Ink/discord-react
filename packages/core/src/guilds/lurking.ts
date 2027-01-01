import { MemberFlags } from '@core/constants';
import type { Guild, Member } from '@core/types';

/** Someone who got in with an invite to a voice channel, and only for as long as they're in it. */
export const isGuest = (member: Member | undefined) => ((member?.flags ?? 0) & MemberFlags.IsGuest) !== 0;

/** Whether the user only looks around in a public server, without having joined it. `member` is theirs. */
export const isLurking = (guild: Guild | undefined, member: Member | undefined) => {
  return guild !== undefined && guild.joined_at === null && !isGuest(member);
};
