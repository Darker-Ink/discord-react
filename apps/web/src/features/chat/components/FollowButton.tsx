import { type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { openFollowChannel } from '@/features/channels';
import { useCanFollow } from '@/shared/hooks/useCanFollow';
import styles from './FollowButton.module.css';

/** Gets the messages of an announcement channel into a server of the user's. Those who can write in it don't need that. */
export const FollowButton = ({ channel }: { channel: Channel }) => {
  const canFollow = useCanFollow(channel);

  return (
    canFollow && (
      <div className={styles.button}>
        <Button size="sm" variant="secondary" text={intl.string(t.FOLLOW)} onClick={() => openFollowChannel(channel)} />
      </div>
    )
  );
};
