import { GuildFeature, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GuildExplicitContentFilter, GuildVerificationLevel } from 'discord-api-types/v10';
import { getVerificationLevels } from '@/features/guilds/lib/verificationLevels';
import type { LevelColor } from '@/features/server-settings/pages/safety/components/LevelRow';
import type { Level } from '@/features/server-settings/pages/safety/components/LevelSelect';

const VERIFICATION_COLORS: Record<GuildVerificationLevel, LevelColor | undefined> = {
  [GuildVerificationLevel.None]: undefined,
  [GuildVerificationLevel.Low]: 'green',
  [GuildVerificationLevel.Medium]: 'yellow',
  [GuildVerificationLevel.High]: 'orange',
  [GuildVerificationLevel.VeryHigh]: 'red',
};

/** Communities can't have the low ones. */
const withoutLowLevels = <Value extends number>(
  guild: Guild,
  levels: Level<Value>[],
  isLow: (value: Value) => boolean,
) => {
  if (!guild.features.includes(GuildFeature.Community)) {
    return levels;
  }

  return levels.map((level) =>
    isLow(level.value)
      ? { ...level, desc: intl.string(t.TOOLTIP_COMMUNITY_FEATURE_DISABLED), isDisabled: true }
      : level,
  );
};

export const getVerificationOptions = (guild: Guild) => {
  const levels = getVerificationLevels().map((level) => ({ ...level, color: VERIFICATION_COLORS[level.value] }));

  return withoutLowLevels(guild, levels, (value) => value === GuildVerificationLevel.None);
};

export const getContentFilterOptions = (guild: Guild) => {
  const levels: Level<GuildExplicitContentFilter>[] = [
    {
      value: GuildExplicitContentFilter.AllMembers,
      name: intl.string(t.EXPLICIT_CONTENT_FILTER_HIGH_V2),
      desc: intl.string(t.EXPLICIT_CONTENT_FILTER_HIGH_DESCRIPTION_V3),
      color: 'red',
    },
    {
      value: GuildExplicitContentFilter.MembersWithoutRoles,
      name: intl.string(t.EXPLICIT_CONTENT_FILTER_MEDIUM_V2),
      desc: intl.string(t.EXPLICIT_CONTENT_FILTER_MEDIUM_DESCRIPTION_V3),
      color: 'yellow',
    },
    {
      value: GuildExplicitContentFilter.Disabled,
      name: intl.string(t.EXPLICIT_CONTENT_FILTER_DISABLED_V2),
      desc: intl.string(t.EXPLICIT_CONTENT_FILTER_DISABLED_DESCRIPTION_V3),
      color: 'accent',
    },
  ];

  return withoutLowLevels(guild, levels, (value) => value !== GuildExplicitContentFilter.AllMembers);
};
