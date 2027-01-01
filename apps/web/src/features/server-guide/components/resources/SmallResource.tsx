import type { ResourceChannel } from '@discord/core';
import { Clickable, PaperIcon, Text } from 'discord-mana';
import { useResource } from '@/features/server-guide/hooks/useResource';
import { openResource } from '@/features/server-guide/lib/resourcePanel';
import styles from './SmallResource.module.css';

interface SmallResourceProps {
  resource: ResourceChannel;
  guildId: string;
}

/** A channel of the guide, as a row in the right column. */
export const SmallResource = ({ resource, guildId }: SmallResourceProps) => {
  const { iconURL, media } = useResource(resource);
  const image = iconURL ?? media?.src;

  return (
    <Clickable className={styles.resource} onClick={(event) => openResource(guildId, resource.channel_id, event)}>
      {image ? (
        <img className={styles.image} src={image} alt={iconURL ? '' : (media?.alt ?? '')} />
      ) : (
        <span className={styles.icon}>
          <PaperIcon size="xs" color="currentColor" />
        </span>
      )}

      <Text variant="body-sm/semibold" color="none">
        {resource.title}
      </Text>
    </Clickable>
  );
};
