import { appearance } from '@discord-react/settings';
import { Heading, ListThin, type ListScrollerHandle } from 'discord-mana';
import { useEffect, useRef } from 'react';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { usePrivateChannels } from '@/features/direct-messages/hooks/usePrivateChannels';
import { PrivateChannelItem } from './PrivateChannelItem';
import styles from './PrivateChannelList.module.css';

const ROW_HEIGHTS = { compact: 40, default: 44, cozy: 50 };
const TITLE_HEIGHT = 24;

export const PrivateChannelList = () => {
  const { channelId } = useCurrentRoute();
  const channels = usePrivateChannels();
  const rowHeight = ROW_HEIGHTS[appearance.use('density')];
  const listRef = useRef<ListScrollerHandle>(null);

  useEffect(() => {
    const row = channels.findIndex(({ id }) => id === channelId);

    if (row >= 0) {
      listRef.current?.scrollToIndex({ section: 0, row, padding: rowHeight });
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another one is opened.
  }, [channelId]);

  return (
    <nav className={styles.sidebar} aria-label="Direct Messages">
      <ListThin
        ref={listRef}
        className={styles.scroller}
        fade
        innerTag="ul"
        innerAriaLabel="Direct Messages"
        sections={[channels.length]}
        sectionHeight={TITLE_HEIGHT}
        rowHeight={rowHeight}
        paddingTop={16}
        paddingBottom={8}
        renderSection={() => (
          <Heading key="title" className={styles.title} variant="body-sm/medium" color="none">
            Direct Messages
          </Heading>
        )}
        renderRow={({ row }) => {
          const channel = channels[row];

          return (
            channel && (
              <PrivateChannelItem
                key={channel.id}
                channel={channel}
                isSelected={channel.id === channelId}
                height={rowHeight}
              />
            )
          );
        }}
      />
    </nav>
  );
};
