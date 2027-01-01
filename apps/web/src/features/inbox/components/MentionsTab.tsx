import { intl, t } from '@discord/i18n';
import { AtIcon } from 'discord-mana';
import { useEffect } from 'react';
import { useLoadNearEnd } from '@/features/inbox/hooks/useLoadNearEnd';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { EmptyInbox } from './EmptyInbox';
import { InboxList } from './InboxList';
import { InboxSpinner } from './InboxSpinner';
import { MentionCard } from './MentionCard';
import { MoreMessages } from './MoreMessages';

const loadMore = () => void client.inbox.loadMoreMentions();

/** What mentioned the user in the last days. New ones come in at the top. */
export const MentionsTab = () => {
  const { messages, isLoaded, isLoading, hasMore } = useClientStore('recentMentions', (state) => state);
  const { ref, onScroll } = useLoadNearEnd(loadMore);

  useEffect(() => {
    if (!client.stores.recentMentions.getState().isLoaded) {
      void client.inbox.loadMentions();
    }
  }, []);

  if (messages.length === 0) {
    return isLoading || !isLoaded ? (
      <InboxSpinner />
    ) : (
      <EmptyInbox icon={AtIcon} title={intl.string(t.RECENT_MENTIONS_EMPTY_STATE_HEADER)}>
        {intl.string(t.RECENT_MENTIONS_EMPTY_STATE_TIP)}
      </EmptyInbox>
    );
  }

  return (
    <InboxList id="inbox-mentions" ref={ref} onScroll={onScroll}>
      {messages.map((message) => (
        <MentionCard key={message.id} message={message} />
      ))}

      <MoreMessages isLoading={isLoading} hasMore={hasMore} onLoad={loadMore} />
    </InboxList>
  );
};
