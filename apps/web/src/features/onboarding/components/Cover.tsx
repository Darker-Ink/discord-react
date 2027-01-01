import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import { useEffect, useEffectEvent } from 'react';
import { getImageURL } from '@/shared/lib/cdn';
import styles from './Cover.module.css';

interface CoverProps {
  guild: Guild;
  onDone: () => void;
}

/** How long it shows. */
const DURATION = 3000;

/** The first page, which goes on by itself. */
export const Cover = ({ guild, onDone }: CoverProps) => {
  const finish = useEffectEvent(onDone);

  useEffect(() => {
    const timer = setTimeout(() => finish(), DURATION);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={styles.cover}>
      {guild.icon && (
        <img className={styles.icon} src={getImageURL(`icons/${guild.id}`, guild.icon, { size: 160 })} alt="" />
      )}

      <div className={styles.text}>
        <Text className={styles.title} variant="body-lg/normal" color="text-overlay-light">
          {intl.format(t.WELCOME_CTA_TITLE_MOBILE, { guildName: guild.name })}
        </Text>

        <Heading variant="heading-xxl/medium" color="text-overlay-light">
          {intl.string(t.ONBOARDING_COVER_WELCOME_SUBTITLE)}
        </Heading>
      </div>
    </div>
  );
};
