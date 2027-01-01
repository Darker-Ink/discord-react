import { LEVEL_SKUS, type Guild, type LevelPowerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Tooltip } from 'discord-mana';
import { UnlockButton, useEnablePowerup, useGuildBoosts } from '@/features/boosts';
import type { StickerLevel } from '@/features/server-settings/pages/stickers/lib/stickerLevels';

interface EnableLevelProps {
  guild: Guild;
  powerup: LevelPowerup;

  /** Why this can't be done now. */
  blockedReason: string | null;
}

/** For servers that have the boosts already, but use them for something else or not at all. */
const EnableLevel = ({ guild, powerup, blockedReason }: EnableLevelProps) => {
  const { enable, isPending } = useEnablePowerup(guild.id, powerup);

  return (
    <Button
      variant="active"
      text={intl.string(t.GUILD_STICKER_SETTINGS_ENABLE_LEVEL)}
      disabled={blockedReason !== null}
      loading={isPending}
      onClick={() => void enable()}
    />
  );
};

/** Gets the boost level of some locked sticker slots. */
export const LevelButton = ({ guild, level: { level, boosts } }: { guild: Guild; level: StickerLevel }) => {
  const skuId = LEVEL_SKUS[level - 1];
  const { catalog, counts, canManage } = useGuildBoosts(guild.id);
  const powerup = catalog.find((other) => other.skuId === skuId);

  if (counts.total < boosts || powerup?.type !== 'level') {
    return <UnlockButton guildId={guild.id} skuId={skuId} />;
  }

  const getBlockedReason = () => {
    if (!canManage) {
      return intl.string(t.GUILD_STICKER_SETTINGS_LEVEL_DISABLED);
    }

    return guild.premium_tier + 1 === level ? null : intl.string(t.GUILD_STICKER_SETTINGS_LEVEL_ACTIVATE_DISABLED);
  };

  const blockedReason = getBlockedReason();

  return (
    <Tooltip text={blockedReason} shouldShow={blockedReason !== null}>
      <div>
        <EnableLevel guild={guild} powerup={powerup} blockedReason={blockedReason} />
      </div>
    </Tooltip>
  );
};
