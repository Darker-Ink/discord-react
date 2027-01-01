import type { Powerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, type ButtonProps } from 'discord-mana';
import { useEffect } from 'react';
import { useGuildBoosts } from '@/features/boosts/hooks/useGuildBoosts';
import { openPowerup } from '@/features/boosts/lib/openPowerup';
import { isBadgePack } from '@/features/boosts/lib/powerupKinds';
import { boostModals } from '@/features/boosts/modals';
import { client } from '@/shared/lib/client';

interface UnlockButtonProps extends Pick<ButtonProps, 'size' | 'variant' | 'fullWidth'> {
  guildId: string;

  /** From `PowerupSku`. */
  skuId: string;
}

/** Shows what the server can get for boosts to use something that's locked. */
export const UnlockButton = ({ guildId, skuId, size = 'sm', ...props }: UnlockButtonProps) => {
  const { catalog } = useGuildBoosts(guildId);
  const powerup = catalog.find((other) => other.skuId === skuId);

  useEffect(() => {
    void client.boosts.loadCatalog(guildId);
    void client.boosts.loadEntitlements(guildId);
  }, [guildId]);

  const open = (shown: Powerup) => {
    if (isBadgePack(shown)) {
      void boostModals.badgePacks.open({ guildId });
    } else {
      openPowerup(guildId, shown);
    }
  };

  return (
    <Button
      {...props}
      size={size}
      disabled={!powerup}
      text={intl.string(t.PREMIUM_GUILD_UNLOCK_WTH_BOOSTING_CTA)}
      onClick={() => powerup && open(powerup)}
    />
  );
};
