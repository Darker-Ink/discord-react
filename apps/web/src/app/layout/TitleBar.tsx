import { GuildIcon, Text } from 'discord-mana';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useGuild } from '@/shared/hooks/useEntities';
import styles from './TitleBar.module.css';

export const TitleBar = () => {
  const guild = useGuild(useCurrentRoute().guildId);

  return (
    <header className={styles.bar}>
      {guild && <GuildIcon guild={guild} size={GuildIcon.Sizes.MINI} className={styles.icon} aria-hidden />}

      <Text variant="body-sm/medium" color="text-default" lineClamp={1}>
        {guild?.name ?? 'Direct Messages'}
      </Text>
    </header>
  );
};
