import { Permissions, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import {
  BookCheckIcon,
  Clickable,
  Heading,
  Markdown,
  markupStyles,
  MaximizeIcon,
  PencilIcon,
  Text,
  XSmallIcon,
} from 'discord-mana';
import { useCallback, useState } from 'react';
import { channelModals } from '@/features/channels';
import { ResolversProvider } from '@/shared/components/ResolversProvider';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { toggleGuidelines } from '@/features/forums/lib/postForm';
import styles from './PostGuidelines.module.css';

const MAX_HEIGHT = 220;

/** What the forum asks of posts, above them. */
export const PostGuidelines = ({ forum }: { forum: Channel }) => {
  const { id, topic } = forum;
  const [isTooLong, setIsTooLong] = useState(false);
  const canEdit = usePermissions(id).can(Permissions.ManageChannels);
  const resolvers = useResolvers(forum.guild_id);

  const measure = useCallback((element: HTMLElement | null) => {
    if (element) {
      setIsTooLong(element.clientHeight >= MAX_HEIGHT);
    }
  }, []);

  if (!topic) {
    return null;
  }

  return (
    <section className={styles.guidelines}>
      <div className={styles.header}>
        <Heading className={styles.title} variant="heading-lg/semibold">
          <BookCheckIcon size="custom" width={20} height={20} color="currentColor" />
          {intl.string(t.FORUM_POST_GUIDELINES_TITLE)}

          {/* Opens the settings of the forum once they're there. */}
          {canEdit && (
            <span className={styles.action}>
              <PencilIcon size="xs" color="currentColor" />
            </span>
          )}
        </Heading>

        <Clickable className={styles.action} aria-label={intl.string(t.CLOSE)} onClick={() => toggleGuidelines(id)}>
          <XSmallIcon size="xs" color="currentColor" />
        </Clickable>
      </div>

      <div className={styles.box}>
        <Text className={clsx(styles.text, markupStyles.markup)} selectable variant="body-sm/normal">
          <div ref={measure}>
            <ResolversProvider resolvers={resolvers}>
              <Markdown
                content={topic}
                preset="forumPostGuidelines"
                context={{ allowHeading: true, allowList: true, channelId: id }}
              />
            </ResolversProvider>
          </div>
        </Text>

        {isTooLong && (
          <div className={styles.more}>
            <div className={styles.fade} />

            <div className={styles.link}>
              <Clickable onClick={() => void channelModals.postGuidelines.open({ guidelines: topic })}>
                <Text className={styles.linkText} variant="body-sm/semibold" color="text-brand">
                  {intl.string(t.FORUM_CHANNEL_TOPIC_VIEW_ALL)}
                  <MaximizeIcon size="xs" color="currentColor" />
                </Text>
              </Clickable>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
