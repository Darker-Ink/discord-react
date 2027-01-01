import type { Powerup } from '@discord/core';
import clsx from 'clsx';
import { BoostGemIcon, Clickable, Text } from 'discord-mana';
import { useState } from 'react';
import { EnableButton } from '@/features/boosts/components/cards/EnableButton';
import { PowerupImage } from '@/features/boosts/components/cards/PowerupImage';
import { StatusText } from '@/features/boosts/components/cards/StatusText';
import { useErrorToast } from '@/features/boosts/hooks/useErrorToast';
import { usePowerup } from '@/features/boosts/hooks/usePowerup';
import { useEnablePowerup } from '@/features/boosts/hooks/useTogglePowerup';
import { getStatusLine } from '@/features/boosts/lib/powerupStatus';
import { getCostText } from '@/features/boosts/lib/powerupText';
import styles from './PackCard.module.css';

interface PackCardProps {
  guildId: string;
  powerup: Powerup;
}

/** A pack of badges. A click on it gets it for the server. */
export const PackCard = ({ guildId, powerup }: PackCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const { status, isOn, canManage, isBlocked } = usePowerup(guildId, powerup);
  const { enable, error } = useEnablePowerup(guildId, powerup, { keepsModals: true });
  const isDisabled = !canManage || isBlocked;
  const line = getStatusLine(status);

  useErrorToast(error);

  const content = (
    <>
      <div className={clsx(styles.picture, isOn && styles.on)}>
        <PowerupImage powerup={powerup} isPlaying={false} />
      </div>

      <div className={styles.footer}>
        <div className={styles.details}>
          <Text variant="body-sm/medium" color={(isOn || isHovered) && !isDisabled ? 'text-strong' : 'text-subtle'}>
            {powerup.type === 'perk' && powerup.description}
          </Text>

          {line ? (
            <StatusText {...line} />
          ) : (
            <div className={styles.cost}>
              <BoostGemIcon size="sm" color="var(--guild-boosting-pink-refresh)" />

              <Text variant="body-sm/medium" color="text-subtle">
                {getCostText(powerup.cost)}
              </Text>
            </div>
          )}
        </div>

        {isOn && !isDisabled && (
          <EnableButton guildId={guildId} powerup={powerup} isCompact iconSize="md" className={styles.toggle} />
        )}
      </div>
    </>
  );

  const hover = { onMouseEnter: () => setIsHovered(true), onMouseLeave: () => setIsHovered(false) };
  const className = clsx(styles.card, { [styles.active]: isOn, [styles.disabled]: isDisabled });

  return isOn ? (
    <div className={className} {...hover}>
      {content}
    </div>
  ) : (
    <Clickable
      className={className}
      aria-disabled={isDisabled}
      onClick={isDisabled ? undefined : () => void enable()}
      {...hover}
    >
      {content}
    </Clickable>
  );
};
