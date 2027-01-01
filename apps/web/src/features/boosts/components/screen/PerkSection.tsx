import { PowerupSku, type PerkPowerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BadgePacksCard } from '@/features/boosts/components/cards/BadgePacksCard';
import { PerkCard } from '@/features/boosts/components/cards/PerkCard';
import { useGuildBoosts } from '@/features/boosts/hooks/useGuildBoosts';
import { isBadgePack } from '@/features/boosts/lib/powerupKinds';
import { PowerupSection } from './PowerupSection';

/** Perks that a server can get without a level. */
export const PerkSection = ({ guildId }: { guildId: string }) => {
  const { catalog } = useGuildBoosts(guildId);
  const perks = catalog.filter((powerup): powerup is PerkPowerup => powerup.type === 'perk');

  if (perks.length === 0) {
    return null;
  }

  // The badges go with the tag.
  const tagIndex = perks.findIndex(({ skuId }) => skuId === PowerupSku.ServerTag);
  const hasPacks = perks.some(isBadgePack);

  const renderPerks = (shown: PerkPowerup[]) => {
    return shown
      .filter((powerup) => !isBadgePack(powerup))
      .map((powerup) => <PerkCard key={powerup.skuId} guildId={guildId} powerup={powerup} />);
  };

  return (
    <PowerupSection
      title={intl.string(t.SKILL_TREES_OVERVIEW_PERKS_TITLE)}
      description={intl.string(t.SKILL_TREES_OVERVIEW_PERKS_DESCRIPTION_V2)}
    >
      {renderPerks(perks.slice(0, tagIndex + 1))}
      {hasPacks && <BadgePacksCard guildId={guildId} />}
      {renderPerks(perks.slice(tagIndex + 1))}
    </PowerupSection>
  );
};
