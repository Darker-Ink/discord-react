import { BadgeId } from '@core/constants';

/** Profiles have a name for each badge, and for each of its levels. `BadgeId` has one number for all of them. */
const PATTERNS: [pattern: RegExp, id: BadgeId][] = [
  [/^staff(_|$)/, BadgeId.Staff],
  [/^premium(_tenure_\d+_month_v2)?$/, BadgeId.Nitro],
  [/^partner$/, BadgeId.Partner],
  [/^certified_moderator$/, BadgeId.CertifiedModerator],
  [/^hypesquad$/, BadgeId.HypeSquad],
  [/^hypesquad_house_1$/, BadgeId.HypeSquadBravery],
  [/^hypesquad_house_2$/, BadgeId.HypeSquadBrilliance],
  [/^hypesquad_house_3$/, BadgeId.HypeSquadBalance],
  [/^bug_hunter_level_1$/, BadgeId.BugHunter],
  [/^bug_hunter_level_2$/, BadgeId.BugHunterGold],
  [/^verified_developer$/, BadgeId.VerifiedDeveloper],
  [/^early_supporter$/, BadgeId.EarlySupporter],
  [/^guild_booster(_lvl\d+)?$/, BadgeId.ServerBooster],
  [/^legacy_username$/, BadgeId.LegacyUsername],
  [/^quest_completed$/, BadgeId.QuestCompleted],
  [/^april_fools_2026$/, BadgeId.AprilFools2026],
  [/^orb_profile(_badge)?$/, BadgeId.Orbs],
  [/^gifting$/, BadgeId.Gifting],
  [/^account_age$/, BadgeId.AccountAge],
  [/^streaming$/, BadgeId.Streaming],
  [/^game_time$/, BadgeId.GameTime],
  [/^game_variety$/, BadgeId.GameVariety],
  [/^orb_void$/, BadgeId.OrbVoid],
];

/** What a badge of a profile is in the list of badges. Undefined for ones that aren't in it, like an app's. */
export const getBadgeId = (profileBadgeId: string): BadgeId | undefined => {
  return PATTERNS.find(([pattern]) => pattern.test(profileBadgeId.toLowerCase()))?.[1];
};

/** It always shows and is always the first one. */
export const isFixedBadge = (badgeId: BadgeId) => badgeId === BadgeId.Staff;
