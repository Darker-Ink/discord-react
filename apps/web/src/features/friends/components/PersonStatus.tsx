import type { User } from '@discord/core';
import { ActivityStatus, getPresenceStatus, StatusTypes, useStatusName, type APIResolvedChannel } from 'discord-mana';
import { usePresence } from '@/shared/hooks/usePresence';
import { useVoicePresence } from '@/shared/hooks/useVoicePresence';
import styles from './PersonStatus.module.css';

interface PersonStatusProps {
  user: User;

  /** Plays the emoji of a custom status. */
  isHighlighted: boolean;
}

/** What someone is doing, or else whether they're online. */
export const PersonStatus = ({ user, isHighlighted }: PersonStatusProps) => {
  const presence = usePresence(user.id);
  const { voiceChannel, applicationStream } = useVoicePresence(user.id);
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
      voiceChannel={voiceChannel as APIResolvedChannel | undefined}
      animateEmoji={isHighlighted}
      textSize="sm"
    />
  );
};
