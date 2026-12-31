import type { Channel, History } from '@discord-react/core';
import { AdvancedScrollerAuto } from 'discord-mana';
import type { ReactNode } from 'react';
import type { AttachScrollElements } from '@/features/messages/lib/createScrollElements';
import { ChannelStart } from './ChannelStart';
import { HistoryPlaceholder } from './HistoryPlaceholder';
import styles from './MessageScroller.module.css';

interface MessageScrollerProps {
  channel: Channel;
  history: History;

  /** For screen readers. */
  label: string;

  attach: AttachScrollElements;
  onScroll: () => void;

  /** The messages. */
  children: ReactNode;
}

/** The part that scrolls, with the start of the channel or placeholders around the messages. */
export const MessageScroller = ({ channel, history, label, attach, onScroll, children }: MessageScrollerProps) => {
  const { isLoaded, hasMoreBefore, hasMoreAfter, messages } = history;
  const { scroller, content, list, topPlaceholder, bottomPlaceholder } = attach;
  const hasNothing = !isLoaded && messages.length === 0;

  return (
    <>
      <AdvancedScrollerAuto
        ref={scroller}
        className={styles.scroller}
        fade
        role="group"
        tabIndex={-1}
        onScroll={onScroll}
      >
        <div ref={content} className={styles.content}>
          {hasMoreBefore || hasNothing ? (
            <HistoryPlaceholder ref={topPlaceholder} />
          ) : (
            <ChannelStart channel={channel} />
          )}

          <ol ref={list} className={styles.list} aria-label={label} aria-busy={history.isLoading}>
            {children}
          </ol>

          {hasMoreAfter && <HistoryPlaceholder ref={bottomPlaceholder} />}
        </div>
      </AdvancedScrollerAuto>

      <div className={styles.fade} />
    </>
  );
};
