import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Button, Heading, Text } from 'discord-mana';
import { useForumOptions } from '@/features/forums/hooks/useForumOptions';
import { openPostForm } from '@/features/forums/lib/openPostForm';
import { useCanSend } from '@/shared/hooks/useCanSend';
import styles from './EmptyForum.module.css';

/** For a forum without open posts, or without any that have the picked tags. */
export const EmptyForum = ({ forum }: { forum: Channel }) => {
  const canPost = useCanSend(forum);
  const numTags = useForumOptions(forum).tagIds.length;

  return (
    <div className={styles.empty}>
      <Heading className={styles.title} variant="heading-sm/semibold">
        {numTags > 0
          ? intl.formatToPlainString(t.FORUM_NO_POST_WITH_TAG_TITLE, { numTags })
          : intl.string(t.FORUM_EMPTY_STATE_TITLE)}
      </Heading>

      <Text variant="body-sm/normal">
        {numTags > 0
          ? intl.formatToPlainString(t.FORUM_NO_POST_WITH_TAG_DESCRIPTION, { numTags })
          : intl.formatToPlainString(t.FORUM_EMPTY_STATE_DESCRIPTION, { channelName: forum.name ?? '' })}
      </Text>

      {canPost && (
        <div className={styles.action}>
          <Button
            variant="secondary"
            text={intl.string(t.FORUM_EMPTY_STATE_CREATE_POST_CTA)}
            onClick={() => openPostForm(forum)}
          />
        </div>
      )}
    </div>
  );
};
