import { intl, t } from '@discord/i18n';
import { Fragment } from 'react';
import { BellIcon, ChatIcon, Heading, Text } from 'discord-mana';
import type { ExampleMessage, ForumExample } from '@/features/channels/lib/forumExamples';
import styles from './ExampleOpenPost.module.css';

const Message = ({ message, isOriginalPoster }: { message: ExampleMessage; isOriginalPoster: boolean }) => (
  <div className={styles.message}>
    <img src={message.author.avatar} alt="" width={40} height={40} />

    <div>
      <div className={styles.author}>
        <Text variant="body-sm/semibold" color="text-strong">
          {message.author.name}
        </Text>

        {isOriginalPoster && (
          <Text className={styles.originalPoster} tag="span" variant="footnote/semibold" color="none">
            {intl.string(t.BOT_TAG_FORUM_ORIGINAL_POSTER)}
          </Text>
        )}
      </div>

      <Text variant="body-sm/normal" color="text-default">
        {intl.string(message.content)}
      </Text>
    </div>
  </div>
);

/** Reactions and the button to follow, below a post's first message. */
const PostActions = () => (
  <div className={styles.actions}>
    <Text className={styles.reactions} variant="body-xs/medium" color="text-brand">
      <span>❤️</span>
      17
    </Text>

    <Text className={styles.follow} variant="body-xs/medium" color="text-muted">
      <BellIcon size="xs" color="currentColor" />
      {intl.string(t.FOLLOW)}
    </Text>
  </div>
);

export const ExampleOpenPost = ({ post }: { post: ForumExample['openPost'] }) => (
  <div className={styles.container} aria-hidden>
    <div className={styles.post}>
      <ChatIcon className={styles.icon} size="md" color="currentColor" />

      <Heading className={styles.title} variant="heading-lg/semibold" color="text-strong">
        {intl.string(post.title)}
      </Heading>

      <div className={styles.messages}>
        {post.messages.map((message, index) => (
          <Fragment key={message.author.name}>
            <Message message={message} isOriginalPoster={index === 0} />
            {index === 0 && <PostActions />}
          </Fragment>
        ))}
      </div>

      <Text className={styles.input} variant="body-sm/normal" color="text-muted">
        {intl.string(t.SEND_A_MESSAGE)}
      </Text>
    </div>
  </div>
);
