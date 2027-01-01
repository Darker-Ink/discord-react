import { intl } from '@discord/i18n';
import { Text } from 'discord-mana';
import type { ForumExample } from '@/features/channels/lib/forumExamples';
import { ExampleOpenPost } from './ExampleOpenPost';
import { ExamplePostCard } from './ExamplePostCard';
import styles from './ForumExamplePreview.module.css';

/** A made up forum, with one of its posts open. It's only a picture, so screen readers get a description instead. */
export const ForumExamplePreview = ({ example }: { example: ForumExample }) => (
  <div className={styles.preview} role="img" aria-label={intl.string(example.description)}>
    <div className={styles.forum} aria-hidden>
      <div className={styles.tags}>
        {example.tags.map((tag) => (
          <Text key={intl.string(tag)} className={styles.tag} variant="body-xs/medium" color="text-strong">
            {intl.string(tag)}
          </Text>
        ))}
      </div>

      <div className={styles.posts}>
        {example.posts.map((post) => (
          <ExamplePostCard key={post.author.name} post={post} />
        ))}
      </div>
    </div>

    <ExampleOpenPost post={example.openPost} />
  </div>
);
