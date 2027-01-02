import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, TextButton } from 'discord-mana';
import { useEffect, useState } from 'react';
import { openFollowChannel } from '@/features/channels';
import { useJoining } from '@/features/previews/hooks/useJoining';
import { JOIN_SOURCES } from '@/features/previews/lib/sources';
import { client } from '@/shared/lib/client';
import { ChatBlocker } from './ChatBlocker';
import styles from './FollowBlocker.module.css';

/** Only so many are worth telling, in thousands. */
const THOUSAND = 1000;

const useFollowerCount = (channelId: string) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    client.channels
      .getFollowerStats(channelId)
      .then((stats) => setCount(stats?.guilds_following ?? 0))
      .catch(() => undefined);
  }, [channelId]);

  return count;
};

interface FollowBlockerProps {
  channel: Channel;

  /** The user isn't in the server, so they can also join it. */
  isPreviewing: boolean;
}

/** In place of the input of an announcement channel where the user can only read. */
export const FollowBlocker = ({ channel, isPreviewing }: FollowBlockerProps) => {
  const count = useFollowerCount(channel.id);
  const { join } = useJoining(channel.guild_id ?? '', JOIN_SOURCES.composer);

  return (
    <ChatBlocker
      message={intl.string(t.FOLLOW_NEWS_CHAT_INPUT_MESSAGE)}
      subtitle={
        count >= THOUSAND
          ? intl.formatToPlainString(t.FOLLOW_NEWS_CHAT_INPUT_SUBTITLE, {
              count: intl.data.formatNumber(Math.floor(count / THOUSAND) * THOUSAND),
            })
          : undefined
      }
      action={
        <div className={styles.actions}>
          {isPreviewing && (
            <TextButton
              textVariant="body-sm/semibold"
              text={intl.string(t.LURKER_MODE_CHAT_INPUT_BUTTON)}
              onClick={join}
            />
          )}

          <Button
            size="sm"
            variant="secondary"
            text={intl.string(t.FOLLOW)}
            onClick={() => openFollowChannel(channel)}
          />
        </div>
      }
    />
  );
};
