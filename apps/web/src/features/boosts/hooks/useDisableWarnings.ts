import { PowerupSku, type Powerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { isBadgePack } from '@/features/boosts/lib/powerupKinds';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild } from '@/shared/hooks/useEntities';
import { useGradientMemberCount } from './useGradientMemberCount';

interface Warning {
  text: string;

  /** Something is gone right away. */
  isCritical: boolean;
}

/** What happens when a server gives something back. */
export const useDisableWarnings = (guildId: string, powerup: Powerup): Warning[] => {
  const { skuId, title } = powerup;
  const memberCount = useClientStore('memberCounts', ({ guilds }) => guilds[guildId]?.total) ?? 0;
  const gradientCount = useGradientMemberCount(guildId, skuId);
  const hasLink = Boolean(useGuild(guildId)?.vanity_url_code);

  const removedFrom = (count: number) => {
    return intl.formatToPlainString(t.SKILL_TREES_SKILL_WARNING_DESCRIPTION_DEFAULT, {
      perk: title,
      memberCount: count,
    });
  };

  const getText = () => {
    if (skuId === PowerupSku.RoleStyles) {
      return gradientCount > 0
        ? removedFrom(gradientCount)
        : intl.formatToPlainString(t.SKILL_TREES_SKILL_WARNING_DESCRIPTION_ALL_MEMBERS, { perk: title });
    }

    if (skuId === PowerupSku.VanityUrl) {
      return intl.string(
        hasLink
          ? t.POWERUP_WARNING_DESCRIPTION_LEVEL_VANITY_DISABLED
          : t.POWERUP_WARNING_DESCRIPTION_LEVEL_VANITY_DISABLED_NOT_CONFIGURED,
      );
    }

    return isBadgePack(powerup)
      ? intl.string(t.POWERUP_WARNING_DESCRIPTION_BADGE_PACKS_DISABLED)
      : removedFrom(memberCount);
  };

  const warnings = [{ text: getText(), isCritical: skuId === PowerupSku.VanityUrl }];

  return hasLink && skuId === PowerupSku.Level3
    ? [...warnings, { text: intl.string(t.SKILL_TREES_SKILL_WARNING_DESCIRPTION_LEVEL_VANITY), isCritical: true }]
    : warnings;
};
