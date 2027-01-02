import { intl, t } from '@discord/i18n';
import { Button, ListNavigatorProvider, ListThin } from 'discord-mana';
import { Fragment, useEffect } from 'react';
import { useRoute } from 'wouter';
import { useDensity } from '@/shared/hooks/useDensity';
import { openQuickSwitcher } from '@/features/account';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { usePrivateChannels } from '@/features/direct-messages/hooks/usePrivateChannels';
import { usePageShortcuts } from '@/shared/hooks/usePageShortcuts';
import { useScrollerListNavigator } from '@/shared/hooks/useScrollerListNavigator';
import { getChannelPath, MESSAGE_REQUESTS_PATH } from '@/shared/lib/routes';
import { FriendsRow } from './FriendsRow';
import { ListDivider } from './ListDivider';
import { ListPlaceholder } from './ListPlaceholder';
import { ListTitle } from './ListTitle';
import { MessageRequestsRow } from './MessageRequestsRow';
import { PrivateChannelItem } from './PrivateChannelItem';
import styles from './PrivateChannelList.module.css';

const ROW_HEIGHTS = { compact: 40, default: 44, cozy: 50 };
const PAGE_HEIGHT = 40;
const DIVIDER_HEIGHT = 25;
const TITLE_HEIGHT = 24;
const PLACEHOLDER_HEIGHT = 460;

/** The first section has the rows that aren't conversations. */
const CHANNELS_SECTION = 1;

const PADDING_TOP = 8;
const PADDING_BOTTOM = 24;

export const PrivateChannelList = () => {
  const { channelId } = useCurrentRoute();
  const channels = usePrivateChannels();
  const isEmpty = channels.length === 0;
  const rowHeight = ROW_HEIGHTS[useDensity()];
  const [isRequestsOpen] = useRoute(MESSAGE_REQUESTS_PATH);

  // The page is only in the list while there's something in it.
  const hasRequests = useClientStore('privateChannels', ({ requestIds, spamIds }) => {
    return requestIds.length > 0 || spamIds.length > 0;
  });

  const { navigator, listRef, setList, scrollerProps } = useScrollerListNavigator('private-channels', {
    startId: isRequestsOpen ? MESSAGE_REQUESTS_PATH : (channelId ?? getChannelPath(null)),
  });

  useEffect(() => {
    const row = channels.findIndex(({ id }) => id === channelId);

    if (row >= 0) {
      listRef.current?.scrollToIndex({ section: CHANNELS_SECTION, row, padding: rowHeight });
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another one is opened.
  }, [channelId]);

  usePageShortcuts(
    [
      getChannelPath(null),
      ...(hasRequests ? [MESSAGE_REQUESTS_PATH] : []),
      ...channels.map(({ id }) => getChannelPath(null, id)),
    ],
    isRequestsOpen ? MESSAGE_REQUESTS_PATH : getChannelPath(null, channelId),
  );

  const topRows = [
    <FriendsRow key="friends" isSelected={!channelId && !isRequestsOpen} height={PAGE_HEIGHT} />,
    ...(hasRequests ? [<MessageRequestsRow key="requests" isSelected={isRequestsOpen} height={PAGE_HEIGHT} />] : []),
    <ListDivider key="divider" height={DIVIDER_HEIGHT} />,
  ];

  const getRowHeight = (section: number, row = 0) => {
    if (section !== CHANNELS_SECTION) {
      return row === topRows.length - 1 ? DIVIDER_HEIGHT : PAGE_HEIGHT;
    }

    return isEmpty ? PLACEHOLDER_HEIGHT : rowHeight;
  };

  const renderChannelRow = (row: number) => {
    const channel = channels[row];

    if (isEmpty) {
      return <ListPlaceholder key="placeholder" />;
    }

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
  };

  return (
    <nav className={styles.sidebar} aria-label={intl.string(t.PRIVATE_CHANNELS_A11Y_LABEL)}>
      <div className={styles.search}>
        <Button
          variant="secondary"
          size="sm"
          fullWidth
          text={intl.format(t.DM_SEARCH_PLACEHOLDER_OVERFLOW_TOOLTIP, {
            tooltipHook: (text, key) => <Fragment key={key}>{text}</Fragment>,
          })}
          onClick={() => void openQuickSwitcher()}
        />
      </div>

      <ListNavigatorProvider navigator={navigator}>
        <ListThin
          {...scrollerProps}
          ref={setList}
          className={styles.scroller}
          fade
          innerTag="ul"
          innerAriaLabel={intl.string(t.DIRECT_MESSAGES)}
          sections={[topRows.length, Math.max(1, channels.length)]}
          sectionHeight={(section) => (section === CHANNELS_SECTION ? TITLE_HEIGHT : 0)}
          rowHeight={getRowHeight}
          paddingTop={PADDING_TOP}
          paddingBottom={PADDING_BOTTOM}
          renderSection={({ section }) => section === CHANNELS_SECTION && <ListTitle key="title" />}
          renderRow={({ section, row }) => (section === CHANNELS_SECTION ? renderChannelRow(row) : topRows[row])}
        />
      </ListNavigatorProvider>
    </nav>
  );
};
