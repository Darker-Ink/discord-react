import type { User } from '@discord/core';
import { ActivityStatus, getPresenceStatus, StatusTypes, useStatusName } from 'discord-mana';
import { useListedActivity } from '@/shared/hooks/useListedActivity';
import styles from './PersonStatus.module.css';

interface PersonStatusProps {
  user: User;

  /** Plays the emoji of a custom status. */
  isHighlighted: boolean;
}

/** What someone is doing, or else whether they're online. */
export const PersonStatus = ({ user, isHighlighted }: PersonStatusProps) => {
  const { presence, voiceChannel, applicationStream } = useListedActivity(user.id);
  const { status } = getPresenceStatus(presence);
  const getStatusName = useStatusName();
  const activities = presence?.activities ?? [];
  const isOffline = status === StatusTypes.OFFLINE;

  if (isOffline || (activities.length === 0 && !voiceChannel)) {
    return <div className={styles.text}>{getStatusName(status)}</div>;
  }

  return (
    <ActivityStatus
      user={user}
      activities={activities}
      applicationStream={applicationStream}
      voiceChannel={voiceChannel}
      animateEmoji={isHighlighted}
      textSize="sm"
    />
  );
};
