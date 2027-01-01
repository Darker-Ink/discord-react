import { HeadphonesIcon, Text } from 'discord-mana';
import { SMALL_AVATAR_SIZE } from '@/features/channel-list/hooks/useSmallAvatar';
import { useUserDrop } from '@/features/channel-list/hooks/useUserDrop';
import type { VoiceUsersItem } from '@/features/channel-list/lib/listItems';
import styles from './CompactVoiceUsers.module.css';
import { DropHighlight } from './DropHighlight';
import { VoiceAvatars } from './VoiceAvatars';

const MAX_AVATARS = 6;

interface CompactVoiceUsersProps extends VoiceUsersItem {
  height: number;
}

/** Who is in a voice channel, in one line. */
export const CompactVoiceUsers = ({ channel, states, audienceCount, height }: CompactVoiceUsersProps) => {
  const { isOver, dropProps } = useUserDrop(channel);

  // One more fits in the place of "+1".
  const shown = states.length > MAX_AVATARS + 1 ? states.slice(0, MAX_AVATARS) : states;
  const hiddenCount = states.length - shown.length;
  const hasAudience = audienceCount > 0;

  return (
    <li className={styles.row} style={{ height }} {...dropProps}>
      {isOver && <DropHighlight part="people" />}
      <VoiceAvatars states={shown} size={SMALL_AVATAR_SIZE} hasMore={hasAudience || hiddenCount > 0} />

      {hasAudience && (
        <div className={styles.more}>
          <HeadphonesIcon size="xs" color="currentColor" />

          <Text variant="body-sm/medium" color="text-muted">
            {audienceCount}
          </Text>
        </div>
      )}

      {hiddenCount > 0 && !hasAudience && (
        <Text className={styles.more} variant="body-sm/medium" color="text-muted">
          +{hiddenCount}
        </Text>
      )}
    </li>
  );
};
