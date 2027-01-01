import type { CallStream, Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Avatar, AvatarSizes, HeaderBar, Text } from 'discord-mana';
import { useUser } from '@/shared/hooks/useEntities';
import { getAvatarURL } from '@/shared/lib/avatars';
import styles from './FocusedStreamer.module.css';

const AVATAR_SIZE = 24;

interface FocusedStreamerProps {
  stream: CallStream;
  channel: Channel;
}

/** Whose screen is large. */
export const FocusedStreamer = ({ stream, channel }: FocusedStreamerProps) => {
  const user = useUser(stream.userId);

  return (
    <div className={styles.streamer}>
      <HeaderBar.Divider className={styles.divider} />

      {user && (
        <Avatar
          src={getAvatarURL(user, channel.guild_id, { size: AVATAR_SIZE })}
          size={AvatarSizes.SIZE_24}
          aria-hidden
        />
      )}

      <Text variant="body-md/medium" color="text-strong" lineClamp={1}>
        {intl.formatToPlainString(t.GO_LIVE_TILE_SCREEN, { username: stream.name })}
      </Text>
    </div>
  );
};
