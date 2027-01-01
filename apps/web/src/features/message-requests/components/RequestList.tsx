import { intl, t } from '@discord-react/intl';
import { ListNavigatorContainer, ListNavigatorProvider, ListThin, useListNavigator } from 'discord-mana';
import { useRef } from 'react';
import type { ListScrollerHandle } from 'discord-mana';
import { useIsOnlyRequest } from '@/features/message-requests/hooks/useIsOnlyRequest';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { NoRequests } from './NoRequests';
import styles from './RequestList.module.css';
import { RequestListTitle } from './RequestListTitle';
import { MessageRequestRow } from './MessageRequestRow';

const TITLE_HEIGHT = 26;
const ROW_HEIGHT = 73;
const PADDING = 24;

export type RequestKind = 'requests' | 'spam';

interface RequestListProps {
  kind: RequestKind;

  /** The one next to the list. */
  openId: string | null;

  onOpen: (channelId: string | null) => void;
}

export const RequestList = ({ kind, openId, onOpen }: RequestListProps) => {
  const scrollerRef = useRef<ListScrollerHandle>(null);
  const isSpam = kind === 'spam';
  const ids = useClientStore('privateChannels', ({ requestIds, spamIds }) => (isSpam ? spamIds : requestIds));
  const isOnly = useIsOnlyRequest(ids.length);

  const scrollTo = (method: 'scrollToTop' | 'scrollToBottom') => {
    return new Promise<void>((resolve) => {
      scrollerRef.current?.[method]({ callback: () => requestAnimationFrame(() => resolve()) });
    });
  };

  const navigator = useListNavigator({
    id: `message-requests-${kind}`,
    isEnabled: ids.length > 0,
    scrollToStart: () => scrollTo('scrollToTop'),
    scrollToEnd: () => scrollTo('scrollToBottom'),
  });

  if (ids.length === 0) {
    return <NoRequests isSpam={isSpam} />;
  }

  return (
    <ListNavigatorProvider navigator={navigator}>
      <ListNavigatorContainer>
        {({ ref: containerRef, role, ...containerProps }) => (
          <ListThin
            {...containerProps}
            ref={(handle) => {
              scrollerRef.current = handle;
              containerRef.current = handle?.getScrollerNode() ?? null;
            }}
            className={styles.list}
            innerRole={role}
            innerAriaLabel={intl.string(t.MESSAGE_REQUESTS)}
            fade
            paddingTop={PADDING}
            paddingBottom={PADDING}
            sections={[ids.length]}
            sectionHeight={TITLE_HEIGHT}
            rowHeight={ROW_HEIGHT}
            renderSection={() => <RequestListTitle key="title" isSpam={isSpam} count={ids.length} />}
            renderRow={({ row }) => {
              const id = ids[row];

              return (
                id && (
                  <MessageRequestRow
                    key={id}
                    channelId={id}
                    isSpam={isSpam}
                    isFirst={row === 0}
                    isOpen={id === openId}
                    onOpen={() => onOpen(id)}
                    onAnswer={() => onOpen(null)}
                    isOnly={isOnly}
                  />
                )
              );
            }}
          />
        )}
      </ListNavigatorContainer>
    </ListNavigatorProvider>
  );
};
