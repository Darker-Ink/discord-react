import { getPowerupLevelSku, type PerkPowerup } from '@discord/core';
import { Text } from 'discord-mana';
import { useState } from 'react';
import { useGuildBoosts } from '@/features/boosts/hooks/useGuildBoosts';
import { usePowerup } from '@/features/boosts/hooks/usePowerup';
import { openPowerup } from '@/features/boosts/lib/openPowerup';
import { isBeta } from '@/features/boosts/lib/powerupKinds';
import { getStatusLine } from '@/features/boosts/lib/powerupStatus';
import { CardActions } from './CardActions';
import styles from './PerkCard.module.css';
import { PowerupCard } from './PowerupCard';
import { PowerupImage } from './PowerupImage';

interface PerkCardProps {
  guildId: string;
  powerup: PerkPowerup;
}

export const PerkCard = ({ guildId, powerup }: PerkCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const { catalog } = useGuildBoosts(guildId);
  const { status, isOn } = usePowerup(guildId, powerup);
  const level = catalog.find(({ skuId }) => skuId === getPowerupLevelSku(powerup));

  return (
    <PowerupCard
      title={powerup.title}
      isOn={isOn}
      status={getStatusLine(status, level)}
      cost={status.type === 'level' ? undefined : powerup.cost}
      isBeta={isBeta(powerup)}
      picture={<PowerupImage className={styles.image} powerup={powerup} isPlaying={isHovered} />}
      actions={<CardActions guildId={guildId} powerup={powerup} />}
      onClick={() => openPowerup(guildId, powerup)}
      onHover={setIsHovered}
    >
      <Text className={styles.description} variant="body-sm/normal" color={isOn ? 'text-default' : 'text-muted'}>
        {powerup.description}
      </Text>
    </PowerupCard>
  );
};
