import type { Channel, History } from '@discord/core';
import clsx from 'clsx';
import {
  AdvancedScrollerAuto,
  getListContainerProps,
  ListNavigatorProvider,
  MessageDisplayCompactContext,
} from 'discord-mana';
import type { ReactNode } from 'react';
import { useIsMessageDisplayCompact } from '@/shared/hooks/useIsMessageDisplayCompact';
import { useMessageGroupSpacing } from '@/shared/hooks/useMessageGroupSpacing';
import { useHasStatus } from '@/features/composer';
import { useMessageNavigator } from '@/features/messages/hooks/useMessageNavigator';
import { getBottomFade } from '@/features/messages/lib/bottomFade';
import type { AttachScrollElements } from '@/features/messages/lib/createScrollElements';
import { ChannelStart } from './ChannelStart';
import { HistoryPlaceholder } from './HistoryPlaceholder';
import styles from './MessageScroller.module.css';
import { WaveButton } from './WaveButton';

interface MessageScrollerProps {
  channel: Channel;
  history: History;

  /** For screen readers. */
  label: string;

  isAtEnd: boolean;
  attach: AttachScrollElements;
  onScroll: () => void;

  /** The messages. */
  children: ReactNode;
}

/** The part that scrolls, with the start of the channel or placeholders around the messages. */
export const MessageScroller = ({
  channel,
  history,
  label,
  isAtEnd,
  attach,
  onScroll,
  children,
}: MessageScrollerProps) => {
  const { isLoaded, hasMoreBefore, hasMoreAfter, messages } = history;
  const { scroller, content, list, topPlaceholder, bottomPlaceholder } = attach;
  const { navigator, setScroller } = useMessageNavigator({ channelId: channel.id, hasMoreAfter, scroller });
  const { ref: _, ...listProps } = getListContainerProps(navigator);
  const groupSpacing = useMessageGroupSpacing();
  const isCompact = useIsMessageDisplayCompact();
  const hasNothing = !isLoaded && messages.length === 0;
  const fade = getBottomFade({ hasStatus: useHasStatus(channel), isAtEnd });
  const isEmpty = isLoaded && messages.length === 0;

  return (
    <ListNavigatorProvider navigator={navigator}>
      <AdvancedScrollerAuto
        ref={setScroller}
        className={clsx(styles.scroller, fade.scroller, `group-spacing-${groupSpacing}`)}
        fade
        role="group"
        tabIndex={-1}
        onScroll={onScroll}
      >
        <MessageDisplayCompactContext.Provider value={isCompact}>
          <div ref={content} className={clsx(styles.content, isEmpty && styles.empty)}>
            <div className={styles.messages}>
              {hasMoreBefore || hasNothing ? (
                <HistoryPlaceholder ref={topPlaceholder} />
              ) : (
                <ChannelStart channel={channel} />
              )}

              <ol {...listProps} ref={list} className={styles.list} aria-label={label} aria-busy={history.isLoading}>
                {children}
              </ol>

              <WaveButton channel={channel} history={history} />
              {hasMoreAfter && <HistoryPlaceholder ref={bottomPlaceholder} />}
            </div>
          </div>
        </MessageDisplayCompactContext.Provider>
      </AdvancedScrollerAuto>

      <div className={fade.overlay} />
    </ListNavigatorProvider>
  );
};
