import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { CircleErrorIcon, Clickable, KeyCombo, Text } from 'discord-mana';
import { useCanSend } from '@/shared/hooks/useCanSend';
import styles from './SearchStatus.module.css';

interface SearchStatusProps {
  forum: Channel;
  query: string;
  isLoading: boolean;
  resultCount: number;
  onClear: () => void;
}

/** What a search found. */
export const SearchStatus = ({ query, isLoading, resultCount, onClear }: Omit<SearchStatusProps, 'forum'>) => {
  const getText = () => {
    if (isLoading) {
      return intl.string(t.FORUM_SEARCHING);
    }

    return resultCount === 0
      ? intl.string(t.FORUM_SEARCH_NO_MATCHING_POSTS)
      : intl.formatToPlainString(t.FORUM_SEARCH_MATCHING_POSTS_ALT, { numPosts: resultCount, query });
  };

  return (
    <div className={styles.group}>
      <Text variant="body-xs/normal">{getText()}</Text>

      {!isLoading && (
        <Clickable
          className={styles.clear}
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => {
            event.stopPropagation();
            onClear();
          }}
        >
          <Text variant="body-xs/semibold" color="text-brand">
            {intl.string(t.CLEAR)}
          </Text>
        </Clickable>
      )}
    </div>
  );
};

/** Says how to start a post while the title has the focus. */
export const StartHelp = ({ forum }: Pick<SearchStatusProps, 'forum'>) => {
  if (!useCanSend(forum)) {
    return (
      <div className={styles.group}>
        <CircleErrorIcon className={styles.warning} size="custom" width={14} height={14} color="currentColor" />

        <Text variant="body-xs/normal" color="text-subtle">
          {intl.string(t.FORUM_NO_POST_PERMISSION_HELP)}
        </Text>
      </div>
    );
  }

  return (
    <div className={styles.group}>
      <KeyCombo className={styles.key} shortcut="SHIFT" />

      <Text variant="body-xs/normal" color="text-subtle">
        +
      </Text>

      <KeyCombo className={styles.key} shortcut="ENTER" />

      <Text variant="body-xs/normal" color="text-subtle">
        {intl.string(t.FORUM_ENTER_TO_START_POST)}
      </Text>
    </div>
  );
};
