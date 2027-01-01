import { intl, t } from '@discord/i18n';
import { Heading } from 'discord-mana';
import { useGuide } from '@/features/server-guide/hooks/useGuide';
import { ResourceCard } from './ResourceCard';
import styles from './ResourceList.module.css';

/** In the main column. */
export const ResourceList = ({ guildId }: { guildId: string }) => {
  const { resources } = useGuide(guildId);

  if (resources.length === 0) {
    return null;
  }

  return (
    <div className={styles.list}>
      <Heading variant="heading-lg/semibold" color="text-strong">
        {intl.string(t.GUILD_HOME_RESOURCES)}
      </Heading>

      {resources.map((resource) => (
        <ResourceCard key={resource.channel_id} resource={resource} guildId={guildId} />
      ))}
    </div>
  );
};
