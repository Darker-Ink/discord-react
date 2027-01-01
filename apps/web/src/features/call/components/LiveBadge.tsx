import type { CallStream } from '@discord/core';
import { parseStreamKey } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { NitroWheelIcon, Text, Tooltip } from 'discord-mana';
import { getOwnStreamQuality, getStreamQuality } from '@/features/call/lib/streamQuality';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser, useGuild } from '@/shared/hooks/useEntities';
import styles from './LiveBadge.module.css';

interface LiveBadgeProps {
  stream: CallStream;
  size?: 'small' | 'large';
  hasQuality: boolean;
}

/** Says that a screen is live, and how good it is. */
export const LiveBadge = ({ stream, size = 'small', hasQuality }: LiveBadgeProps) => {
  const user = useCurrentUser();
  const guild = useGuild(parseStreamKey(stream.id).guildId);
  const received = useClientStore('callVideos', ({ screens }) => screens[stream.id]?.quality);
  const quality = stream.userId === user?.id ? getOwnStreamQuality(user, guild) : getStreamQuality(received);
  const isShown = hasQuality && quality !== null;

  return (
    <div className={clsx(styles.badge, styles[size])}>
      {isShown && (
        <Tooltip
          position="bottom"
          text={intl.string(
            quality.needsNitro ? t.SCREENSHARE_QUALITY_TOOLTIP_PREMIUM : t.SCREENSHARE_QUALITY_TOOLTIP_NORMAL,
          )}
        >
          <Text className={clsx(styles.pill, styles.quality)} variant="body-xs/semibold" color="none">
            {quality.needsNitro && <NitroWheelIcon className={styles.nitro} size="custom" color="currentColor" />}
            <span>{quality.resolution}</span>
            <span>{quality.frameRate}</span>
          </Text>
        </Tooltip>
      )}

      <Text
        className={clsx(styles.pill, styles.live, isShown && styles.joined)}
        variant="body-xs/semibold"
        color="none"
      >
        {intl.string(t.LIVE)}
      </Text>
    </div>
  );
};
