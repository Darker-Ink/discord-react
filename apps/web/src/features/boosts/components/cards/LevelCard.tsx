import type { LevelPowerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Text } from 'discord-mana';
import gemOne from '@/features/boosts/assets/boost-gem-1.svg';
import gemTwo from '@/features/boosts/assets/boost-gem-2.svg';
import gemThree from '@/features/boosts/assets/boost-gem-3.svg';
import { usePowerup } from '@/features/boosts/hooks/usePowerup';
import { getLevelCardPerks } from '@/features/boosts/lib/levelPerks';
import { openPowerup } from '@/features/boosts/lib/openPowerup';
import { getStatusLine } from '@/features/boosts/lib/powerupStatus';
import { CardActions } from './CardActions';
import styles from './LevelCard.module.css';
import { PowerupCard } from './PowerupCard';

const GEMS = [gemOne, gemTwo, gemThree];

interface LevelCardProps {
  guildId: string;
  powerup: LevelPowerup;

  /** From 0. */
  index: number;

  /** The line goes on to it. */
  next?: LevelPowerup;
}

const useNextIsOn = (guildId: string, powerup: LevelPowerup, next: LevelPowerup | undefined) => {
  const { isOn } = usePowerup(guildId, next ?? powerup);

  return next === undefined || isOn;
};

export const LevelCard = ({ guildId, powerup, index, next }: LevelCardProps) => {
  const { status, isOn } = usePowerup(guildId, powerup);
  const isNextOn = useNextIsOn(guildId, powerup, next);
  const isFree = status.type === 'free';
  const color = isOn ? 'text-default' : 'text-muted';

  return (
    <PowerupCard
      title={powerup.title}
      isOn={isOn}
      status={isFree ? null : getStatusLine(status)}
      cost={isFree ? undefined : powerup.cost}
      picture={
        <div className={styles.progress}>
          <div
            className={clsx(styles.line, {
              [styles.first]: index === 0,
              [styles.last]: !next,
              [styles.full]: isOn && isNextOn,
              [styles.half]: isOn && !isNextOn,
            })}
          />

          <div className={clsx(styles.gem, isOn && styles.reached)}>
            <img src={GEMS[index] ?? gemThree} alt="" width={24} height={24} draggable={false} />
          </div>
        </div>
      }
      actions={isFree ? undefined : <CardActions guildId={guildId} powerup={powerup} />}
      onClick={() => openPowerup(guildId, powerup)}
    >
      <div className={clsx(styles.perks, !isFree && styles.aboveCost)}>
        {getLevelCardPerks(index).map(({ Icon, text }) => (
          <div key={text} className={styles.perk}>
            <Icon size="sm" color={`var(--${color})`} />

            <Text variant="body-sm/normal" color={color}>
              {text}
            </Text>
          </div>
        ))}

        <Text variant="body-sm/normal" color={color}>
          {intl.string(t.SKILL_TREES_AND_MORE)}
        </Text>
      </div>
    </PowerupCard>
  );
};
