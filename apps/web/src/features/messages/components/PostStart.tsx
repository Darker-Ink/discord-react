import { Permissions, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChannelWelcomeContainer, ChannelWelcomeHeader, ChatIcon, ForumTag, Text } from 'discord-mana';
import { usePostMessage } from '@/features/messages/hooks/usePostMessage';
import { useChannel } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import styles from './PostStart.module.css';

/** Above the first message of a post in a forum. */
export const PostStart = ({ post }: { post: Channel }) => {
  const forum = useChannel(post.parent_id);
  const isModerator = usePermissions(post.id).can(Permissions.ManageThreads);
  const isDeleted = usePostMessage(post) === null;

  // Tags that only moderators can give are only shown to them here.
  const tags = (post.applied_tags ?? []).flatMap((tagId) => {
    return forum?.available_tags?.find((tag) => tag.id === tagId && (isModerator || !tag.moderated)) ?? [];
  });

  return (
    <ChannelWelcomeContainer channelId={post.id} className={styles.start}>
      <div className={styles.iconWrapper}>
        <ChatIcon className={styles.icon} />
      </div>

      <ChannelWelcomeHeader className={styles.title}>{post.name}</ChannelWelcomeHeader>

      {isDeleted && (
        <Text variant="body-md/normal" color="text-default">
          {intl.string(t.REPLY_QUOTE_MESSAGE_DELETED)}
        </Text>
      )}

      {tags.length > 0 && (
        <div className={styles.tags}>
          {tags.map((tag) => (
            <ForumTag key={tag.id} tag={tag} size={ForumTag.Sizes.SMALL} />
          ))}
        </div>
      )}
    </ChannelWelcomeContainer>
  );
};
