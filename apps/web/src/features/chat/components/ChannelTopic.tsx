import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { HeaderBar, Text } from 'discord-mana';
import type { MouseEvent } from 'react';
import { openChannelTopic } from '@/features/chat/lib/openChannelTopic';
import styles from './ChannelTopic.module.css';
import { TopicMarkdown } from './TopicMarkdown';

interface ChannelTopicProps {
  channel: Channel;
  topic: string;
}

/** The first line of the topic. A click on it shows all of it. */
export const ChannelTopic = ({ channel, topic }: ChannelTopicProps) => {
  const onClick = (event: MouseEvent) => {
    // Links in it still work.
    if (!(event.target as Element).closest('a')) {
      openChannelTopic(channel);
    }
  };

  return (
    <>
      <HeaderBar.Divider />

      <div className={styles.topic} onClick={onClick}>
        <button type="button" className={styles.button} aria-label={intl.string(t.OPEN_CHANNEL_TOPIC)} />

        <Text tag="span" variant="body-sm/medium" color="text-muted">
          <TopicMarkdown channel={channel} topic={topic} isInline />
        </Text>
      </div>
    </>
  );
};
