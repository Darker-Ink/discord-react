import { ActivityType, type User } from '@discord/core';
import { ActivityStatus, getPresenceStatus, StatusTypes, Clickable, Text } from 'discord-mana';
import { useLocation } from 'wouter';
import { useListedActivity } from '@/shared/hooks/useListedActivity';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './DirectMessageStatus.module.css';

/** What the other one in a DM is doing, next to their name. A click on their voice channel goes there. */
export const DirectMessageStatus = ({ user }: { user: User }) => {
  const [, navigate] = useLocation();
  const { presence, voiceChannel } = useListedActivity(user.id);
  const activities = presence?.activities ?? [];
  const customStatuses = activities.filter(({ type }) => type === ActivityType.Custom);

  if (getPresenceStatus(presence).status === StatusTypes.OFFLINE || (activities.length === 0 && !voiceChannel)) {
    return null;
  }

  if (!voiceChannel) {
    return (
      <div className={styles.status}>
        <ActivityStatus user={user} activities={activities} textSize="sm" />
      </div>
    );
  }

  return (
    <div className={styles.status}>
      <Clickable
        className={styles.channel}
        onClick={() => navigate(getChannelPath(voiceChannel.guild_id, voiceChannel.id))}
      >
        <ActivityStatus
          user={user}
          activities={activities.filter(({ type }) => type !== ActivityType.Custom)}
          voiceChannel={voiceChannel}
          textSize="sm"
        />
      </Clickable>

      {customStatuses.length > 0 && (
        <>
          <Text variant="body-sm/normal" color="text-muted">
            •
          </Text>

          <ActivityStatus user={user} activities={customStatuses} textSize="sm" />
        </>
      )}
    </div>
  );
};
