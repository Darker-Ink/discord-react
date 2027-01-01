import type { Powerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import type { MouseEvent } from 'react';
import { usePowerup } from '@/features/boosts/hooks/usePowerup';
import { configurePowerup } from '@/features/boosts/lib/configurePowerup';
import { openPowerup } from '@/features/boosts/lib/openPowerup';
import { isConfigurable } from '@/features/boosts/lib/powerupKinds';
import { EnableButton } from './EnableButton';

interface CardActionsProps {
  guildId: string;
  powerup: Powerup;
}

/** The button on a card: get it, set it up, or only look at it. */
export const CardActions = ({ guildId, powerup }: CardActionsProps) => {
  const { isOn, canManage } = usePowerup(guildId, powerup);

  const run = (action: () => void) => (event: MouseEvent) => {
    event.stopPropagation();
    action();
  };

  if (canManage && !isOn) {
    return <EnableButton guildId={guildId} powerup={powerup} isWide />;
  }

  if (canManage && isConfigurable(powerup)) {
    return (
      <Button
        fullWidth
        text={intl.string(t.SKILL_TREES_SKILL_CONFIGURE)}
        onClick={run(() => configurePowerup(guildId, powerup.skuId))}
      />
    );
  }

  const isLevel = powerup.type === 'level' || canManage;

  return (
    <Button
      fullWidth
      text={intl.string(isLevel ? t.USER_PROFILE_ENTRY_POINTS_VIEW_PERKS : t.USER_PROFILE_ENTRY_POINTS_VIEW_PERK)}
      onClick={run(() => openPowerup(guildId, powerup))}
    />
  );
};
