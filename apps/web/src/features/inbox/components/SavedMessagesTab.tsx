import type { SavedMessage } from '@discord/core';
import { getErrorMessage, sortSavedMessages } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { useEffect, useState } from 'react';
import { useCurrentMinute } from '@/features/inbox/hooks/useCurrentMinute';
import { useLoadNearEnd } from '@/features/inbox/hooks/useLoadNearEnd';
import { useKeptOrder } from '@/features/inbox/hooks/useKeptOrder';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { InboxList } from './InboxList';
import { InboxSpinner } from './InboxSpinner';
import { MoreMessages } from './MoreMessages';
import { NothingSaved } from './NothingSaved';
import { SavedMessageCard } from './SavedMessageCard';
import styles from './SavedMessagesTab.module.css';

interface SavedMessageListProps {
  type: 'bookmarks' | 'reminders';
  saved: SavedMessage[];
  isLoading?: boolean;
  hasMore?: boolean;
}

const loadBookmarks = () => void client.inbox.loadBookmarks();

const SavedMessageList = ({ type, saved, isLoading = false, hasMore = false }: SavedMessageListProps) => {
  const [error, setError] = useState<unknown>();
  const { ref, onScroll } = useLoadNearEnd(loadBookmarks);
  const now = useCurrentMinute();

  const remove = async ({ save_data: data }: SavedMessage) => {
    setError(undefined);

    await client.inbox.unsave({ channel_id: data.channel_id, id: data.message_id }).catch(setError);
  };

  const notice = error !== undefined && (
    <Text className={styles.error} variant="body-sm/medium" color="text-feedback-critical" role="alert">
      {getErrorMessage(error) || intl.string(t.ERROR_GENERIC_TITLE)}
    </Text>
  );

  if (saved.length === 0) {
    return (
      <>
        {notice}
        {isLoading || hasMore ? <InboxSpinner /> : <NothingSaved type={type} />}
      </>
    );
  }

  return (
    <>
      {notice}

      <InboxList id="inbox-saved" ref={ref} onScroll={hasMore ? onScroll : undefined}>
        {saved.map((savedMessage) => (
          <SavedMessageCard
            key={savedMessage.save_data.message_id}
            saved={savedMessage}
            now={now}
            onRemove={() => void remove(savedMessage)}
          />
        ))}

        <MoreMessages isLoading={isLoading} hasMore={hasMore} onLoad={loadBookmarks} />
      </InboxList>
    </>
  );
};

/** The reminders, and which messages are bookmarked, come with the first tab that's opened. */
const useLoadedSaved = () => {
  useEffect(() => void client.inbox.loadSaved(), []);

  return useClientStore('savedMessages', (state) => state);
};

export const BookmarksTab = () => {
  const { saved, isStale, isLoading, hasMore, hasFailed, before } = useLoadedSaved();
  const { bookmarks } = sortSavedMessages(saved);
  const isMissing = !isStale && before === null && hasMore && !hasFailed;

  useEffect(() => {
    if (isMissing) {
      loadBookmarks();
    }
  }, [isMissing]);

  return (
    <SavedMessageList
      type="bookmarks"
      saved={useKeptOrder(bookmarks)}
      isLoading={isStale || isLoading || isMissing}
      hasMore={hasMore && !hasFailed}
    />
  );
};

export const RemindersTab = () => {
  const { reminders } = sortSavedMessages(useLoadedSaved().saved);

  return <SavedMessageList type="reminders" saved={useKeptOrder(reminders)} />;
};
