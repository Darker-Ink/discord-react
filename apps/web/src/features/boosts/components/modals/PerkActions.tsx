import type { Powerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { EnableButton } from '@/features/boosts/components/cards/EnableButton';
import { usePowerup } from '@/features/boosts/hooks/usePowerup';
import { configurePowerup } from '@/features/boosts/lib/configurePowerup';
import { isConfigurable } from '@/features/boosts/lib/powerupKinds';
import styles from './PerkActions.module.css';

interface PerkActionsProps {
  guildId: string;
  powerup: Powerup;
  onError: (error: string | undefined) => void;
}

/** Gets a perk, or sets it up and gives it back. */
export const PerkActions = ({ guildId, powerup, onError }: PerkActionsProps) => {
  const { isOn, status } = usePowerup(guildId, powerup);
  const canConfigure = isOn && isConfigurable(powerup);

  return (
    <div className={styles.actions}>
      {status.type !== 'free' && (
        <EnableButton
          guildId={guildId}
          powerup={powerup}
          isWide={!canConfigure}
          isCompact={canConfigure}
          onError={onError}
        />
      )}

      {canConfigure && (
        <div className={styles.configure}>
          <Button
            fullWidth
            text={intl.string(t.SKILL_TREES_SKILL_CONFIGURE)}
            onClick={() => configurePowerup(guildId, powerup.skuId)}
          />
        </div>
      )}
    </div>
  );
};
