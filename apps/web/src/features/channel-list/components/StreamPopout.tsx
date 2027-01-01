import { getStreamKey, type Channel, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Badge,
  Button,
  Clickable,
  getPresenceStatus,
  ScreenArrowIcon,
  StatusTypes,
  Text,
  UserNameWithEffects,
} from 'discord-mana';
import { useStreamPreview } from '@/features/call';
import { useWatchAction } from '@/features/channel-list/hooks/useWatchAction';
import { watchStream } from '@/features/voice';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useMember } from '@/shared/hooks/useEntities';
import { usePresence } from '@/shared/hooks/usePresence';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getArtworkURL } from '@/shared/lib/cdn';
import { getDisplayName } from '@/shared/lib/names';
import styles from './StreamPopout.module.css';

const NO_PREVIEW_ARTWORK = 'aae89003d59a1869c482689e003df70cfe75daa25051f38cd884b9c93d44ac63';

export interface StreamPopoutProps {
  channel: Channel;
  guildId: string;
  user: User;
  onHoverChange: (isHovered: boolean) => void;
  onClose: () => void;
}

/** Next to someone in the channel list who shares their screen: a picture of it, and a button to watch it. */
export const StreamPopout = ({ channel, guildId, user, onHoverChange, onClose }: StreamPopoutProps) => {
  const streamKey = getStreamKey({ guildId, channelId: channel.id, ownerId: user.id });
  const picture = useStreamPreview(streamKey);
  const action = useWatchAction(channel, user.id, streamKey);
  const visibleUser = useVisibleUser(user);
  const { status, isMobileOnline } = getPresenceStatus(usePresence(user.id, guildId));
  const name = getDisplayName(user, useMember(guildId, user.id));

  const watch = () => {
    onClose();
    void watchStream(channel, user.id);
  };

  return (
    <div className={styles.popout} onMouseEnter={() => onHoverChange(true)} onMouseLeave={() => onHoverChange(false)}>
      <div className={styles.header}>
        <UserAvatar
          user={visibleUser}
          status={status === StatusTypes.OFFLINE ? undefined : status}
          isMobile={isMobileOnline}
        />

        <Text className={styles.name} variant="body-sm/medium" lineClamp={1}>
          <UserNameWithEffects userName={name} displayNameStyles={user.display_name_styles} />
        </Text>
      </div>

      <div className={styles.content}>
        <div className={styles.title}>
          <Text tag="h2" variant="body-xs/medium" color="text-muted">
            {intl.string(t.USER_ACTIVITY_STREAMING_NOW)}
          </Text>

          <Badge type={{ text: intl.string(t.LIVE) }} variant="notification" />
        </div>

        <Clickable className={styles.preview} onClick={watch}>
          {picture ? (
            <img className={styles.picture} src={picture} alt="" draggable={false} />
          ) : (
            <div className={styles.noPicture}>
              <img src={getArtworkURL(NO_PREVIEW_ARTWORK)} alt="" draggable={false} />
              <Text variant="body-sm/normal">{intl.string(t.STREAM_NO_PREVIEW)}</Text>
            </div>
          )}

          {action.canWatch && (
            <Text className={styles.action} variant="body-sm/semibold" color="none">
              {action.label}
            </Text>
          )}
        </Clickable>

        <Button
          variant="active"
          size="sm"
          fullWidth
          icon={ScreenArrowIcon}
          text={action.label}
          disabled={!action.canWatch || action.isActive}
          onClick={watch}
        />
      </div>
    </div>
  );
};
