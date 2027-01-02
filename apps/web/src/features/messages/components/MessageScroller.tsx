import { getUserSetting, type Channel, type History } from '@discord/core';
import clsx from 'clsx';
import {
  AdvancedScrollerAuto,
  CompactAvatarsContext,
  getListContainerProps,
  ListNavigatorProvider,
  MessageDisplayCompactContext,
  useJumpSectionProps,
} from 'discord-mana';
import type { ReactNode } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useIsMessageDisplayCompact } from '@/shared/hooks/useIsMessageDisplayCompact';
import { useHasStatus } from '@/features/composer';
import { useMessageNavigator } from '@/features/messages/hooks/useMessageNavigator';
import { getBottomFade } from '@/features/messages/lib/bottomFade';
import type { AttachScrollElements } from '@/features/messages/lib/createScrollElements';
import { ChannelStart } from './ChannelStart';
import { HistoryPlaceholder } from './HistoryPlaceholder';
import styles from './MessageScroller.module.css';
import { PostActions } from './PostActions';
import { WaveButton } from './WaveButton';

interface MessageScrollerProps {
  channel: Channel;
  history: History;

  /** For screen readers. */
  label: string;

  isAtEnd: boolean;
  isPage: boolean;

  /** A post in a forum. */
  isPost: boolean;

  /** Its reactions and buttons are between the messages. They're at the top without this. */
  hasPostActions: boolean;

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
  isPage,
  isPost,
  hasPostActions,
  attach,
  onScroll,
  children,
}: MessageScrollerProps) => {
  const { isLoaded, hasMoreBefore, hasMoreAfter, messages } = history;
  const { scroller, content, list, topPlaceholder, bottomPlaceholder } = attach;
  const { navigator, setScroller } = useMessageNavigator({ channelId: channel.id, hasMoreAfter, scroller });
  const { ref: _, ...listProps } = getListContainerProps(navigator);
  const jumpSectionProps = useJumpSectionProps();
  const isCompact = useIsMessageDisplayCompact() && !isPage;

  const hasCompactAvatars = useClientStore('userSettings', ({ settings }) => {
    return getUserSetting(settings, 'displayCompactAvatars');
  });

  const hasNothing = !isLoaded && messages.length === 0;
  const fade = getBottomFade({ hasStatus: useHasStatus(channel), isAtEnd });
  const isEmpty = isLoaded && messages.length === 0;
  const isOnlyPost = isPost && messages.length === 1 && messages[0].id === channel.id;

  return (
    <ListNavigatorProvider navigator={navigator}>
      <AdvancedScrollerAuto
        {...jumpSectionProps}
        ref={setScroller}
        className={clsx(styles.scroller, fade.scroller)}
        fade
        role="group"
        tabIndex={-1}
        onScroll={onScroll}
      >
        <MessageDisplayCompactContext value={isCompact}>
          <CompactAvatarsContext value={hasCompactAvatars}>
            <div ref={content} className={clsx(styles.content, isEmpty && styles.empty, isOnlyPost && styles.onlyPost)}>
              {isPost && !hasPostActions && <PostActions post={channel} isDetached />}

              <div className={styles.messages}>
                {hasMoreBefore || hasNothing ? (
                  <HistoryPlaceholder ref={topPlaceholder} />
                ) : (
                  !isPage && <ChannelStart channel={channel} />
                )}

                <ol {...listProps} ref={list} className={styles.list} aria-label={label} aria-busy={history.isLoading}>
                  {children}
                </ol>

                <WaveButton channel={channel} history={history} />
                {hasMoreAfter && <HistoryPlaceholder ref={bottomPlaceholder} />}
              </div>
            </div>
          </CompactAvatarsContext>
        </MessageDisplayCompactContext>
      </AdvancedScrollerAuto>

      <div className={fade.overlay} />
    </ListNavigatorProvider>
  );
};
