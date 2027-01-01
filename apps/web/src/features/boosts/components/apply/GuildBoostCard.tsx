import { getLevelBoosts, getLevelForBoosts, type Guild } from '@discord/core';
import clsx from 'clsx';
import { ChevronDoubleIcon } from './ChevronDoubleIcon';
import { GuildIcon, Text } from 'discord-mana';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import styles from './GuildBoostCard.module.css';
import { LevelPill } from './LevelPill';

interface GuildBoostCardProps {
  guild: Guild;

  /** How many boosts come or go. */
  change: number;
}

/** A server and its level, and the one that it has after the boosts came or went. */
export const GuildBoostCard = ({ guild, change }: GuildBoostCardProps) => {
  const entitlements = useClientStore('powerups', (state) => state.entitlements[guild.id]?.value);
  const level = guild.premium_tier;
  const nextLevel = getLevelForBoosts(getLevelBoosts(guild, entitlements) + change);

  useEffect(() => void client.boosts.loadEntitlements(guild.id), [guild.id]);

  return (
    <div className={styles.card}>
      <GuildIcon className={styles.icon} guild={guild} size={GuildIcon.Sizes.LARGE} active />

      <div className={styles.details}>
        <Text className={styles.name} variant="body-md/semibold" color="text-strong">
          {guild.name}
        </Text>

        <div className={styles.levels}>
          <LevelPill level={level} />

          {nextLevel !== level && (
            <>
              <ChevronDoubleIcon className={clsx(styles.arrow, nextLevel > level ? styles.up : styles.down)} />
              <LevelPill level={nextLevel} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
