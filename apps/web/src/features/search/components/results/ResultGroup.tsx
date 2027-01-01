import { type Channel, type Message } from '@discord/core';
import type { ASTNode } from 'discord-mana';
import { ChannelResultsHeader } from './ChannelResultsHeader';
import { SearchResult } from './SearchResult';
import styles from './ResultGroup.module.css';
import { useChannelName } from '@/shared/hooks/useChannelName';

interface ResultGroupProps {
  channel: Channel;
  messages: Message[];

  /** What was searched for. */
  words: ReadonlySet<string>;

  highlight: ((nodes: ASTNode[]) => ASTNode[]) | undefined;

  onJump: (message: Message) => void;
}

export const ResultGroup = ({ channel, messages, words, highlight, onJump }: ResultGroupProps) => (
  <section className={styles.group} aria-label={useChannelName(channel)}>
    <ChannelResultsHeader channel={channel} words={words} />

    <ul className={styles.messages}>
      {messages.map((message) => (
        <SearchResult
          key={message.id}
          message={message}
          channel={channel}
          highlight={highlight}
          onJump={() => onJump(message)}
        />
      ))}
    </ul>
  </section>
);
