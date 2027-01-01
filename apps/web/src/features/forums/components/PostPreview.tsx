import { intl, t } from '@discord-react/intl';
import { Markdown, markupStyles, Text } from 'discord-mana';
import styles from './PostPreview.module.css';

/** What the text of the post will look like. */
export const PostPreview = ({ text }: { text: string }) => (
  <>
    <div className={`${styles.text} ${markupStyles.markup}`}>
      <Markdown content={text} context={{ allowHeading: true, allowList: true, allowLinks: true }} />
    </div>

    <Text className={styles.note} variant="body-sm/normal" color="interactive-text-default">
      {intl.string(t.PREVIEW_MODE)}
    </Text>
  </>
);
