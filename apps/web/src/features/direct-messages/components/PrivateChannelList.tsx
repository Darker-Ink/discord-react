import { intl, t } from '@discord-react/intl';
import { appearance } from '@discord-react/settings';
import { Button, ListThin, type ListScrollerHandle } from 'discord-mana';
import { Fragment, useEffect, useRef } from 'react';
import { openQuickSwitcher } from '@/features/account';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { usePrivateChannels } from '@/features/direct-messages/hooks/usePrivateChannels';
import { FriendsRow } from './FriendsRow';
import { ListDivider } from './ListDivider';
import { ListPlaceholder } from './ListPlaceholder';
import { ListTitle } from './ListTitle';
import { PrivateChannelItem } from './PrivateChannelItem';
import styles from './PrivateChannelList.module.css';

const ROW_HEIGHTS = { compact: 40, default: 44, cozy: 50 };
const FRIENDS_HEIGHT = 40;
const DIVIDER_HEIGHT = 25;
const TITLE_HEIGHT = 24;
const PLACEHOLDER_HEIGHT = 460;

/** The first section has the rows that aren't conversations. */
const TOP_HEIGHTS = [FRIENDS_HEIGHT, DIVIDER_HEIGHT];
const CHANNELS_SECTION = 1;

const PADDING_TOP = 8;
const PADDING_BOTTOM = 24;

export const PrivateChannelList = () => {
  const { channelId } = useCurrentRoute();
  const channels = usePrivateChannels();
  const isEmpty = channels.length === 0;
  const rowHeight = ROW_HEIGHTS[appearance.use('density')];
  const listRef = useRef<ListScrollerHandle>(null);

  useEffect(() => {
    const row = channels.findIndex(({ id }) => id === channelId);

    if (row >= 0) {
      listRef.current?.scrollToIndex({ section: CHANNELS_SECTION, row, padding: rowHeight });
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another one is opened.
  }, [channelId]);

  const getRowHeight = (section: number, row = 0) => {
    if (section !== CHANNELS_SECTION) {
      return TOP_HEIGHTS[row];
    }

    return isEmpty ? PLACEHOLDER_HEIGHT : rowHeight;
  };

  const renderTopRow = (row: number) => {
    return row === 0 ? (
      <FriendsRow key="friends" isSelected={!channelId} height={FRIENDS_HEIGHT} />
    ) : (
      <ListDivider key="divider" height={DIVIDER_HEIGHT} />
    );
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

      <ListThin
        ref={listRef}
        className={styles.scroller}
        fade
        innerTag="ul"
        innerAriaLabel={intl.string(t.DIRECT_MESSAGES)}
        sections={[TOP_HEIGHTS.length, Math.max(1, channels.length)]}
        sectionHeight={(section) => (section === CHANNELS_SECTION ? TITLE_HEIGHT : 0)}
        rowHeight={getRowHeight}
        paddingTop={PADDING_TOP}
        paddingBottom={PADDING_BOTTOM}
        renderSection={({ section }) => section === CHANNELS_SECTION && <ListTitle key="title" />}
        renderRow={({ section, row }) => (section === CHANNELS_SECTION ? renderChannelRow(row) : renderTopRow(row))}
      />
    </nav>
  );
};
