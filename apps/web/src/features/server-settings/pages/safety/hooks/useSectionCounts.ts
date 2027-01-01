import { GuildFeature } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GuildMFALevel } from 'discord-api-types/v10';
import { useEffect } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { hasRiskyPermissions } from '@/features/server-settings/lib/riskyPermissions';
import { loadRules, useRules } from '@/features/server-settings/pages/automod/lib/rules';
import { getRuleCategories } from '@/features/server-settings/pages/automod/lib/ruleTypes';
import { hasRaidAlerts } from '@/features/server-settings/pages/safety/lib/raidAlerts';

/** What's always on counts too. */
const ALWAYS_ON = { raids: 2, spam: 5 };

const count = (enabled: number, total: number) => {
  return intl.formatToPlainString(t.GUILD_SETTINGS_SAFETY_OVERVIEW_NUM_ENABLED, { enabled, total });
};

/** How much is on in each part of the safety page. */
export const useSectionCounts = () => {
  const guild = useOpenGuild();
  const { rules, isBroken } = useRules(guild.id);

  useEffect(() => void loadRules(guild.id), [guild.id]);

  const permissions = [
    guild.mfa_level === GuildMFALevel.Elevated,
    guild.features.includes(GuildFeature.PruneRequiresAdmin),
    !hasRiskyPermissions(guild.roles[guild.id]?.permissions ?? '0'),
  ];

  const types = getRuleCategories(guild).flatMap((category) => category.types);
  const shownRules = rules.filter((rule) => types.includes(rule.trigger_type));
  const missingTypes = types.filter((type) => !rules.some((rule) => rule.trigger_type === type));

  return {
    raids: count(ALWAYS_ON.raids + Number(hasRaidAlerts(guild)), ALWAYS_ON.raids + 1),
    spam: count(ALWAYS_ON.spam, ALWAYS_ON.spam),

    automod: isBroken
      ? intl.string(t.ERROR_OCCURRED_TRY_AGAIN)
      : count(shownRules.filter((rule) => rule.enabled).length, shownRules.length + missingTypes.length),

    permissions: count(permissions.filter(Boolean).length, permissions.length),
  };
};
