import { GuildVerificationLevel, UserFlags } from 'discord-api-types/v10';
import { ClientGuildFeature, MemberFlags, MINUTE } from '@core/constants';
import { getSnowflakeTime } from '@core/lib';
import type { Guild, Member, User } from '@core/types';
import { hasGuildFeature } from './features';

const MIN_ACCOUNT_AGE = 5 * MINUTE;
const MIN_MEMBER_AGE = 10 * MINUTE;

/** Who joined before and has a role may write without the rest, unless the server had its onboarding on. */
const ROLES_COUNT_BEFORE = Date.UTC(2022, 11, 2);

/** Why someone can't write or talk in a server yet. */
export interface VerificationGate {
  needsEmail: boolean;
  needsPhone: boolean;

  /** The account or membership is too new until then. Null when it isn't. */
  waitsUntil: number | null;

  /** Which of the two it is. */
  isNewAccount: boolean;

  isNewMember: boolean;

  /** A role that has to be given first. */
  missingRoleId: string | null;
}

const hasFlag = (flags: number | undefined, flag: number) => ((flags ?? 0) & flag) !== 0;

const isExcusedByRoles = (guild: Guild, member: Member | undefined) => {
  const hasRole = member?.roles.some((id) => guild.roles[id] && !guild.roles[id].managed) ?? false;
  const isOldMember = !member?.joined_at || Date.parse(member.joined_at) < ROLES_COUNT_BEFORE;
  const hadOnboarding = hasGuildFeature(guild, ClientGuildFeature.GuildOnboardingEverEnabled);

  return hasRole && !guild.verification_role_id && !(hadOnboarding && !isOldMember);
};

const getLevelGate = (guild: Guild, member: Member | undefined, user: User, now: number) => {
  const level = guild.verification_level;

  if (level === GuildVerificationLevel.None || user.phone || isExcusedByRoles(guild, member)) {
    return { needsEmail: false, needsPhone: false, accountReadyAt: 0, memberReadyAt: 0 };
  }

  const isStaff = hasFlag(user.flags, UserFlags.Staff);
  const accountReadyAt = getSnowflakeTime(user.id) + MIN_ACCOUNT_AGE;
  const memberReadyAt = Date.parse(guild.joined_at ?? '') + MIN_MEMBER_AGE;

  return {
    needsEmail: level >= GuildVerificationLevel.Low && (!user.email || (!isStaff && !user.verified)),
    needsPhone: level >= GuildVerificationLevel.VeryHigh && !isStaff,
    accountReadyAt: level >= GuildVerificationLevel.Medium && !isStaff && accountReadyAt > now ? accountReadyAt : 0,
    memberReadyAt: level >= GuildVerificationLevel.High && !isStaff && memberReadyAt > now ? memberReadyAt : 0,
  };
};

/** Null when nothing stands in the way. Ask again at `waitsUntil`, because no event says that the wait is over. */
export const getVerificationGate = (
  guild: Guild,
  member: Member | undefined,
  user: User,
  now = Date.now(),
): VerificationGate | null => {
  if (guild.owner_id === user.id || hasFlag(member?.flags, MemberFlags.BypassesVerification)) {
    return null;
  }

  const { needsEmail, needsPhone, accountReadyAt, memberReadyAt } = getLevelGate(guild, member, user, now);
  const roleId = guild.verification_role_id ?? null;
  const missingRoleId = member && roleId && !member.roles.includes(roleId) ? roleId : null;
  const waitsUntil = Math.max(accountReadyAt, memberReadyAt) || null;

  return needsEmail || needsPhone || waitsUntil || missingRoleId
    ? {
        needsEmail,
        needsPhone,
        waitsUntil,
        isNewAccount: accountReadyAt > 0,
        isNewMember: memberReadyAt > 0,
        missingRoleId,
      }
    : null;
};
