import type { ResourceChannel } from '@discord/core';
import { Clickable, ForumPostMediaPreview, Markdown, Text } from 'discord-mana';
import { ResolversProvider } from '@/shared/components/ResolversProvider';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { useResource } from '@/features/server-guide/hooks/useResource';
import { openResource } from '@/features/server-guide/lib/resourcePanel';
import styles from './ResourceCard.module.css';

interface ResourceCardProps {
  resource: ResourceChannel;
  guildId: string;
}

/** A channel of the guide with the start of what's in it. */
export const ResourceCard = ({ resource, guildId }: ResourceCardProps) => {
  const { iconURL, media, description } = useResource(resource);
  const resolvers = useResolvers(guildId);

  return (
    <Clickable className={styles.card} onClick={(event) => openResource(guildId, resource.channel_id, event)}>
      <div className={styles.content}>
        <Text className={styles.title} variant="body-md/semibold" color="text-strong">
          {resource.title}
        </Text>

        {description && (
          <ResolversProvider resolvers={resolvers}>
            <Text
              className={resource.description ? styles.description : undefined}
              variant="body-sm/normal"
              color="text-default"
              lineClamp={3}
            >
              <Markdown content={description} context={{ channelId: resource.channel_id }} />
            </Text>
          </ResolversProvider>
        )}
      </div>

      {iconURL && <img className={styles.image} src={iconURL} width={72} height={72} alt="" />}
      {!iconURL && media && <ForumPostMediaPreview media={media} />}
    </Clickable>
  );
};
