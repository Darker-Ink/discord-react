import { intl, t } from '@discord/i18n';
import { ChatIcon, Heading, Text } from 'discord-mana';
import type { ExamplePost } from '@/features/channels/lib/forumExamples';
import styles from './ExamplePostCard.module.css';

const Bullet = () => <span className={styles.bullet}>•</span>;

const getLastActive = (lastActive: ExamplePost['lastActive']) => {
  return 'hours' in lastActive
    ? intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_HOURS, { count: lastActive.hours })
    : intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_MINUTES, { count: lastActive.minutes });
};

export const ExamplePostCard = ({ post }: { post: ExamplePost }) => (
  <div className={styles.post}>
    <div>
      <div className={styles.row}>
        <Text className={styles.row} variant="body-xs/medium" color="text-strong">
          <img src={post.author.avatar} alt="" width={16} height={16} />
          {post.author.name}
        </Text>

        {post.tag && (
          <>
            <Bullet />

            <Text className={styles.tag} variant="footnote/medium" color="text-strong">
              {intl.string(post.tag)}
            </Text>
          </>
        )}
      </div>

      <Heading className={styles.title} variant="heading-sm/semibold" color="text-strong">
        {intl.string(post.title)}
      </Heading>

      <div className={styles.row}>
        <Text className={styles.count} variant="body-xs/medium" color="text-default">
          <ChatIcon size="xs" color="currentColor" />
          {post.messageCount}
        </Text>

        {post.reactionCount && (
          <>
            <Bullet />

            <Text className={styles.count} variant="body-xs/medium" color="text-default">
              <span>❤️</span>
              {post.reactionCount}
            </Text>
          </>
        )}

        <Bullet />

        <Text variant="body-xs/medium" color="text-default">
          {getLastActive(post.lastActive)}
        </Text>
      </div>
    </div>

    {post.image && <img className={styles.image} src={post.image} alt="" />}
  </div>
);
